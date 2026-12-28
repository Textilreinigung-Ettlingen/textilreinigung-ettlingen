import {
  AdditiveBlending, BackSide, BoxGeometry, BufferAttribute, BufferGeometry, Color, DirectionalLight, DoubleSide,
  FogExp2, Group, HalfFloatType, LinearFilter, LinearMipmapLinearFilter, Matrix4, Mesh, MeshBasicMaterial,
  MeshPhysicalMaterial, MeshStandardMaterial, PerspectiveCamera, Plane, PlaneGeometry, PMREMGenerator, Points, Scene,
  ShaderMaterial, SpotLight, Vector3, Vector4, WebGLRenderTarget,
} from 'three'
import { rng } from './noise.js'
import { diffuserMap, weave } from './textures.js'

export const INK = 0x0c0e0e

/* ------------------------------------------------------- Image-Based Lighting */

// Eigener Studioraum aus Leuchtflächen, daraus wird die Umgebungskarte berechnet.
export function studioEnvironment(renderer, { warm = 1, cool = 1, top = 1 } = {}) {
  const room = new Scene()
  const geometry = new BoxGeometry()
  const shell = new Mesh(geometry, new MeshBasicMaterial({ color: 0x090b0c, side: BackSide }))
  shell.scale.set(12, 7, 12)
  shell.position.y = 2.2
  room.add(shell)
  const panel = (color, intensity, position, scale) => {
    const mesh = new Mesh(geometry, new MeshBasicMaterial({ color: new Color(color).multiplyScalar(intensity) }))
    mesh.position.set(...position)
    mesh.scale.set(...scale)
    room.add(mesh)
  }
  panel('#fff6ea', 9 * top, [-1.2, 5.4, 1.6], [4.2, 0.1, 3]) // Deckensoftbox
  panel('#f3f0e9', 7 * warm, [-5.6, 2.4, 1.8], [0.1, 3.2, 2.4]) // Fensterfläche links
  panel('#e3eaf0', 4.4 * cool, [5.6, 2.2, -1.8], [0.1, 3.4, 1]) // schmaler Streifen rechts
  panel('#e9c98d', 1.6 * warm, [0, 1.1, -5.6], [6, 0.5, 0.1]) // Rückwandschimmer
  panel('#6e7170', 0.35, [0, -1.2, 0], [11, 0.1, 11]) // Boden
  const generator = new PMREMGenerator(renderer)
  const target = generator.fromScene(room, 0.035)
  generator.dispose()
  room.traverse((o) => o.material?.dispose())
  geometry.dispose()
  return target
}

/* ------------------------------------------------------------------- Licht */

export function lights(scene, { key = [-2.2, 3.4, 2.6], target = [0, 0.7, 0], intensity = 46, angle = 0.52, rim = 1, shadow = 1024, size = 2.4 } = {}) {
  const spot = new SpotLight(0xfff8ee, intensity, 0, angle, 0.85, 2)
  spot.position.set(...key)
  spot.target.position.set(...target)
  spot.castShadow = shadow > 0
  if (shadow) {
    spot.shadow.mapSize.set(shadow, shadow)
    spot.shadow.radius = shadow / 100
    spot.shadow.bias = -0.0009
    spot.shadow.normalBias = 0.016
    spot.shadow.camera.near = 1.2
    spot.shadow.camera.far = 9
  }
  const edge = new DirectionalLight(0xffe6bf, 1.15 * rim)
  edge.position.set(size * 1.4, size * 0.9, -size * 1.1)
  const glow = new DirectionalLight(0xd3cbbd, 0.5 * rim)
  glow.position.set(-size, size * 0.4, -size)
  scene.add(spot, spot.target, edge, glow)
  return { spot, edge, glow }
}

