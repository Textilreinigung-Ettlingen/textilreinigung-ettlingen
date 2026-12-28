import { BufferAttribute, BufferGeometry, Vector3 } from 'three'
import { clamp, fbm, gauss, mix, noise2, smooth } from './noise.js'

// Parametrische Geometrie. Jede Form ist eine Funktion (u, v) -> Punkt und lässt sich
// in beliebiger Netzauflösung abtasten. Das ist zugleich die Grundlage der LOD-Stufen.

const TAU = Math.PI * 2

export function surface(nu, nv, fn, { closed = false, uv = [1, 1] } = {}) {
  const cols = nu + 1
  const rows = nv + 1
  const position = new Float32Array(cols * rows * 3)
  const uvs = new Float32Array(cols * rows * 2)
  const p = new Vector3()
  let k = 0
  for (let j = 0; j < rows; j += 1) {
    for (let i = 0; i < cols; i += 1) {
      const u = i / nu
      const v = j / nv
      fn(closed && i === nu ? 0 : u, v, p)
      position[k * 3] = p.x
      position[k * 3 + 1] = p.y
      position[k * 3 + 2] = p.z
      uvs[k * 2] = u * uv[0]
      uvs[k * 2 + 1] = v * uv[1]
      k += 1
    }
  }
  const index = new (cols * rows > 65535 ? Uint32Array : Uint16Array)(nu * nv * 6)
  k = 0
  for (let j = 0; j < nv; j += 1) {
    for (let i = 0; i < nu; i += 1) {
      const a = j * cols + i
      const b = a + 1
      const c = a + cols
      const d = c + 1
      index[k] = a; index[k + 1] = c; index[k + 2] = b
      index[k + 3] = b; index[k + 4] = c; index[k + 5] = d
      k += 6
    }
  }
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new BufferAttribute(position, 3))
  geometry.setAttribute('uv', new BufferAttribute(uvs, 2))
  geometry.setIndex(new BufferAttribute(index, 1))
  geometry.computeVertexNormals()
  if (closed) {
    // Naht glätten: erste und letzte Spalte teilen sich die Normale
    const n = geometry.attributes.normal
    const a = new Vector3()
    const b = new Vector3()
    for (let j = 0; j < rows; j += 1) {
      const first = j * cols
      const last = first + nu
      a.fromBufferAttribute(n, first).add(b.fromBufferAttribute(n, last)).normalize()
      n.setXYZ(first, a.x, a.y, a.z)
      n.setXYZ(last, a.x, a.y, a.z)
    }
  }
  return geometry
}

export function merge(parts) {
  let vertices = 0
  let indices = 0
  for (const g of parts) { vertices += g.attributes.position.count; indices += g.index.count }
  const position = new Float32Array(vertices * 3)
  const normal = new Float32Array(vertices * 3)
  const uv = new Float32Array(vertices * 2)
  const index = new (vertices > 65535 ? Uint32Array : Uint16Array)(indices)
  let vo = 0
  let io = 0
  for (const g of parts) {
    position.set(g.attributes.position.array, vo * 3)
    normal.set(g.attributes.normal.array, vo * 3)
    uv.set(g.attributes.uv.array, vo * 2)
    const source = g.index.array
    for (let i = 0; i < source.length; i += 1) index[io + i] = source[i] + vo
    vo += g.attributes.position.count
    io += source.length
    g.dispose()
  }
  const out = new BufferGeometry()
  out.setAttribute('position', new BufferAttribute(position, 3))
  out.setAttribute('normal', new BufferAttribute(normal, 3))
  out.setAttribute('uv', new BufferAttribute(uv, 2))
  out.setIndex(new BufferAttribute(index, 1))
  return out
}

