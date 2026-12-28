import { DoubleSide, Group, InstancedMesh, LOD, Matrix4, Mesh, MeshPhysicalMaterial, MeshStandardMaterial, SphereGeometry, Vector3 } from 'three'
import { brass, cloth } from './studio.js'
import { lathe, merge, surface, tube } from './shapes.js'
import { lace } from './textures.js'
import { clamp, fbm, gauss, mix, noise2, smooth } from './noise.js'

// Brautkleid auf der Schneiderpuppe: Satinrock mit gelegten Bahnen und Schleppe,
// Spitzenmieder, Spitzensaum, Perlen an Ausschnitt und Taille.

const TAU = Math.PI * 2
const WAIST = 1.06
const TRAIN = -0.92 // Richtung der Schleppe (Bogenmaß, 0 = +x, -90° = Rücken)

const angleTo = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b))

function skirt(a, v, out, lift = 0) {
  const back = Math.pow(clamp(Math.cos(angleTo(a, TRAIN)) * 0.5 + 0.5), 5)
  const reach = 0.56 + 0.86 * back
  const warp = a + 0.16 * noise2(a * 1.4 + 3, v * 0.55, 4) + 0.05 * noise2(a * 5, v * 0.9, 6)
  const flare = 0.3 * v + 0.7 * Math.pow(v, 1.55 - 0.25 * back)
  const hip = 0.052 * gauss(v - 0.17, 0.13)
  const c = Math.cos(a)
  const s = Math.sin(a)
  const base = mix(0.121 * c * c + 0.1 * s * s, reach, flare) + hip
  // Bahnen: runde Kuppen, scharfe Täler, unregelmäßig tief
  const depth = 0.6 + 0.55 * noise2(a * 1.9, 2.5, 9)
  const k = 1 - Math.pow(Math.abs(Math.sin(warp * 9)), 0.66)
  const fine = Math.sin(warp * 31 + 2 * noise2(a * 3, v * 1.4, 12)) * 0.12
  const push = (0.006 + 0.088 * Math.pow(v, 1.25)) * ((k * 1.5 - 0.55) * depth + fine) + lift
  const height = WAIST * (1 - v * (1 + 0.62 * back))
  const soft = 0.5 * (height + Math.sqrt(height * height + 0.0012))
  const onFloor = smooth(0.12, 0, soft)
  // Auf dem Boden legt sich die Schleppe in flache Wellen, der Rand bleibt eine ruhige Kurve
  const trail = Math.sqrt(back)
  const edge = 1 - 0.75 * smooth(0.86, 1, v)
  const ripple = onFloor * trail * edge * (0.045 * k * depth + 0.022 * Math.abs(fbm(a * 7, v * 5, 15, 3)))
  const r = base + push * (1 - onFloor * (0.4 + 0.6 * trail))
  out.set(c * r, Math.max(0.004, soft - 0.012 + ripple) + lift * 0.4, s * r)
}

const neckline = (a) => {
  const front = Math.abs(angleTo(a, Math.PI / 2))
  if (front < 0.62) return mix(1.268, 1.352, smooth(0, 0.6, front))
  if (front < 1.6) return mix(1.352, 1.3, smooth(0.62, 1.5, front))
  return mix(1.3, 1.2, smooth(1.6, 3.1, front))
}

function bodice(a, v, out, lift = 0) {
  const c = Math.cos(a)
  const s = Math.sin(a)
  const y = mix(WAIST - 0.012, neckline(a), v)
  const chest = smooth(WAIST, 1.23, y)
  const rx = mix(0.121, 0.158, chest) - 0.012 * smooth(1.26, 1.36, y)
  const rz = mix(0.1, 0.122, chest) - 0.02 * smooth(1.25, 1.36, y)
  const front = Math.PI / 2
  const cup = gauss(angleTo(a, front - 0.52), 0.42) + gauss(angleTo(a, front + 0.52), 0.42)
  const seams = [front - 0.36, front + 0.36, 0, Math.PI].reduce((sum, at) => sum + gauss(angleTo(a, at), 0.03), 0)
  const r = 0.031 * cup * gauss(y - 1.248, 0.062) - 0.0016 * seams + lift
  out.set(c * (rx + r), y, s * (rz + r))
}

const FORM = [
  [1.0, 0.13, 0.105], [1.06, 0.113, 0.092], [1.24, 0.146, 0.116], [1.34, 0.152, 0.098],
  [1.405, 0.142, 0.074], [1.44, 0.086, 0.057], [1.47, 0.054, 0.05], [1.56, 0.049, 0.048],
]

function form(a, v, out) {
  const c = Math.cos(a)
  const s = Math.sin(a)
  const y = mix(1.0, 1.56, v)
  let i = 0
  while (i < FORM.length - 2 && y > FORM[i + 1][0]) i += 1
  const t = smooth(FORM[i][0], FORM[i + 1][0], y)
  const e = mix(1, 0.86, gauss(y - 1.39, 0.05))
  out.set(Math.sign(c) * Math.abs(c) ** e * mix(FORM[i][1], FORM[i + 1][1], t), y, Math.sign(s) * Math.abs(s) ** e * mix(FORM[i][2], FORM[i + 1][2], t))
}

