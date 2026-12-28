import {
  DoubleSide, Group, InstancedBufferAttribute, InstancedBufferGeometry, Mesh, MeshDepthMaterial,
  MeshStandardMaterial, RGBADepthPacking,
} from 'three'
import { button, foldedCloth, foldedCollar, foldedSeams, foldedShirtBody, merge, rolledCloth, surface, tube } from './shapes.js'
import { clamp, fbm, mix, noise2, rng } from './noise.js'
import { mask, pileNoise, rugPattern, weave } from './textures.js'

/* ------------------------------------------------------------------- Teppich */

// Rollkurve im Vertex-Shader: s <= uFlat liegt flach, der Rest ist eine archimedische Spirale.
// Damit lässt sich der Teppich ohne CPU-Arbeit aus- und einrollen.
const bendPars = /* glsl */ `
  uniform float uFlat; uniform float uLength; uniform float uPitch; uniform float uCore;
  vec3 rugBend(float s, float h, out vec2 up) {
    float rest = max(uLength - uFlat, 0.0);
    if (s <= uFlat || rest < 0.0005) { up = vec2(0.0, 1.0); return vec3(s, h, 0.0); }
    float r0 = sqrt(uCore * uCore + rest * uPitch / 3.14159265);
    float r = sqrt(max(uCore * uCore, r0 * r0 - (s - uFlat) * uPitch / 3.14159265));
    float a = (r0 - r) * 6.2831853 / uPitch;
    up = vec2(-sin(a), cos(a));
    return vec3(uFlat + sin(a) * (r - h), r0 - cos(a) * (r - h), 0.0);
  }`

function bendMaterial(material, uniforms, shell = false) {
  if (material.isMeshDepthMaterial) {
    material.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, uniforms)
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', `#include <common>\n${bendPars}`)
        .replace('#include <begin_vertex>', 'vec2 rugUp; vec3 rugPos = rugBend(position.x, position.y, rugUp); vec3 transformed = vec3(rugPos.xy, position.z);')
    }
    material.customProgramCacheKey = () => 'rug-depth'
    return material
  }
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms)
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>\n${bendPars}\n${shell ? 'attribute float aShell; varying float vShell; uniform float uPile;' : ''}`)
      .replace('#include <beginnormal_vertex>', `
        vec2 rugUp; vec3 rugPos = rugBend(position.x${shell ? ' - aShell * aShell * 0.0035' : ''}, position.y${shell ? ' + aShell * uPile' : ''}, rugUp);
        vec3 objectNormal = vec3(rugUp.x * normal.y + rugUp.y * normal.x, rugUp.y * normal.y - rugUp.x * normal.x, normal.z);
        #ifdef USE_TANGENT
          vec3 objectTangent = vec3(tangent.xyz);
        #endif`)
      .replace('#include <begin_vertex>', `vec3 transformed = vec3(rugPos.x, rugPos.y, position.z);${shell ? ' vShell = aShell;' : ''}`)
    if (shell) {
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', '#include <common>\nvarying float vShell; uniform sampler2D uFibre; uniform vec2 uFibreScale;')
        .replace('#include <map_fragment>', `#include <map_fragment>
          vec4 fibre = texture2D(uFibre, vMapUv * uFibreScale);
          if (vShell > 0.01 && fibre.r < 0.3 + vShell * 0.68) discard;
          diffuseColor.rgb *= mix(0.42, 1.12, vShell) * (0.86 + 0.28 * fibre.g);`)
    }
  }
  material.customProgramCacheKey = () => `rug-${shell}`
  return material
}