// Rohr entlang einer Punktfunktion, mit stabilem Rahmen (Paralleltransport)
export function tube(path, segments, radial, radius) {
  const points = []
  for (let i = 0; i <= segments; i += 1) points.push(path(i / segments, new Vector3()))
  const tangents = points.map((_, i) => points[Math.min(i + 1, segments)].clone().sub(points[Math.max(i - 1, 0)]).normalize())
  const normals = [new Vector3(0, 0, 1)]
  if (Math.abs(tangents[0].z) > 0.9) normals[0].set(1, 0, 0)
  normals[0].addScaledVector(tangents[0], -normals[0].dot(tangents[0])).normalize()
  for (let i = 1; i <= segments; i += 1) {
    const n = normals[i - 1].clone()
    n.addScaledVector(tangents[i], -n.dot(tangents[i])).normalize()
    normals.push(n)
  }
  const binormal = new Vector3()
  const r = typeof radius === 'function' ? radius : () => radius
  return surface(radial, segments, (u, v, out) => {
    const i = Math.round(v * segments)
    binormal.crossVectors(tangents[i], normals[i])
    const a = u * TAU
    const s = r(v, a)
    out.copy(points[i]).addScaledVector(normals[i], Math.cos(a) * s).addScaledVector(binormal, Math.sin(a) * s)
  }, { closed: true })
}

// Drehkörper aus Profilpunkten [radius, y]
export function lathe(profile, radial = 32) {
  const n = profile.length - 1
  return surface(radial, n, (u, v, out) => {
    const [r, y] = profile[Math.round(v * n)]
    const a = -u * TAU
    out.set(Math.cos(a) * r, y, Math.sin(a) * r)
  }, { closed: true })
}

/* ------------------------------------------------------------------ Kleidung */

const power = (value, e) => Math.sign(value) * Math.pow(Math.abs(value), e)

export const cuts = {
  shirt: {
    length: 0.8, shoulder: 0.225, chest: 0.25, hem: 0.245, depth: 0.075, slope: 0.105, neck: 0.075,
    frontDrop: 0.075, vneck: false, fold: 0.021, sleeve: 0.6, sleeveWidth: 0.07, cuff: 0.048, seed: 3, tail: 0.05,
  },
  jacket: {
    length: 0.76, shoulder: 0.238, chest: 0.262, hem: 0.262, depth: 0.1, slope: 0.085, neck: 0.08,
    frontDrop: 0.36, vneck: true, fold: 0.008, sleeve: 0.62, sleeveWidth: 0.078, cuff: 0.062, seed: 8, tail: 0,
  },
  coat: {
    length: 1.12, shoulder: 0.245, chest: 0.27, hem: 0.31, depth: 0.12, slope: 0.09, neck: 0.082,
    frontDrop: 0.3, vneck: true, fold: 0.02, sleeve: 0.64, sleeveWidth: 0.082, cuff: 0.07, seed: 14, tail: 0,
  },
  bag: {
    length: 1.16, shoulder: 0.262, chest: 0.285, hem: 0.285, depth: 0.09, slope: 0.1, neck: 0.03,
    frontDrop: 0.006, vneck: false, fold: 0.011, sleeve: 0, sleeveWidth: 0, cuff: 0, seed: 21, tail: 0,
  },
}