const round = (nu, nv, fn, uv) => surface(Math.max(24, Math.round(nu)), Math.max(8, Math.round(nv)), (u, v, out) => fn(-u * TAU, v, out), { closed: true, uv })

export async function weddingDress({ res = 1, options = {}, step = async () => true }) {
  const { anisotropy = 4, physical = true, size = 512 } = options
  const laceSize = size === 512 ? 1024 : 512
  const satin = cloth('satin', '#c9c3b8', { ...options, repeat: [10, 3], normal: 0.5, sheen: 0.35, sheenColor: '#fff6ea', envMapIntensity: 0.95 })
  const Material = physical ? MeshPhysicalMaterial : MeshStandardMaterial
  const laceMaterial = (seed, repeat) => {
    const maps = lace({ size: laceSize, seed, repeat, anisotropy })
    const material = new Material({ color: '#f0eadf', roughness: 0.72, ...maps, alphaTest: 0.34, side: DoubleSide })
    material.normalScale.setScalar(0.9)
    return material
  }
  const dress = new Group()

  const lod = new LOD()
  for (const [factor, distance] of [[1, 0], [0.55, 4.6]]) {
    const n = res * factor
    const mesh = new Mesh(round(560 * n, 170 * n, (a, v, out) => skirt(a, v, out)), satin)
    mesh.castShadow = true
    mesh.receiveShadow = true
    lod.addLevel(mesh, distance)
  }
  dress.add(lod)
  if (!await step(0.4)) return null

  const hem = new Mesh(round(560 * res, 80 * res, (a, v, out) => skirt(a, mix(0.985, 0.6, v), out, 0.0042), [1.4, 1]), laceMaterial(5, [5, 1]))
  hem.receiveShadow = true
  dress.add(hem)

  const base = new Mesh(round(200 * res, 70 * res, (a, v, out) => bodice(a, v, out), [0.8, 0.4]), satin)
  base.castShadow = true
  base.receiveShadow = true
  const overlay = new Mesh(round(200 * res, 70 * res, (a, v, out) => bodice(a, 1 - v * 1.02, out, 0.0026)), laceMaterial(12, [3, 1]))
  overlay.receiveShadow = true
  dress.add(base, overlay)
  if (!await step(0.75)) return null

  const straps = new Mesh(merge([-1, 1].map((side) => tube(
    (t, p) => p.set(side * mix(0.094, 0.082, t), mix(1.342, 1.262, t) + Math.sin(t * Math.PI) * 0.142, mix(0.098, -0.084, t)),
    Math.round(50 * res), 10, (t, a) => 0.0022 + 0.0062 * Math.sin(a) ** 2,
  ))), satin)
  straps.castShadow = true
  const belt = new Mesh(surface(Math.round(160 * res), 10, (u, v, out) => {
    const a = -u * TAU
    const bulge = 0.0045 + 0.002 * Math.sin(v * Math.PI)
    out.set(Math.cos(a) * (0.1225 + bulge), WAIST - 0.02 + v * 0.034, Math.sin(a) * (0.1015 + bulge))
  }, { closed: true, uv: [2, 0.1] }), satin)
  dress.add(straps, belt)

  // Perlen als Instanzen: Ausschnittkante und drei Reihen auf dem Taillenband
  const points = []
  const p = new Vector3()
  for (let i = 0; i < 130; i += 1) { bodice(i / 130 * TAU, 1, p, 0.003); points.push([p.clone(), 0.0026 + 0.0009 * ((i * 7) % 3)]) }
  for (let row = 0; row < 3; row += 1) {
    for (let i = 0; i < 120; i += 1) {
      const a = (i + row * 0.5) / 120 * TAU
      points.push([new Vector3(Math.cos(a) * 0.1292, WAIST - 0.012 + row * 0.0095, Math.sin(a) * 0.1082), row === 1 ? 0.0036 : 0.0024])
    }
  }
  const pearl = new Material({ color: '#efe8dc', roughness: 0.22, ...(physical ? { clearcoat: 1, clearcoatRoughness: 0.12, sheen: 0.4 } : {}) })
  const pearls = new InstancedMesh(new SphereGeometry(1, 10, 8), pearl, points.length)
  const m = new Matrix4()
  points.forEach(([position, radius], i) => pearls.setMatrixAt(i, m.makeScale(radius, radius, radius).setPosition(position)))
  dress.add(pearls)

  const torso = new Mesh(round(140 * res, 120 * res, form, [2, 2]), cloth('linen', '#8d7f6c', { ...options, repeat: [4, 3], normal: 0.6, sheen: 0.2 }))
  torso.castShadow = true
  torso.receiveShadow = true
  const cap = new Mesh(lathe([[0.0001, 0.052], [0.006, 0.05], [0.008, 0.042], [0.005, 0.034], [0.012, 0.026], [0.03, 0.02], [0.046, 0.012], [0.05, 0.004], [0.05, -0.004]], 48), brass())
  cap.position.y = 1.56
  dress.add(torso, cap)
  return dress
}
