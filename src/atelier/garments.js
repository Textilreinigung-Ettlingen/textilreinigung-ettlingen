import { Group, LOD, Matrix4, Mesh, Vector3 } from 'three'
import {
  backCollar, body, bodyPoint, bodyStrip, button, cuffBand, cuts, hangerArms, hangerHook, lapel, merge, shirtCollar, sleeve,
} from './shapes.js'

// Setzt Kleidungsstücke aus den parametrischen Teilen zusammen. Jedes Stück bekommt drei
// Netzauflösungen; die Bühne wählt je nach Abstand (THREE.LOD) und Gütestufe.

const HALF_PI = Math.PI / 2
const place = (geometry, x, y, z) => geometry.applyMatrix4(new Matrix4().makeTranslation(x, y, z))

function buttonsAlong(cut, positions, lift, radius, res) {
  const p = new Vector3()
  return positions.map((v) => {
    bodyPoint(cut, HALF_PI, v, p, lift)
    return place(button(radius, res), p.x, p.y, p.z)
  })
}

const builders = {
  shirt(cut, res) {
    const clothParts = [
      body(cut, res), sleeve(cut, 1, res), sleeve(cut, -1, res), cuffBand(cut, 1, res), cuffBand(cut, -1, res),
      shirtCollar(cut, res), bodyStrip(cut, 0.015, 0.985, () => [-0.0165, 0.0165], 0.0024, res),
    ]
    if (res > 0.4) clothParts.push(bodyStrip(cut, 0.24, 0.4, () => [0.055, 0.155], 0.002, res, 14))
    const trim = res > 0.25 ? merge(buttonsAlong(cut, [0.04, 0.17, 0.3, 0.43, 0.56, 0.69, 0.82], 0.0042, 0.0056, res)) : null
    return { cloth: merge(clothParts), trim }
  },
  jacket(cut, res) {
    const clothParts = [
      body(cut, res), sleeve(cut, 1, res), sleeve(cut, -1, res),
      lapel(cut, 1, res), lapel(cut, -1, res), backCollar(cut, res),
      // Übertritt der Vorderkante
      bodyStrip(cut, 0.03, 0.99, () => [-0.012, 0.03], 0.0036, res),
    ]
    if (res > 0.4) {
      clothParts.push(bodyStrip(cut, 0.55, 0.62, () => [0.085, 0.19], 0.0034, res, 12))
      clothParts.push(bodyStrip(cut, 0.55, 0.62, () => [-0.19, -0.085], 0.0034, res, 12))
    }
    const trim = res > 0.25 ? merge(buttonsAlong(cut, [0.06, 0.3], 0.007, 0.0105, res)) : null
    return { cloth: merge(clothParts), trim }
  },
  bag(cut, res) {
    const cloth = merge([body(cut, res)])
    const zip = bodyStrip(cut, 0.02, 0.9, (v, u) => [-0.0032, 0.0032, 0.001 * Math.sin(u * 3)], 0.002, res, 6)
    return { cloth, trim: zip }
  },
}
builders.coat = builders.jacket

const geometries = new Map()

export function garmentGeometry(kind, res, seed) {
  const key = `${kind}:${res.toFixed(2)}:${seed}`
  if (!geometries.has(key)) {
    const cut = { ...cuts[kind], seed: seed ?? cuts[kind].seed }
    geometries.set(key, builders[kind](cut, res))
  }
  return geometries.get(key)
}
export const forgetGarments = () => geometries.clear()

export function garment(kind, { cloth, trim, hook, arms, res = 1, seed, lod = true, hanger = true }) {
  const group = new Group()
  const levels = lod ? [[1, 0], [0.5, 3.1], [0.28, 5.3]] : [[1, 0]]
  const holder = new LOD()
  for (const [factor, distance] of levels) {
    const parts = garmentGeometry(kind, res * factor, seed)
    const level = new Group()
    const main = new Mesh(parts.cloth, cloth)
    main.castShadow = true
    main.receiveShadow = true
    level.add(main)
    if (parts.trim) {
      const extra = new Mesh(parts.trim, trim)
      extra.castShadow = false
      level.add(extra)
    }
    holder.addLevel(level, distance)
  }
  group.add(holder)
  if (hanger) {
    const cut = cuts[kind]
    const hookMesh = new Mesh(hangerHook(res), hook)
    const armsMesh = new Mesh(hangerArms(cut.shoulder - 0.012, cut.slope * 0.96, res), arms || hook)
    hookMesh.castShadow = true
    group.add(hookMesh, armsMesh)
  }
  // Drehpunkt ist der Haken: Aufhängung liegt bei y = 0
  const hang = new Group()
  group.position.y = -0.113
  hang.add(group)
  return hang
}