// Rumpf eines hängenden Kleidungsstücks. a = -90° Rückenmitte, +90° Vorderkante Mitte.
export function bodyPoint(cut, a, v, out, offset = 0) {
  const c = Math.cos(a)
  const s = Math.sin(a)
  const front = s > 0
  const widen = smooth(0, 0.28, v)
  const waist = gauss(v - 0.52, 0.2) * 0.012
  const width = mix(cut.shoulder, cut.chest, widen) + (cut.hem - cut.chest) * smooth(0.45, 1, v) - waist
  const x0 = power(c, 0.82) * width
  const ax = Math.abs(x0)

  // Oberkante: Schulterlinie, Halsausschnitt
  const t = clamp((ax - cut.neck) / (cut.shoulder - cut.neck))
  let top = -cut.slope * Math.pow(t, 1.12)
  if (ax < cut.neck) {
    const k = 1 - ax / cut.neck
    top = front
      ? (cut.vneck ? -cut.frontDrop * Math.pow(k, 0.86) : -cut.frontDrop * Math.pow(k, 0.55))
      : -0.018 * Math.pow(k, 0.6)
  }
  const tail = cut.tail * Math.pow(Math.abs(s), 1.6)
  const y = mix(top, -cut.length - tail + (cut.tail ? cut.tail * 0.6 : 0), v)

  // Tiefe: an der Schulter bügelschmal, am Hals offen, darunter fallend
  const topDepth = mix(0.052, 0.014, smooth(cut.neck * 0.7, cut.shoulder, ax))
  const depth = mix(topDepth, cut.depth, smooth(0, 0.34, v)) * (1 - 0.12 * gauss(v - 0.55, 0.25))
  let z = power(s, 0.7) * depth

  // Faltenwurf: lange Fallfalten, Zug vom Hals zur Achsel, feine Knitter
  const seed = cut.seed
  const amount = cut.fold * smooth(0.08, 0.75, v)
  const wander = 0.9 * noise2(a * 1.1 + 4, v * 0.95, seed)
  // Fallfalten: runde Kuppen, enge Täler, einzelne tiefere Züge
  const ridge = (x) => 1 - 2 * Math.pow(Math.abs(Math.sin(x)), 0.72)
  const deepFold = 0.55 + 0.75 * noise2(a * 0.9 + 11, v * 0.6, seed + 9)
  const long = ridge(a * 5.2 + wander * 1.9 + seed) * 0.8 * deepFold + Math.sin(a * 17 + wander * 3.6 + seed * 2) * 0.2
  const pull = Math.sin((ax * 26 + v * 15) + noise2(x0 * 6, v * 5, seed + 2) * 1.6) * gauss(v - 0.2, 0.15) * smooth(0.05, 0.16, ax) * 0.4
  const crease = fbm(a * 3.4, v * 2.6, seed + 5, 3) * 0.55
  const push = amount * (long + crease) + cut.fold * pull + offset
  out.set(x0 + c * push, y, z + s * push * 1.1)
  return out
}

export function body(cut, res = 1) {
  return surface(Math.round(180 * res), Math.round(120 * res), (u, v, out) => {
    bodyPoint(cut, u * TAU - Math.PI / 2, v, out)
  }, { closed: true, uv: [2, 1.6] })
}

// Streifen, der einem Rumpfbereich folgt (Knopfleiste, Revers, Reißverschluss).
// edge(v) liefert [xLinks, xRechts]; der Winkel wird aus x zurückgerechnet.
export function bodyStrip(cut, v0, v1, edge, lift, res = 1, nu = 10) {
  const toAngle = (x, v) => {
    const width = mix(cut.shoulder, cut.chest, smooth(0, 0.28, v)) + (cut.hem - cut.chest) * smooth(0.45, 1, v) - gauss(v - 0.52, 0.2) * 0.012
    const c = power(clamp(x / width, -1, 1), 1 / 0.82)
    return Math.PI / 2 - Math.asin(clamp(c, -1, 1))
  }
  const nv = Math.round(90 * res)
  return surface(nu, nv, (u, v, out) => {
    const vv = mix(v0, v1, v)
    const [left, right, raise = 0] = edge(vv, u)
    const x = mix(left, right, u)
    const bulge = Math.sin(u * Math.PI)
    bodyPoint(cut, toAngle(x, vv), vv, out, lift * (0.35 + 0.65 * Math.pow(bulge, 0.35)) + raise)
  }, { uv: [0.15, 1.4] })
}