export function rug({ length = 3, width = 2, res = 1, shells = 14, pile = 0.011, anisotropy = 8, tex = 1024, flat = 1 } = {}) {
  const group = new Group()
  const uniforms = {
    uFlat: { value: flat }, uLength: { value: length }, uPitch: { value: 0.0215 }, uCore: { value: 0.035 },
    uPile: { value: pile }, uFibre: { value: pileNoise(256) }, uFibreScale: { value: [width * 6.2, length * 6.2] },
  }
  const pattern = rugPattern({ width: tex, height: Math.round(tex * length / width), anisotropy })
  const ns = Math.round(520 * res)
  const nw = Math.max(12, Math.round(36 * res))
  const plane = (y) => surface(nw, ns, (u, v, out) => out.set(v * length, y, (u - 0.5) * width))

  // Flor: mehrere Schalen, jede Faser endet auf eigener Höhe
  const pileGeometry = new InstancedBufferGeometry()
  const base = plane(0)
  pileGeometry.index = base.index
  pileGeometry.attributes = base.attributes
  const layers = new Float32Array(shells)
  // Oberste Schale zuerst zeichnen: verdeckte Fasern fallen dann schon im Tiefentest weg
  for (let i = 0; i < shells; i += 1) layers[i] = 1 - i / (shells - 1)
  pileGeometry.setAttribute('aShell', new InstancedBufferAttribute(layers, 1))
  pileGeometry.instanceCount = shells
  const pileMaterial = new MeshStandardMaterial({ map: pattern, roughness: 0.94, envMapIntensity: 0.7 })
  Object.assign(pileMaterial.defines, { SOFT_TAPS: 4, SOFT_SEARCH: 2 })
  const pileMesh = new Mesh(pileGeometry, bendMaterial(pileMaterial, uniforms, true))
  pileMesh.frustumCulled = false
  pileMesh.receiveShadow = true
  pileMesh.userData.skipReflection = true // liegt auf dem Boden, in der Spiegelung zählt nur die Rückseite

  // Rückseite: gleiches Muster, als Gewebe sichtbar
  const maps = weave('backing', { size: 256, repeat: [width * 5, length * 5], anisotropy })
  const backMaterial = bendMaterial(new MeshStandardMaterial({
    map: pattern, color: '#b9ab95', normalMap: maps.normalMap, roughnessMap: maps.roughnessMap, side: DoubleSide,
  }), uniforms)
  const back = new Mesh(plane(-0.0045), backMaterial)
  back.frustumCulled = false
  back.castShadow = true
  back.receiveShadow = true
  back.customDepthMaterial = bendMaterial(new MeshDepthMaterial({ depthPacking: RGBADepthPacking, side: DoubleSide }), uniforms)

  // Umwickelte Längskanten
  const cord = new MeshStandardMaterial({ color: '#4a1c18', roughness: 0.9, normalMap: maps.normalMap })
  const edges = new Mesh(merge([-1, 1].map((side) => tube((t, p) => p.set(t * length, 0, side * width / 2), ns, Math.max(6, Math.round(10 * res)), 0.0062))), bendMaterial(cord, uniforms))
  edges.frustumCulled = false
  edges.receiveShadow = true

  // Fransen
  const random = rng(5)
  const strands = []
  const count = Math.round(width * 74 * Math.max(0.6, res))
  for (let i = 0; i < count; i += 1) {
    const z = (i + 0.5) / count * width - width / 2
    const l = 0.075 + random() * 0.028
    const sway = (random() - 0.5) * 0.022
    const lift = random() * 0.004
    strands.push(tube((t, p) => p.set(-l * t, 0.002 + lift * Math.sin(t * Math.PI) - 0.0025 * t, z + sway * t * t + Math.sin(t * 7 + i) * 0.0016 * t), 7, 5, (t) => 0.0021 * (1 - 0.45 * t)))
  }
  const fringe = new Mesh(merge(strands), new MeshStandardMaterial({ color: '#d8caa9', roughness: 0.92 }))
  fringe.receiveShadow = true
  fringe.castShadow = true
  group.add(pileMesh, back, edges, fringe)
  group.userData = { uniforms, length }
  return group
}

/* ----------------------------------------------------------------- Gelegtes */