// Weicher Lichtkegel auf der Rückwand, damit dunkle Stücke eine lesbare Kontur bekommen.
export function backdrop(scene, { position = [0, 1.3, -2.6], scale = [9, 5.2], color = '#4b4740', center = [0.5, 0.52], falloff = 1.7, foot = [0.36, 0.64] } = {}) {
  // foot: Bereich (uv.y), in dem der Schein nach unten ausläuft, damit kein harter Horizont steht
  const material = new ShaderMaterial({
    depthWrite: false,
    uniforms: { uInk: { value: new Color(INK) }, uGlow: { value: new Color(color) }, uCenter: { value: center }, uFalloff: { value: falloff }, uFoot: { value: foot } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `
      varying vec2 vUv; uniform vec3 uInk; uniform vec3 uGlow; uniform vec2 uCenter; uniform float uFalloff; uniform vec2 uFoot;
      void main(){
        vec2 d = (vUv - uCenter) * vec2(1.18, 1.65);
        float g = exp(-dot(d, d) * uFalloff * 3.2);
        float edge = smoothstep(0.0, 0.22, vUv.x) * smoothstep(0.0, 0.22, 1.0 - vUv.x) * smoothstep(0.0, 0.22, 1.0 - vUv.y) * smoothstep(uFoot.x, uFoot.y, vUv.y);
        vec3 base = mix(uInk, uGlow, g * edge); gl_FragColor = vec4(base, 1.0);
      }`,
  })
  const mesh = new Mesh(new PlaneGeometry(1, 1), material)
  mesh.position.set(...position)
  mesh.scale.set(scale[0], scale[1], 1)
  mesh.renderOrder = -5
  mesh.userData.skipReflection = false
  scene.add(mesh)
  return mesh
}

export function fog(scene, density = 0.16) {
  scene.fog = new FogExp2(INK, density)
  scene.background = new Color(INK)
}

/* ------------------------------------------------------- Planare Spiegelung */

// Polierter Studioboden: spiegelt die Szene über eine gespiegelte Kamera in ein kleines
// HDR-Ziel. Unschärfe über Mip-Stufen, stärker mit Abstand, dazu Fresnel.
export class StudioFloor extends Mesh {
  constructor({ size = 9, width = 30, color = '#17181d', roughness = 0.42, strength = 0.5, resolution = 0.5, blur = 2.4, melt = [1.65, 4.8], enabled = true } = {}) {
    const polish = weave('polish', { size: 256, repeat: [Math.round((4 * width) / size), 4] })
    // Der Glanz kommt aus der planaren Spiegelung. Eigenglanz der Lampen würde am Rand als heller Fleck stehen.
    const material = new MeshPhysicalMaterial({
      color, roughness, metalness: 0, roughnessMap: polish.roughnessMap, envMapIntensity: 0.18, specularIntensity: 0,
    })
    super(new PlaneGeometry(width, size), material) // breit genug, damit im Band keine Seitenkante sichtbar wird
    polish.normalMap.dispose()
    this.rotation.x = -Math.PI / 2
    this.receiveShadow = true
    this.enabled = enabled
    this.resolution = resolution
    this.target = new WebGLRenderTarget(4, 4, {
      type: HalfFloatType, generateMipmaps: true, minFilter: LinearMipmapLinearFilter, magFilter: LinearFilter,
    })
    this.camera = new PerspectiveCamera()
    this.matrix4 = new Matrix4()
    this.uniforms = {
      tReflect: { value: this.target.texture }, uTexMatrix: { value: this.matrix4 },
      uStrength: { value: enabled ? strength : 0 }, uBlur: { value: blur }, uTexel: { value: [0, 0] },
      uMelt: { value: melt }, uGround: { value: new Color(INK) }, // Radius, ab dem der Boden in den Seitengrund übergeht
    }
    material.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, this.uniforms)
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\nuniform mat4 uTexMatrix; varying vec4 vReflect; varying vec3 vFloor;')
        .replace('#include <project_vertex>', '#include <project_vertex>\nvec4 floorPos = modelMatrix * vec4(transformed, 1.0); vFloor = floorPos.xyz; vReflect = uTexMatrix * floorPos;')
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', `#include <common>
          uniform sampler2D tReflect; uniform float uStrength; uniform float uBlur; uniform vec2 uTexel;
          uniform vec2 uMelt; uniform vec3 uGround; varying vec4 vReflect; varying vec3 vFloor;
          vec3 softReflection(vec2 uv, float lod) {
            vec3 sum = textureLod(tReflect, uv, lod).rgb * 0.28;
            vec2 r = uTexel * exp2(lod);
            sum += textureLod(tReflect, uv + r * vec2(0.9, 0.35), lod).rgb * 0.18;
            sum += textureLod(tReflect, uv + r * vec2(-0.75, 0.6), lod).rgb * 0.18;
            sum += textureLod(tReflect, uv + r * vec2(0.3, -1.1), lod).rgb * 0.18;
            sum += textureLod(tReflect, uv + r * vec2(-0.45, -0.7), lod).rgb * 0.18;
            return sum;
          }`)
        .replace('#include <opaque_fragment>', `#include <opaque_fragment>
          if (uStrength > 0.0) {
            vec2 ruv = vReflect.xy / vReflect.w;
            float grazing = pow(1.0 - clamp(dot(normalize(vViewPosition), normalize(vNormal)), 0.0, 1.0), 2.2);
            float fade = exp(-dot(vFloor.xz, vFloor.xz) * 0.055);
            float rough = texture2D(roughnessMap, vRoughnessMapUv).g;
            vec3 refl = softReflection(ruv, uBlur * (0.65 + 0.7 * rough));
            gl_FragColor.rgb += min(refl, vec3(4.0)) * uStrength * fade * (0.18 + 0.82 * grazing);
          }
          gl_FragColor.rgb = mix(gl_FragColor.rgb, uGround, smoothstep(uMelt.x, uMelt.y, length(vFloor.xz)));`)
    }
    this.position0 = new Vector3()
    this.look = new Vector3()
    this.clip = new Plane()
    this.clipVec = new Vector4()
    this.q = new Vector4()
  }

  setSize(width, height) {
    const w = Math.max(64, Math.round(width * this.resolution))
    const h = Math.max(64, Math.round(height * this.resolution))
    this.target.setSize(w, h)
    this.uniforms.uTexel.value = [1 / w, 1 / h]
  }

  update(renderer, scene, camera) {
    if (!this.enabled) return
    const v = this.camera
    const y0 = this.position.y
    camera.getWorldPosition(v.position)
    v.position.y = 2 * y0 - v.position.y
    camera.getWorldDirection(this.look)
    this.look.y *= -1
    v.up.set(0, 1, 0)
    v.lookAt(this.look.add(v.position))
    // Bild steht nach der Spiegelung auf dem Kopf; die Texturmatrix dreht es zurück.
    v.projectionMatrix.copy(camera.projectionMatrix)
    v.updateMatrixWorld()
    v.matrixWorldInverse.copy(v.matrixWorld).invert()
    this.matrix4.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1)
    this.matrix4.multiply(v.projectionMatrix).multiply(v.matrixWorldInverse)

    // Schräge Nahebene: nichts unter dem Boden spiegeln
    this.clip.setFromNormalAndCoplanarPoint(this.look.set(0, 1, 0), this.position0.set(0, y0 - 0.004, 0))
    this.clip.applyMatrix4(v.matrixWorldInverse)
    const c = this.clipVec.set(this.clip.normal.x, this.clip.normal.y, this.clip.normal.z, this.clip.constant)
    const p = v.projectionMatrix
    const q = this.q
    q.x = (Math.sign(c.x) + p.elements[8]) / p.elements[0]
    q.y = (Math.sign(c.y) + p.elements[9]) / p.elements[5]
    q.z = -1
    q.w = (1 + p.elements[10]) / p.elements[14]
    c.multiplyScalar(2 / c.dot(q))
    p.elements[2] = c.x
    p.elements[6] = c.y
    p.elements[10] = c.z + 1
    p.elements[14] = c.w

    this.visible = false
    const hidden = []
    scene.traverse((o) => { if (o.userData.skipReflection && o.visible) { o.visible = false; hidden.push(o) } })
    const auto = renderer.shadowMap.autoUpdate
    renderer.shadowMap.autoUpdate = false
    renderer.setRenderTarget(this.target)
    renderer.clear()
    renderer.render(scene, v)
    renderer.setRenderTarget(null)
    renderer.shadowMap.autoUpdate = auto
    hidden.forEach((o) => { o.visible = true })
    this.visible = true
  }

  dispose() {
    this.target.dispose()
    this.geometry.dispose()
    this.material.roughnessMap?.dispose()
    this.material.dispose()
  }
}

/* ------------------------------------------------------------- GPU-Partikel */

// Lichtstaub: Positionen und Drift werden vollständig im Vertex-Shader berechnet.
export function dust({ count = 420, box = [3.4, 2.2, 2], center = [0, 1.1, 0.4], size = 5, opacity = 0.5, color = '#ffe2ae' } = {}) {
  const random = rng(19)
  const seeds = new Float32Array(count * 4)
  for (let i = 0; i < seeds.length; i += 1) seeds[i] = random()
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new BufferAttribute(new Float32Array(count * 3), 3))
  geometry.setAttribute('aSeed', new BufferAttribute(seeds, 4))
  const material = new ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
    uniforms: {
      uTime: { value: 0 }, uBox: { value: new Vector3(...box) }, uCenter: { value: new Vector3(...center) },
      uSize: { value: size }, uScale: { value: 1 }, uColor: { value: new Color(color) }, uOpacity: { value: opacity },
    },
    vertexShader: `
      attribute vec4 aSeed; uniform float uTime; uniform vec3 uBox; uniform vec3 uCenter; uniform float uSize; uniform float uScale;
      varying float vAlpha;
      void main(){
        vec3 p = aSeed.xyz;
        float s = 0.25 + aSeed.w * 0.75;
        p.y = fract(p.y - uTime * 0.006 * s);
        p.x = fract(p.x + sin(uTime * 0.11 * s + aSeed.y * 40.0) * 0.02 + uTime * 0.0025);
        p.z += sin(uTime * 0.09 * s + aSeed.x * 60.0) * 0.03;
        float border = smoothstep(0.0, 0.14, p.x) * smoothstep(0.0, 0.14, 1.0 - p.x) * smoothstep(0.0, 0.2, p.y) * smoothstep(0.0, 0.2, 1.0 - p.y);
        vAlpha = border * (0.35 + 0.65 * pow(0.5 + 0.5 * sin(uTime * 0.5 * s + aSeed.w * 50.0), 2.0));
        vec4 mv = modelViewMatrix * vec4(uCenter + (p - 0.5) * uBox, 1.0);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = uSize * s * uScale / -mv.z;
      }`,
    fragmentShader: `
      uniform vec3 uColor; uniform float uOpacity; varying float vAlpha;
      void main(){
        float d = length(gl_PointCoord - 0.5);
        gl_FragColor = vec4(uColor, smoothstep(0.5, 0.0, d) * vAlpha * uOpacity);
      }`,
  })
  const points = new Points(geometry, material)
  points.frustumCulled = false
  points.userData.skipReflection = true
  points.onBeforeRender = (renderer) => { material.uniforms.uScale.value = renderer.getPixelRatio() * 1.6 }
  return points
}

/* --------------------------------------------------------------- Lichtleiste */

export function lightBar({ height = 1.9, intensity = 1.7, gold } = {}) {
  const group = new Group()
  const map = diffuserMap()
  const diffuser = new Mesh(new PlaneGeometry(0.026, height), new MeshStandardMaterial({
    color: 0x0c0b09, emissive: 0xffffff, emissiveMap: map, emissiveIntensity: intensity, roughness: 0.9, side: DoubleSide,
  }))
  diffuser.position.z = 0.013
  const frame = new Mesh(new BoxGeometry(0.044, height + 0.03, 0.022), gold)
  group.add(diffuser, frame)
  return group
}

/* -------------------------------------------------------------- Materialien */

export function cloth(kind, color, options = {}) {
  const { repeat = [6, 6], sheen = 0.4, sheenColor = '#ffffff', sheenRoughness = 0.5, normal = 0.6, size = 512, anisotropy = 4, physical = true, ...rest } = options
  const maps = weave(kind, { size, repeat, anisotropy })
  const Material = physical ? MeshPhysicalMaterial : MeshStandardMaterial
  const material = new Material({
    color, roughness: 1, metalness: 0, side: DoubleSide, normalMap: maps.normalMap, roughnessMap: maps.roughnessMap, ...rest,
  })
  material.normalScale.setScalar(normal)
  if (physical) {
    material.sheen = sheen
    material.sheenColor = new Color(sheenColor)
    material.sheenRoughness = sheenRoughness
  }
  return material
}

export function brass({ color = '#c49a4a', repeat = [1, 1], roughness = 1, size = 256 } = {}) {
  const maps = weave('brushed', { size, repeat })
  const material = new MeshStandardMaterial({ color, metalness: 1, roughness, roughnessMap: maps.roughnessMap, normalMap: maps.normalMap, envMapIntensity: 1.25 })
  material.normalScale.setScalar(0.18)
  return material
}

export function walnut({ repeat = [1, 2], size = 256 } = {}) {
  const maps = weave('wood', { size, repeat })
  return new MeshStandardMaterial({ color: '#4a2e1c', roughness: 0.9, roughnessMap: maps.roughnessMap, normalMap: maps.normalMap })
}