export function sleeve(cut, side, res = 1) {
  const { sleeve: length, sleeveWidth, cuff, shoulder, slope, seed } = cut
  const tipY = -slope
  return surface(Math.round(56 * res), Math.round(110 * res), (u, v, out) => {
    const a = u * TAU
    const c = Math.cos(a)
    const s = Math.sin(a)
    const inner = (1 - c) / 2
    const open = Math.pow(smooth(0, 0.42, v), 0.62)
    const half = mix(0.01, mix(sleeveWidth, cuff, smooth(0.3, 1, v)), open)
    // Hängende Ärmel sind flach: vorn breit, in der Tiefe schmal
    const deep = mix(0.026, mix(0.034, 0.027, v), smooth(0, 0.25, v))
    const yTop = tipY - 0.2 * inner
    const y = mix(yTop, tipY - length, v)
    const center = shoulder - 0.014 + 0.026 * open + 0.02 * v
    const elbow = gauss(v - 0.48, 0.16)
    const bend = noise2(a * 0.8, v * 5, seed + side * 3)
    const ring = Math.sin(v * 38 + c * 2.4 + bend * 3) * 0.0036 * elbow
    const crease = 1 - Math.pow(Math.abs(Math.sin(a * 1.5 + v * 2.4 + seed + bend)), 0.6)
    const long = crease * 0.011 * smooth(0.12, 0.5, v) + fbm(a * 1.6, v * 7, seed + side + 3, 3) * 0.007
    const r = (ring + long) * open
    const x = center + c * (half + r)
    const z = 0.004 + 0.03 * v + s * (deep + r) + 0.006 * elbow
    out.set(side * x, y, z)
  }, { closed: true, uv: [1, 1.5] })
}

export function cuffBand(cut, side, res = 1) {
  const { sleeve: length, cuff, shoulder, slope } = cut
  return surface(Math.round(48 * res), 14, (u, v, out) => {
    const a = u * TAU
    const c = Math.cos(a)
    const s = Math.sin(a)
    const lip = 0.0036 * Math.pow(Math.sin(clamp(v * 1.02) * Math.PI), 0.25)
    const y = -slope - length + 0.012 - v * 0.066
    const center = shoulder - 0.014 + 0.046
    out.set(side * (center + c * (cuff * 0.98 + lip)), y, 0.034 + s * (0.028 + lip))
  }, { closed: true, uv: [1, 0.3] })
}

// Hemdkragen: Steg nach oben, Umbruch, Fall nach außen mit Kragenspitzen
export function shirtCollar(cut, res = 1) {
  const n = Math.round(110 * res)
  return surface(n, 26, (u, v, out) => {
    const phi = (u - 0.5) * 2 // -1 rechte Spitze, 0 Nacken, 1 linke Spitze
    const angle = -Math.PI / 2 + phi * Math.PI * 0.965
    const rx = cut.neck + 0.004
    const rz = 0.056
    const frontness = smooth(0.35, 1, Math.abs(phi))
    const baseY = mix(-0.012, -cut.frontDrop + 0.012, Math.pow(smooth(0.15, 1, Math.abs(phi)), 1.25))
    const stand = mix(0.046, 0.034, frontness)
    const fall = mix(0.05, 0.078, Math.pow(frontness, 2.4))
    const cx = Math.cos(angle)
    const cz = Math.sin(angle)
    let y
    let away
    if (v < 0.4) {
      const t = v / 0.4
      y = baseY + stand * t
      away = 0.002 * t
    } else {
      const t = (v - 0.4) / 0.6
      const roll = Math.min(1, t * 5)
      y = baseY + stand + 0.004 * Math.sin(roll * Math.PI) - fall * t
      away = 0.002 + 0.007 * Math.sqrt(roll) + (0.018 + 0.012 * frontness) * t
    }
    // Kragenspitzen: die Vorderkante läuft vom Knopf schräg nach außen
    const t = v > 0.4 ? (v - 0.4) / 0.6 : 0
    const tip = Math.pow(Math.abs(phi), 7) * t
    out.set(
      cx * (rx + away) + Math.sign(phi) * tip * 0.046,
      y - tip * 0.012 + 0.016 * t * gauss(Math.abs(phi) - 0.72, 0.13),
      cz * (rz + away) + 0.012 * frontness * smooth(0, 1, v) + 0.006 * tip,
    )
  }, { uv: [1.2, 0.3] })
}