export function foldedShirt({ cloth, trim, res = 1, seed = 1, height = 0.034, press = 1 }) {
  const group = new Group()
  // Knopfleiste: läuft vom Kragen zur unteren Bruchkante und legt sich um sie herum
  const placket = surface(10, Math.round(70 * res), (u, v, out) => {
    const x = (u - 0.5) * 0.031
    const z = mix(-0.075, 0.163, v)
    out.set(x, height + 0.0052 - 0.0045 * Math.pow(Math.abs(z) / 0.17, 8) + 0.0012 * Math.sin(u * Math.PI), z)
  }, { uv: [0.12, 1] })
  const parts = [foldedShirtBody({ height, res, seed }), foldedCollar({ height, res, press }), placket]
  if (press > 0.5) {
    const { edge, seams } = foldedSeams({ height, res, press })
    parts.push(edge)
    const thread = cloth.clone()
    thread.color.multiplyScalar(0.62)
    group.add(new Mesh(seams, thread))
  }
  // Brusttasche nur angedeutet: eine umgelegte Kante
  parts.push(surface(16, 4, (u, v, out) => out.set(0.03 + u * 0.07, height + 0.0016 + 0.0012 * Math.sin(v * Math.PI), 0.01 + v * 0.013), { uv: [0.3, 0.06] }))
  const main = new Mesh(merge(parts), cloth)
  main.castShadow = true
  main.receiveShadow = true
  const buttons = new Mesh(merge([-0.052, 0.012, 0.076, 0.14].map((z) => {
    const b = button(0.0056, res)
    b.rotateX(-Math.PI / 2)
    b.translate(0, height + 0.0071 - 0.0045 * Math.pow(Math.abs(z) / 0.17, 8), z)
    return b
  })), trim)
  group.add(main, buttons)
  return group
}

export function foldedStack({ materials, count = 5, width = 0.34, depth = 0.27, layers = 4, gap = 0.0095, thickness = 0.0088, res = 1, seed = 1, jitter = 0.006 }) {
  const group = new Group()
  const random = rng(seed)
  let y = thickness / 2
  // Wenige Grundformen, mehrfach verwendet: spart Speicher und Aufbauzeit
  const shapes = [1, 2].map((s) => foldedCloth({ width, depth, layers, gap, thickness, res, seed: seed * 7 + s }))
  for (let i = 0; i < count; i += 1) {
    const mesh = new Mesh(shapes[i % 2], materials[i % materials.length])
    mesh.position.set((random() - 0.5) * jitter, y, (random() - 0.5) * jitter)
    mesh.rotation.y = (random() - 0.5) * 0.03
    if (random() > 0.5) mesh.scale.z = -1
    mesh.castShadow = true
    mesh.receiveShadow = true
    group.add(mesh)
    y += (layers - 1) * gap + thickness + 0.0012
  }
  group.userData.height = y - thickness / 2
  return group
}

export function towelRoll({ material, res = 1, seed = 1, length = 1, depth = 0.3, band, bandMaterial }) {
  const group = new Group()
  const { geometry, radius } = rolledCloth({ length, depth, res, seed })
  const mesh = new Mesh(geometry, material)
  mesh.castShadow = true
  mesh.receiveShadow = true
  group.add(mesh)
  if (band) {
    const ring = new Mesh(surface(Math.round(80 * res), 8, (u, v, out) => {
      const a = u * Math.PI * 2
      const lip = 0.0014 * Math.sin(v * Math.PI)
      out.set(Math.sin(a) * (radius + 0.0012 + lip), radius - 0.006 + Math.cos(a) * (radius + 0.0012 + lip), (v - 0.5) * 0.036)
    }, { closed: true }), bandMaterial)
    ring.castShadow = true
    group.add(ring)
  }
  group.userData.radius = radius
  return group
}

/* ------------------------------------------------------------- Stoffmuster */

// Musterabschnitt mit Zickzackschnitt, der an einem Ring hängt und weich durchfällt
export function swatch({ width = 0.2, height = 0.3, res = 1, curl = 0.03, seed = 1, thickness = 0.0022, zig = 13 }) {
  const nu = Math.round(zig * 6 * Math.max(0.7, res))
  const nv = Math.round(130 * res)
  const saw = (t, n) => Math.abs(((t * n) % 1) - 0.5) * 2 - 0.5
  const side = (sign) => surface(nu, nv, (u, v, out) => {
    const edgeX = 0.0042 * saw(v, Math.round(zig * height / width))
    const edgeY = 0.0042 * saw(u, zig)
    const x = (u - 0.5) * width
    const near = Math.pow(Math.abs(u - 0.5) * 2, 26)
    const nearY = Math.pow(v, 40)
    const drop = v * height + edgeY * nearY
    const fall = Math.sin(v * 2.1 + seed) * 0.35 + v * v
    const wave = Math.sin(u * 5.2 + seed * 1.7 + v * 1.3) * curl * 0.42 * v
    const micro = 0.0016 * fbm(u * 5, v * 7, seed, 3)
    out.set(x + Math.sign(u - 0.5) * edgeX * near, -drop, curl * fall * v + wave + micro + sign * thickness / 2 * (1 - 0.9 * Math.max(near, nearY)))
  })
  const front = side(1)
  const back = side(-1)
  const index = back.index.array
  for (let i = 0; i < index.length; i += 3) { const t = index[i]; index[i] = index[i + 1]; index[i + 1] = t }
  const n = back.attributes.normal.array
  for (let i = 0; i < n.length; i += 1) n[i] *= -1
  return merge([front, back])
}