// Tiefe der Vorderseite an der Stelle (x, y): sucht den passenden Umlaufwinkel und die Höhe
const probe = new Vector3()
function frontDepth(cut, x, y) {
  const ax = Math.abs(x)
  let v = 0.1
  for (let i = 0; i < 4; i += 1) {
    const width = mix(cut.shoulder, cut.chest, smooth(0, 0.28, v)) + (cut.hem - cut.chest) * smooth(0.45, 1, v)
    const a = Math.acos(clamp(power(clamp(ax / width), 1 / 0.82)))
    bodyPoint({ ...cut, fold: 0 }, a, 0, probe)
    const top = probe.y
    bodyPoint({ ...cut, fold: 0 }, a, 1, probe)
    v = clamp((y - top) / (probe.y - top))
    bodyPoint({ ...cut, fold: 0 }, a, v, probe)
  }
  return probe.z
}

// Reverskragen von Sakko und Mantel: folgt der V-Öffnung, bricht nach außen um
export function lapel(cut, side, res = 1) {
  const nv = Math.round(90 * res)
  return surface(14, nv, (u, v, out) => {
    // v: 0 am Schließknopf, 1 am Nacken
    const k = 1 - v
    const xEdge = cut.neck * (1 - Math.pow(clamp(k), 1.16)) + 0.002
    const notch = smooth(0.66, 0.69, v) * (1 - smooth(0.69, 0.76, v))
    const upper = smooth(0.72, 0.8, v)
    const w = mix(0.082 * Math.pow(smooth(0, 0.62, v), 0.7), 0.052, upper) - notch * 0.034
    const x = xEdge + w * u
    const y = v < 0.999
      ? -cut.frontDrop * k - w * u * mix(0.12, 0.62, v) + 0.002
      : 0.004 - w * u * 0.62
    const roll = Math.sin(clamp(u * 1.15) * Math.PI)
    const z = frontDepth(cut, x, y) + 0.005 + 0.01 * roll * (0.35 + 0.65 * v) + 0.004 * (1 - u)
    out.set(side * x, y, z)
  }, { uv: [0.4, 1] })
}

export function backCollar(cut, res = 1) {
  return surface(Math.round(70 * res), 16, (u, v, out) => {
    const angle = mix(-0.2, Math.PI + 0.2, u) + Math.PI
    const cx = Math.cos(angle)
    const cz = Math.sin(angle)
    const up = v < 0.4 ? v / 0.4 : 1 - (v - 0.4) / 0.6 * 1.55
    const away = v < 0.4 ? 0 : 0.006 + (v - 0.4) * 0.03
    out.set(cx * (cut.neck + 0.002 + away), -0.012 + 0.05 * up, cz * (0.05 + away) + 0.004)
  }, { uv: [1, 0.3] })
}

export function button(radius = 0.0056, res = 1) {
  const g = lathe([
    [0.0001, 0.0014], [radius * 0.55, 0.0012], [radius * 0.72, 0.0022], [radius * 0.92, 0.0022], [radius, 0.0012], [radius, 0],
  ], Math.max(10, Math.round(22 * res)))
  g.rotateX(Math.PI / 2)
  return g
}

// Bügel mit Haken. Der Haken folgt der Linie des Logos.
export function hangerHook(res = 1) {
  return tube((t, out) => {
    const r = 0.034
    if (t < 0.3) return out.set(0, mix(-0.012, 0.045, t / 0.3), 0)
    const k = (t - 0.3) / 0.7
    const a = -Math.PI * 0.5 + k * Math.PI * 1.32
    return out.set(Math.cos(a) * r * smooth(0, 0.12, k), 0.045 + r + Math.sin(a) * r, 0)
  }, Math.round(70 * res), Math.max(8, Math.round(12 * res)), 0.0026)
}