/* ------------------------------------------------------------------ Podest */

export function plinth(radius, height, material, res = 1) {
  const bevel = 0.008
  const profile = [
    [0.0001, height], [radius * 0.6, height], [radius - bevel, height], [radius - bevel * 0.3, height - bevel * 0.3], [radius, height - bevel],
    [radius, height * 0.5], [radius, 0],
  ]
  const n = profile.length - 1
  const geometry = surface(Math.round(96 * Math.max(0.5, res)), n, (u, v, out) => {
    const [r, y] = profile[Math.round(v * n)]
    const a = -u * Math.PI * 2
    out.set(Math.cos(a) * r, y, Math.sin(a) * r)
  }, { closed: true, uv: [3, 1] })
  const mesh = new Mesh(geometry, material)
  mesh.castShadow = true
  mesh.receiveShadow = true
  return mesh
}

export function slab(width, height, depth, material, res = 1) {
  const e = 0.13
  const geometry = surface(Math.round(72 * Math.max(0.5, res)), 24, (u, v, out) => {
    const a = u * Math.PI * 2
    const b = (v - 0.5) * Math.PI
    const p = (x, k) => Math.sign(x) * Math.pow(Math.abs(x), k)
    const ring = p(Math.cos(b), e)
    out.set(p(Math.cos(a), e) * ring * width / 2, height / 2 + p(Math.sin(b), e) * height / 2, p(Math.sin(a), e) * ring * depth / 2)
  }, { closed: true })
  // Ebene Projektion von oben, damit die Maserung gerade durch die Platte läuft
  const { position, uv } = geometry.attributes
  for (let i = 0; i < uv.count; i += 1) uv.setXY(i, position.getZ(i) * 2.2 + position.getY(i) * 1.4, position.getX(i) * 0.7 + position.getY(i) * 0.6)
  const mesh = new Mesh(geometry, material)
  mesh.castShadow = true
  mesh.receiveShadow = true
  return mesh
}

/* ---------------------------------------------------------------- Bügeleisen */

// Sohle, Gehäuse und Griff sind eine Fläche mit tropfenförmigem Grundriss
export function iron({ res = 1, body, sole, handle }) {
  const group = new Group()
  const outline = (a, length, width) => {
    const c = Math.cos(a)
    const s = Math.sin(a)
    const nose = clamp((c + 1) / 2)
    const w = width * Math.pow(Math.abs(s), 0.72) * (1 - 0.42 * Math.pow(nose, 3))
    return [c * length / 2, Math.sign(s) * w / 2]
  }
  const loft = (rings, uv) => surface(Math.round(120 * res), rings.length - 1, (u, v, out) => {
    const [y, length, width, shift] = rings[Math.round(v * (rings.length - 1))]
    const [x, z] = outline(u * Math.PI * 2, length, width)
    out.set(x + shift, y, z)
  }, { closed: true, uv })
  const rings = (keys, n) => Array.from({ length: n + 1 }, (_, i) => {
    const f = i / n * (keys.length - 1)
    const k = Math.min(keys.length - 2, Math.floor(f))
    const t = f - k
    return keys[k].map((value, j) => mix(value, keys[k + 1][j], t * t * (3 - 2 * t)))
  })
  const soleMesh = new Mesh(loft([[0, 0.001, 0.001, 0], [0, 0.2, 0.108, 0], [0.002, 0.206, 0.113, 0], [0.007, 0.206, 0.113, 0], [0.009, 0.198, 0.107, 0]], [1, 0.4]), sole)
  const shell = new Mesh(loft(rings([[0.009, 0.196, 0.105, 0], [0.024, 0.19, 0.1, -0.002], [0.046, 0.158, 0.078, -0.012], [0.058, 0.13, 0.055, -0.02], [0.062, 0.004, 0.004, -0.02]], 22), [1, 0.5]), body)
  const grip = new Mesh(tube((t, p) => {
    const a = mix(-0.35, Math.PI + 0.3, t)
    return p.set(-0.02 + Math.cos(a) * 0.068, 0.056 + Math.max(0, Math.sin(a)) ** 0.7 * 0.056, 0)
  }, Math.round(60 * res), Math.round(20 * Math.max(0.5, res)), (t, a) => 0.0085 + 0.0035 * Math.sin(t * Math.PI) + 0.002 * Math.abs(Math.cos(a))), handle)
  const dial = new Mesh(plinth(0.014, 0.006, sole, res * 0.5).geometry, sole)
  dial.position.set(-0.018, 0.06, 0)
  for (const mesh of [soleMesh, shell, grip, dial]) { mesh.castShadow = true; mesh.receiveShadow = true; group.add(mesh) }
  return group
}

/* ------------------------------------------------------------- Prüfmuster */

// Tuchabschnitt auf geneigtem Prüfbrett. `kind`: 'russ' (Rauchschleier) oder 'wasser' (Trockenrand).
export function sample(kind, { cloth, board, clip, res = 1, size = 512, width = 0.46, height = 0.56 }) {
  const group = new Group()
  const stain = mask((x, y) => {
    if (kind === 'russ') {
      const drift = fbm(x * 2.6 + 4, y * 1.7, 8, 5)
      const veil = clamp(smoothstep(0.98, 0.12, y + drift * 0.34 + (x - 0.42) * (x - 0.42) * 1.2))
      const grain = 0.08 * fbm(x * 46, y * 46, 12, 2)
      const l = 1 - veil * (0.72 + 0.16 * fbm(x * 7, y * 7, 3, 3)) + grain * veil
      return [clamp(l * 0.99), clamp(l * 0.96), clamp(l * 0.93)]
    }
    const reach = 0.56 + 0.11 * noise2(x * 2.6, 2, 4) + 0.045 * noise2(x * 8, 6, 9) + 0.012 * noise2(x * 27, 4, 2)
    const d = y - reach
    // Wasserrand: außen scharf, nach innen auslaufend, dazu ältere Trockenlinien
    const wide = 0.02 + 0.014 * noise2(x * 5, 8, 5)
    const line = (at, soft, sharp) => { const e = d - at; return e < 0 ? Math.exp(-((e / sharp) ** 2)) : Math.exp(-((e / soft) ** 2)) }
    const wet = smoothstep(-0.006, 0.02, d) * (0.07 + 0.05 * fbm(x * 5, y * 5, 14, 4))
    const rim = line(0, wide, 0.004) * (0.24 + 0.1 * noise2(x * 13, 3, 5)) + line(0.075 + 0.02 * noise2(x * 4, 1, 3), 0.026, 0.006) * 0.1 + line(0.19, 0.03, 0.007) * 0.05
    const l = 1 - wet - rim
    return [clamp(l), clamp(l - rim * 0.12), clamp(l - rim * 0.3 - wet * 0.1)]
  }, size)
  const material = cloth.clone()
  material.map = stain
  const back = slab(width + 0.05, 0.014, height + 0.05, board, res)
  const sheet = new Mesh(surface(Math.round(120 * res), Math.round(140 * res), (u, v, out) => {
    const x = (u - 0.5) * width
    const z = (v - 0.5) * height
    const corner = Math.pow(Math.abs(u - 0.5) * 2, 6) * Math.pow(v, 9)
    const wave = kind === 'wasser' ? 0.0035 * fbm(u * 5, v * 6, 21, 4) * smoothstep(0.45, 0.9, v) : 0.0012 * fbm(u * 4, v * 4, 7, 3)
    out.set(x + 0.0016 * noise2(v * 9, 1, 3), 0.0172 + Math.abs(wave) * 1.6 + corner * 0.026, z)
  }), material)
  sheet.castShadow = true
  sheet.receiveShadow = true
  group.add(back, sheet)
  for (const x of [-0.13, 0.13]) {
    const bar = slab(0.05, 0.012, 0.022, clip, res * 0.7)
    bar.position.set(x, 0.016, -height / 2 + 0.006)
    group.add(bar)
  }
  return group
}

const smoothstep = (a, b, x) => {
  const t = clamp((x - a) / (b - a))
  return t * t * (3 - 2 * t)
}