export function hangerArms(width = 0.215, slope = 0.1, res = 1) {
  return surface(Math.max(10, Math.round(18 * res)), Math.round(80 * res), (u, v, out) => {
    const a = u * TAU
    const t = v * 2 - 1
    const x = t * width
    const cap = Math.sqrt(clamp(1 - Math.pow(Math.abs(t), 14)))
    const y = -0.014 - slope * Math.pow(Math.abs(t), 1.12) + 0.006 * gauss(t, 0.2)
    out.set(x, y + Math.sin(a) * 0.0085 * cap, Math.cos(a) * (0.006 + 0.01 * Math.pow(Math.abs(t), 2)) * cap - 0.012 * t * t)
  }, { closed: true, uv: [0.4, 2] })
}

/* ------------------------------------------------------------------ Gefaltetes */

// Schlangenprofil: n Lagen übereinander, Umbrüche als Halbkreise
function serpentine(width, layers, gap) {
  const points = []
  const half = width / 2
  for (let i = 0; i < layers; i += 1) {
    const y = i * gap
    const dir = i % 2 ? -1 : 1
    const inset = 0.004 * (i % 3)
    for (let k = 0; k <= 22; k += 1) points.push([dir * mix(-half + (i ? 0 : inset), half, k / 22), y])
    if (i < layers - 1) {
      for (let k = 1; k < 10; k += 1) {
        const a = -Math.PI / 2 + Math.PI * k / 10
        points.push([dir * (half + Math.cos(a) * gap / 2), y + gap / 2 + Math.sin(a) * gap / 2])
      }
    }
  }
  return points
}

// Band entlang eines Profils in der x/y-Ebene, entlang z ausgedehnt, mit Stoffdicke und Kanten
export function ribbon(profile, depth, thickness, { res = 1, soft = 0.0016, seed = 1, uv = [6, 3] } = {}) {
  const n = profile.length - 1
  const at = (v) => {
    const f = v * n
    const i = Math.min(n - 1, Math.floor(f))
    const t = f - i
    const a = profile[i]
    const b = profile[i + 1]
    const p = profile[Math.max(0, i - 1)]
    const q = profile[Math.min(n, i + 2)]
    const x = mix(a[0], b[0], t)
    const y = mix(a[1], b[1], t)
    let tx = mix(b[0] - p[0], q[0] - a[0], t)
    let ty = mix(b[1] - p[1], q[1] - a[1], t)
    const l = Math.hypot(tx, ty) || 1
    tx /= l; ty /= l
    return [x, y, -ty, tx]
  }
  const nw = Math.max(8, Math.round(28 * res))
  const nl = Math.max(40, Math.round(n * Math.min(1, res * 1.15)))
  const around = nw * 2 + 8
  // Querschnitt: Oberseite, runde Kante, Unterseite, runde Kante
  const cross = []
  for (let i = 0; i <= nw; i += 1) cross.push([mix(-0.5, 0.5, i / nw), 1])
  for (let i = 1; i < 4; i += 1) cross.push([0.5 + Math.sin(i * Math.PI / 4) * thickness / depth / 2, Math.cos(i * Math.PI / 4)])
  for (let i = nw; i >= 0; i -= 1) cross.push([mix(-0.5, 0.5, i / nw), -1])
  for (let i = 1; i < 4; i += 1) cross.push([-0.5 - Math.sin(i * Math.PI / 4) * thickness / depth / 2, -Math.cos(i * Math.PI / 4)])
  cross.push(cross[0])
  return surface(cross.length - 1, nl, (u, v, out) => {
    const [cz, side] = cross[Math.round(u * (cross.length - 1))]
    const [x, y, nx, ny] = at(v)
    const wobble = soft * fbm(cz * 5 + seed, v * 9, seed, 3) * 2
    const t = side * thickness / 2 + wobble
    out.set(x + nx * t, y + ny * t, cz * depth + soft * 1.4 * noise2(v * 14, cz * 3, seed + 3))
  }, { closed: true, uv: [uv[0] * (around / (cross.length - 1)), uv[1]] })
}

export function foldedCloth({ width = 0.3, depth = 0.22, layers = 5, gap = 0.009, thickness = 0.0082, res = 1, seed = 1, soft = 0.0016 } = {}) {
  return ribbon(serpentine(width, layers, gap), depth, thickness, { res, seed, soft, uv: [2.4, layers * 1.4] })
}

export function rolledCloth({ length = 1.1, core = 0.018, pitch = 0.0135, depth = 0.3, thickness = 0.0122, res = 1, seed = 1 } = {}) {
  const points = []
  const outer = Math.sqrt(core * core + length * pitch / Math.PI)
  const n = Math.round(260 * Math.max(0.5, res))
  for (let i = 0; i <= n; i += 1) {
    const l = length * i / n
    const r = Math.sqrt(Math.max(core * core, outer * outer - l * pitch / Math.PI))
    const a = (outer - r) * TAU / pitch
    points.push([Math.sin(a) * r, outer - Math.cos(a) * r])
  }
  return { geometry: ribbon(points, depth, thickness, { res, seed, soft: 0.0012, uv: [2.4, 8] }), radius: outer + thickness / 2 }
}

// Gelegtes Hemd: Paket mit gerundeten Kanten und sichtbaren Stofflagen. Kragenseite liegt bei -z.
export function foldedShirtBody({ width = 0.25, depth = 0.34, height = 0.034, res = 1, seed = 1 } = {}) {
  const wall = 0.3
  return surface(Math.round(150 * res), Math.round(70 * res), (u, v, out) => {
    // v: 0 Oberseite Mitte -> Kante -> 1 Unterseite Mitte
    const a = -u * TAU
    const c = power(Math.cos(a), 0.22)
    const s = power(Math.sin(a), 0.22)
    let reach = 1
    let y = height
    let bulge = 0
    if (v < 0.55) {
      reach = v / 0.55
      const dome = 0.0035 * (1 - Math.pow(reach, 4))
      const edge = Math.pow(reach, 14) * 0.006
      y = height + dome - edge
    } else if (v < 0.55 + wall) {
      const t = (v - 0.55) / wall
      y = mix(height - 0.006, 0.003, t)
      bulge = 0.005 * Math.sin(t * Math.PI) + 0.0016 * Math.abs(Math.sin(t * Math.PI * 4))
    } else {
      reach = 1 - (v - 0.55 - wall) / (0.45 - wall)
      y = 0.001
    }
    const x = c * (width / 2 * reach + bulge)
    const z = s * (depth / 2 * reach + bulge)
    const top = v < 0.55 ? 1 - Math.pow(reach, 8) * 0.6 : 0
    const crease = top * (0.003 * fbm(x * 15, z * 11, seed, 3) + 0.0011 * Math.sin(x * 34 + z * 12 + seed))
    out.set(x, y + crease, z)
  }, { closed: true, uv: [1.6, 1.2] })
}

// Kragen eines gelegten Hemds: hinten stehend, vorn flach mit zwei Spitzen auf der Brust
// `press` < 1 drückt den Steg flach, wenn weitere Hemden darauf liegen.
function collarPoint({ height = 0.034, press = 1 }) {
  return (u, v, out) => {
    const phi = (u - 0.5) * 2
    const side = Math.sign(phi) || 1
    const theta = phi * Math.PI * 0.978
    const front = Math.abs(phi)
    const nx = Math.sin(theta)
    const nz = -Math.cos(theta)
    const x0 = nx * 0.063
    const z0 = -0.112 + nz * 0.048
    const stand = mix(0.031, 0.015, smooth(0.15, 0.95, front)) * press
    const base = height + 0.002
    if (v < 0.3) return out.set(x0 * (0.97 + 0.03 * (v / 0.3)), base + stand * (v / 0.3), z0)
    // Kragenblatt: fällt hinten und seitlich steil auf den Steg zurück, liegt vorn flach und läuft in zwei Spitzen aus
    const t = (v - 0.3) / 0.7
    const flat = smooth(0.56, 0.9, front)
    const tip = smooth(0.7, 1, front)
    let dx = mix(nx, side * 0.64, flat)
    let dz = mix(nz, 0.77, flat)
    const l = Math.hypot(dx, dz) || 1
    dx /= l; dz /= l
    const reach = mix(0.0135, mix(0.05, 0.079, tip), flat)
    const drop = Math.pow(1 - t, mix(1.05, 2.6, flat))
    const rounded = 0.0035 * Math.sin(Math.min(1, t * 5) * Math.PI) * press
    const lift = mix(0.004, 0.0082, flat) * mix(0.4, 1, press) + 0.0022 * flat * t * t
    const lip = t > 0.95 ? (t - 0.95) / 0.05 * 0.0026 : 0
    const out2 = reach * Math.pow(t, mix(0.62, 0.95, flat))
    return out.set(x0 + dx * out2, base + lift + (stand - lift) * drop + rounded - lip, z0 + dz * out2)
  }
}

export function foldedCollar({ height, res = 1, press } = {}) {
  return surface(Math.round(120 * res), Math.round(30 * Math.max(0.6, res)), collarPoint({ height, press }), { uv: [1.2, 0.3] })
}

// Kanten und Steppnähte: erst sie machen Kragen, Knopfleiste und Tasche auf Entfernung lesbar
export function foldedSeams({ height = 0.034, res = 1, press = 1 } = {}) {
  const at = collarPoint({ height, press })
  const n = Math.round(150 * Math.max(0.5, res))
  // Weg um das Kragenblatt: linke Vorderkante, Außenkante, rechte Vorderkante
  const around = (inset, lift) => (t, p) => {
    const a = 0.16
    if (t < a) at(inset * 0.35, mix(0.34, 1 - inset, t / a), p)
    else if (t > 1 - a) at(1 - inset * 0.35, mix(0.34, 1 - inset, (1 - t) / a), p)
    else at(mix(inset * 0.35, 1 - inset * 0.35, (t - a) / (1 - 2 * a)), 1 - inset, p)
    p.y += lift
    return p
  }
  const line = (points, radius) => tube((t, p) => {
    const f = t * (points.length - 1)
    const i = Math.min(points.length - 2, Math.floor(f))
    return p.set(mix(points[i][0], points[i + 1][0], f - i), height + mix(points[i][2], points[i + 1][2], f - i), mix(points[i][1], points[i + 1][1], f - i))
  }, 40, 5, radius)
  const over = (z) => 0.0062 - 0.0045 * Math.pow(Math.abs(z) / 0.17, 8)
  const rows = Array.from({ length: 20 }, (_, i) => mix(-0.05, 0.16, i / 19))
  const edge = tube(around(0.004, 0.0002), n, 6, 0.0013)
  const seams = [tube(around(0.075, 0.0009), n, 5, 0.0005)]
  for (const x of [-0.0148, 0.0148]) seams.push(line(rows.map((z) => [x, z, over(z) - 0.0012]), 0.0007))
  seams.push(line([[0.03, 0.01, 0.0046], [0.03, 0.074, 0.0042], [0.036, 0.081, 0.004], [0.082, 0.081, 0.0034], [0.088, 0.074, 0.0032], [0.088, 0.01, 0.0034]], 0.0007))
  return { edge, seams: merge(seams) }
}
