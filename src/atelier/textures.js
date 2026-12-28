import {
  CanvasTexture, DataTexture, LinearFilter, LinearMipmapLinearFilter, NoColorSpace,
  RGBAFormat, RepeatWrapping, SRGBColorSpace, UnsignedByteType,
} from 'three'
import { clamp, fbm, noise2, rng, smooth } from './noise.js'

// Prozedurale PBR-Texturen: aus einem Höhenfeld entstehen Normal Map und Roughness Map,
// optional eine Farbabweichung. Alle Muster sind kachelbar, nichts wird geladen.

const TAU = Math.PI * 2

// Höhe 0..1 an der Stelle (u, v) in 0..1, gröbere Fäden als in echt, damit sie auf Bildschirmabstand lesbar sind.
const weaves = {
  // Hemdenpopeline: glatte Leinwandbindung
  poplin: (u, v) => {
    const n = 48
    const x = Math.sin(u * TAU * n)
    const y = Math.sin(v * TAU * n)
    const over = (Math.floor(u * n * 2) + Math.floor(v * n * 2)) % 2
    return 0.5 + 0.22 * (over ? x : y) + 0.14 * fbm(u * 6, v * 6, 3, 3, 6)
  },
  // Anzugwolle: diagonaler Köpergrat
  twill: (u, v) => {
    const n = 40
    const rib = Math.sin((u + v) * TAU * n) * 0.5 + 0.5
    const thread = Math.sin((u - v) * TAU * n * 2) * 0.12
    return 0.15 + 0.6 * Math.pow(rib, 0.8) + thread + 0.22 * fbm(u * 24, v * 24, 9, 2, 24)
  },
  // Satin: feine Längsfäden, fast eben
  satin: (u, v) => 0.5 + 0.2 * noise2(u * 180, v * 6, 4, 180) + 0.12 * fbm(u * 5, v * 5, 7, 3, 5),
  // Leinen: unregelmäßig dicke Fäden
  linen: (u, v) => {
    const n = 34
    const wx = 0.6 + 0.4 * noise2(u * n, v * 3, 5, n)
    const wy = 0.6 + 0.4 * noise2(u * 3, v * n, 8, n)
    const over = (Math.floor(u * n) + Math.floor(v * n)) % 2
    const x = Math.sin((u * n % 1) * Math.PI) * wx
    const y = Math.sin((v * n % 1) * Math.PI) * wy
    return clamp(over ? 0.35 + 0.6 * x : 0.2 + 0.65 * y)
  },
  // Frottier: dichte Schlingen
  terry: (u, v) => {
    const n = 40
    const cx = u * n
    const cy = v * n
    let h = 0
    for (let j = -1; j <= 1; j += 1) {
      for (let i = -1; i <= 1; i += 1) {
        const gx = Math.floor(cx) + i
        const gy = Math.floor(cy) + j
        const jx = 0.5 + 0.36 * noise2(gx * 1.37 + 0.5, gy * 1.71 + 0.5, 11)
        const jy = 0.5 + 0.36 * noise2(gx * 1.91 + 0.5, gy * 1.13 + 0.5, 12)
        const d = Math.hypot(cx - gx - jx, cy - gy - jy)
        h = Math.max(h, 1 - d * 1.15)
      }
    }
    return clamp(h)
  },
  // Kleidersack: glattes Ripstop mit feinem Raster
  ripstop: (u, v) => {
    const n = 20
    const gx = Math.pow(Math.abs(Math.cos(u * Math.PI * n)), 40)
    const gy = Math.pow(Math.abs(Math.cos(v * Math.PI * n)), 40)
    return 0.3 + 0.5 * Math.max(gx, gy) + 0.1 * noise2(u * 120, v * 120, 2, 120) + 0.2 * fbm(u * 4, v * 4, 3, 3, 4)
  },
  // Geschliffener Studioboden: nur sanfte Politurunterschiede
  polish: (u, v) => 0.5 + 0.55 * fbm(u * 4, v * 4, 41, 4, 4) + 0.08 * noise2(u * 90, v * 90, 42, 90),
  // Grobes Teppichrückengewebe
  backing: (u, v) => {
    const n = 64
    const over = (Math.floor(u * n) + Math.floor(v * n)) % 2
    return over ? 0.2 + 0.8 * Math.sin((u * n % 1) * Math.PI) : 0.25 + 0.6 * Math.sin((v * n % 1) * Math.PI)
  },
  // Gebürstetes Messing
  brushed: (u, v) => 0.5 + 0.35 * noise2(u * 200, v * 4, 21, 200) + 0.15 * noise2(u * 60, v * 2, 22, 60),
  // Dunkles Bügelholz
  wood: (u, v) => {
    const warp = fbm(u * 3, v * 3, 5, 3, 3) * 0.9
    return 0.5 + 0.4 * Math.sin((u * 9 + warp) * TAU) * 0.6 + 0.2 * noise2(u * 90, v * 5, 6, 90)
  },
}

const settings = {
  poplin: { strength: 1.6, rough: 0.78, spread: 0.12 },
  twill: { strength: 2.6, rough: 0.86, spread: 0.12 },
  satin: { strength: 0.7, rough: 0.36, spread: 0.14 },
  linen: { strength: 2.6, rough: 0.88, spread: 0.12 },
  terry: { strength: 4.2, rough: 0.96, spread: 0.06 },
  ripstop: { strength: 1.2, rough: 0.5, spread: 0.22 },
  polish: { strength: 0.6, rough: 0.6, spread: 0.09 },
  backing: { strength: 3, rough: 0.94, spread: 0.08 },
  brushed: { strength: 0.7, rough: 0.34, spread: 0.2 },
  wood: { strength: 0.8, rough: 0.5, spread: 0.24 },
}

function finish(texture, repeat, anisotropy, colorSpace = NoColorSpace) {
  texture.wrapS = RepeatWrapping
  texture.wrapT = RepeatWrapping
  texture.repeat.set(repeat[0], repeat[1])
  texture.magFilter = LinearFilter
  texture.minFilter = LinearMipmapLinearFilter
  texture.generateMipmaps = true
  texture.anisotropy = anisotropy
  texture.colorSpace = colorSpace
  texture.needsUpdate = true
  return texture
}

function fromHeight(height, size, { strength, rough, spread }) {
  const normal = new Uint8Array(size * size * 4)
  const roughness = new Uint8Array(size * size * 4)
  for (let y = 0; y < size; y += 1) {
    const up = ((y + 1) % size) * size
    const down = ((y - 1 + size) % size) * size
    for (let x = 0; x < size; x += 1) {
      const right = (x + 1) % size
      const left = (x - 1 + size) % size
      const i = y * size + x
      const dx = (height[y * size + left] - height[y * size + right]) * strength
      const dy = (height[down + x] - height[up + x]) * strength
      const inv = 127.5 / Math.sqrt(dx * dx + dy * dy + 1)
      normal[i * 4] = dx * inv + 127.5
      normal[i * 4 + 1] = dy * inv + 127.5
      normal[i * 4 + 2] = inv + 127.5
      normal[i * 4 + 3] = 255
      // Fadenkuppen sind glatter als die Tiefen dazwischen
      const r = clamp(rough + (0.5 - height[i]) * spread * 2, 0.04, 1) * 255
      roughness[i * 4] = 255
      roughness[i * 4 + 1] = r
      roughness[i * 4 + 2] = 255
      roughness[i * 4 + 3] = 255
    }
  }
  return { normal, roughness }
}

const cache = new Map()

export function weave(kind, { size = 512, repeat = [4, 4], anisotropy = 4 } = {}) {
  const key = `${kind}:${size}`
  if (!cache.has(key)) {
    const fn = weaves[kind]
    const height = new Float32Array(size * size)
    for (let y = 0; y < size; y += 1) {
      for (let x = 0; x < size; x += 1) height[y * size + x] = fn(x / size, y / size)
    }
    cache.set(key, fromHeight(height, size, settings[kind]))
  }
  const data = cache.get(key)
  const make = (pixels) => finish(new DataTexture(pixels, size, size, RGBAFormat, UnsignedByteType), repeat, anisotropy)
  return { normalMap: make(data.normal), roughnessMap: make(data.roughness) }
}

function canvas(width, height) {
  const element = document.createElement('canvas')
  element.width = width
  element.height = height
  return [element, element.getContext('2d', { willReadFrequently: true })]
}

// Spitze: Blüten, Blätter und Bogenkante. Liefert Alpha (Muster) und Normal Map (Fadenrelief).
export function lace({ size = 1024, seed = 5, repeat = [6, 1], anisotropy = 4, scallop = true } = {}) {
  const [element, ctx] = canvas(size, size)
  const random = rng(seed)
  ctx.fillStyle = '#000'
  ctx.fillRect(0, 0, size, size)
  ctx.lineCap = 'round'

  // Tüllgrund
  ctx.strokeStyle = 'rgba(255,255,255,0.16)'
  ctx.lineWidth = size / 900
  const step = size / 64
  for (let i = -64; i < 128; i += 1) {
    ctx.beginPath()
    ctx.moveTo(i * step, 0)
    ctx.lineTo(i * step + size, size)
    ctx.moveTo(i * step, size)
    ctx.lineTo(i * step + size, 0)
    ctx.stroke()
  }

  const petal = (length, width, alpha) => {
    ctx.beginPath()
    ctx.moveTo(0, 0)
    ctx.bezierCurveTo(width, -length * 0.35, width * 0.9, -length * 0.85, 0, -length)
    ctx.bezierCurveTo(-width * 0.9, -length * 0.85, -width, -length * 0.35, 0, 0)
    ctx.fillStyle = `rgba(255,255,255,${alpha})`
    ctx.fill()
    ctx.strokeStyle = '#fff'
    ctx.lineWidth = size / 300
    ctx.stroke()
    ctx.beginPath()
    ctx.moveTo(0, -length * 0.12)
    ctx.lineTo(0, -length * 0.78)
    ctx.lineWidth = size / 520
    ctx.stroke()
  }

  // Motive über den Rand hinweg zeichnen, damit die Kachel nahtlos bleibt
  const stamp = (x, y, draw) => {
    for (const ox of [-size, 0, size]) {
      ctx.save()
      ctx.translate(x + ox, y)
      draw()
      ctx.restore()
    }
  }
  const flower = (x, y, radius, petals, turn) => stamp(x, y, () => {
    ctx.rotate(turn)
    for (let ring = 0; ring < 2; ring += 1) {
      for (let i = 0; i < petals; i += 1) {
        ctx.save()
        ctx.rotate((i + ring * 0.5) * TAU / petals)
        petal(radius * (ring ? 0.62 : 1), radius * (ring ? 0.2 : 0.3), ring ? 0.85 : 0.6)
        ctx.restore()
      }
    }
    ctx.beginPath()
    ctx.arc(0, 0, radius * 0.14, 0, TAU)
    ctx.fillStyle = '#fff'
    ctx.fill()
  })
  const vine = (x, y, length, turn, bend) => stamp(x, y, () => {
    ctx.rotate(turn)
    ctx.beginPath()
    ctx.moveTo(0, 0)
    ctx.quadraticCurveTo(bend, -length * 0.5, 0, -length)
    ctx.strokeStyle = '#fff'
    ctx.lineWidth = size / 220
    ctx.stroke()
    for (let i = 1; i < 7; i += 1) {
      const t = i / 7
      const px = 2 * (1 - t) * t * bend
      const py = -length * t
      for (const side of [-1, 1]) {
        ctx.save()
        ctx.translate(px, py)
        ctx.rotate(side * (0.9 - t * 0.3))
        petal(length * 0.17 * (1.1 - t * 0.5), length * 0.05, 0.7)
        ctx.restore()
      }
    }
  })

  // Dichte nimmt zum Saum (unten im Bild, v = 0) zu
  const row = size * 0.8
  for (let i = 0; i < 3; i += 1) flower(size * (i + 0.5) / 3, row, size * 0.135, 8, random() * TAU)
  for (let i = 0; i < 3; i += 1) flower(size * i / 3, size * 0.66, size * 0.082, 6, random() * TAU)
  for (let i = 0; i < 3; i += 1) {
    vine(size * (i + 0.5) / 3, size * 0.6, size * 0.3, (random() - 0.5) * 0.5, size * 0.06 * (random() > 0.5 ? 1 : -1))
    vine(size * i / 3, size * 0.55, size * 0.22, (random() - 0.5) * 0.7, size * 0.05)
  }
  for (let i = 0; i < 9; i += 1) flower(random() * size, size * (0.06 + random() * 0.3), size * (0.022 + random() * 0.022), 5, random() * TAU)

  if (scallop) {
    // Bogenkante
    const bows = 9
    ctx.globalCompositeOperation = 'source-over'
    for (let i = 0; i <= bows; i += 1) {
      const x = i * size / bows
      ctx.beginPath()
      ctx.arc(x, size * 0.925, size / bows * 0.52, 0, Math.PI)
      ctx.strokeStyle = '#fff'
      ctx.lineWidth = size / 110
      ctx.stroke()
      ctx.beginPath()
      ctx.arc(x, size * 0.94, size / bows * 0.2, 0, TAU)
      ctx.lineWidth = size / 260
      ctx.stroke()
    }
    ctx.fillStyle = 'rgba(255,255,255,0.7)'
    ctx.fillRect(0, size * 0.915, size, size * 0.012)
  }

  const pixels = ctx.getImageData(0, 0, size, size).data
  const height = new Float32Array(size * size)
  for (let y = 0; y < size; y += 1) {
    const flipped = size - 1 - y
    for (let x = 0; x < size; x += 1) height[y * size + x] = pixels[(flipped * size + x) * 4] / 255
  }
  const normal = fromHeight(height, size, { strength: 2.4, rough: 0.7, spread: 0.1 }).normal
  return {
    alphaMap: finish(new CanvasTexture(element), repeat, anisotropy),
    normalMap: finish(new DataTexture(normal, size, size, RGBAFormat, UnsignedByteType), repeat, anisotropy),
  }
}

// Eigenes Orientmuster: Medaillon, Eckzwickel, drei Bordüren. Kein Nachbau eines bestimmten Stücks.
export function rugPattern({ width = 1024, height = 1536, anisotropy = 8 } = {}) {
  const [element, ctx] = canvas(width, height)
  const c = { wine: '#5c211d', deep: '#3a1413', ink: '#1b2436', sand: '#a8926a', ivory: '#c0ad86', brass: '#8f6c31', teal: '#3b514d' }
  const fill = (color, x, y, w, h) => { ctx.fillStyle = color; ctx.fillRect(x, y, w, h) }
  fill(c.wine, 0, 0, width, height)

  const diamond = (x, y, rx, ry, color) => {
    ctx.beginPath()
    ctx.moveTo(x, y - ry); ctx.lineTo(x + rx, y); ctx.lineTo(x, y + ry); ctx.lineTo(x - rx, y)
    ctx.closePath()
    ctx.fillStyle = color
    ctx.fill()
  }
  const stepped = (x, y, rx, ry, steps, color) => {
    ctx.fillStyle = color
    for (let i = 0; i < steps; i += 1) {
      const t = i / steps
      const w = rx * (1 - t)
      const h = ry * (t + 1 / steps)
      ctx.fillRect(x - w, y - h, w * 2, h * 2)
    }
  }
  const petal = (x, y, a, from, length, wide, color) => {
    const at = (r, side) => [x + Math.cos(a) * r - Math.sin(a) * side, y + Math.sin(a) * r + Math.cos(a) * side]
    ctx.beginPath()
    ctx.moveTo(...at(from, 0))
    ctx.quadraticCurveTo(...at(from + length * 0.55, wide), ...at(from + length, 0))
    ctx.quadraticCurveTo(...at(from + length * 0.55, -wide), ...at(from, 0))
    ctx.fillStyle = color
    ctx.fill()
  }
  // Palmette aus drei Blattkränzen statt einer einfachen Blume
  const rosette = (x, y, radius, outer, inner, petals = 8) => {
    for (let i = 0; i < petals * 2; i += 1) petal(x, y, (i + 0.5) * Math.PI / petals, radius * 0.3, radius * 0.62, radius * 0.17, inner)
    for (let i = 0; i < petals; i += 1) petal(x, y, i * TAU / petals, radius * 0.2, radius * 0.8, radius * 0.24, outer)
    for (let i = 0; i < petals; i += 1) petal(x, y, i * TAU / petals, radius * 0.26, radius * 0.42, radius * 0.1, inner)
    ctx.beginPath(); ctx.arc(x, y, radius * 0.27, 0, TAU); ctx.fillStyle = inner; ctx.fill()
    ctx.beginPath(); ctx.arc(x, y, radius * 0.15, 0, TAU); ctx.fillStyle = outer; ctx.fill()
  }
  // Ranke zwischen zwei Motiven
  const vine = (x, y, size, vertical, flip) => {
    ctx.save()
    ctx.translate(x, y)
    if (vertical) ctx.rotate(Math.PI / 2)
    ctx.beginPath()
    ctx.moveTo(-size * 0.34, 0)
    ctx.bezierCurveTo(-size * 0.12, flip * size * 0.42, size * 0.12, -flip * size * 0.42, size * 0.34, 0)
    ctx.strokeStyle = c.brass
    ctx.lineWidth = Math.max(1, size * 0.035)
    ctx.stroke()
    petal(0, 0, 0.9 * flip, size * 0.04, size * 0.3, size * 0.09, c.teal)
    petal(0, 0, Math.PI + 0.9 * flip, size * 0.04, size * 0.3, size * 0.09, c.wine)
    petal(-size * 0.14, flip * size * 0.13, -1.2 * flip, 0, size * 0.18, size * 0.06, c.sand)
    petal(size * 0.14, -flip * size * 0.13, Math.PI - 1.2 * flip, 0, size * 0.18, size * 0.06, c.sand)
    ctx.restore()
  }

  // Bordüren
  const border = (inset, size, ground, motif) => {
    fill(ground, inset, inset, width - inset * 2, size)
    fill(ground, inset, height - inset - size, width - inset * 2, size)
    fill(ground, inset, inset, size, height - inset * 2)
    fill(ground, width - inset - size, inset, size, height - inset * 2)
    const along = (length) => Math.round(length / (size * 1.25))
    const nx = along(width - inset * 2 - size)
    const ny = along(height - inset * 2 - size)
    const mid = inset + size / 2
    for (let i = 0; i <= nx; i += 1) {
      const x = mid + (width - mid * 2) * i / nx
      const gap = (width - mid * 2) / nx
      motif(x, mid, size, i, false, i < nx ? gap / 2 : 0); motif(x, height - mid, size, i, false, i < nx ? gap / 2 : 0)
    }
    for (let i = 0; i < ny; i += 1) {
      const gap = (height - mid * 2) / ny
      const y = mid + gap * i
      motif(mid, y, size, i, true, gap / 2, i === 0); motif(width - mid, y, size, i, true, gap / 2, i === 0)
    }
  }
  border(0, width * 0.03, c.deep, () => {})
  border(width * 0.03, width * 0.035, c.sand, (x, y, s, i) => diamond(x, y, s * 0.36, s * 0.36, i % 2 ? c.wine : c.ink))
  border(width * 0.068, width * 0.115, c.ink, (x, y, s, i, vertical, half, onlyVine) => {
    if (half) vine(x + (vertical ? 0 : half), y + (vertical ? half : 0), s, vertical, i % 2 ? 1 : -1)
    if (!onlyVine) rosette(x, y, s * 0.36, i % 2 ? c.sand : c.ivory, i % 2 ? c.wine : c.brass)
  })
  border(width * 0.186, width * 0.032, c.ivory, (x, y, s, i) => diamond(x, y, s * 0.34, s * 0.34, i % 2 ? c.ink : c.brass))
  border(width * 0.22, width * 0.008, c.brass, () => {})

  // Feld mit Streumotiven
  const inset = width * 0.228
  ctx.save()
  ctx.beginPath(); ctx.rect(inset, inset, width - inset * 2, height - inset * 2); ctx.clip()
  const cell = width * 0.064
  for (let j = 0; j * cell < height; j += 1) {
    for (let i = 0; i * cell < width; i += 1) {
      const x = i * cell + (j % 2 ? cell / 2 : 0)
      const y = j * cell
      if ((i + j) % 3 === 0) rosette(x, y, cell * 0.24, c.brass, c.deep, 6)
      else diamond(x, y, cell * 0.09, cell * 0.15, (i * 7 + j) % 4 ? c.deep : c.sand)
    }
  }
  // Eckzwickel
  for (const [x, y] of [[inset, inset], [width - inset, inset], [inset, height - inset], [width - inset, height - inset]]) {
    stepped(x, y, width * 0.2, height * 0.15, 9, c.ink)
    stepped(x, y, width * 0.17, height * 0.126, 9, c.teal)
    rosette(x + (x < width / 2 ? 1 : -1) * width * 0.055, y + (y < height / 2 ? 1 : -1) * height * 0.036, width * 0.045, c.sand, c.wine)
  }
  // Mittelmedaillon mit Anhängern
  const cx = width / 2
  const cy = height / 2
  for (const s of [-1, 1]) {
    stepped(cx, cy + s * height * 0.235, width * 0.062, height * 0.05, 8, c.ink)
    rosette(cx, cy + s * height * 0.235, width * 0.034, c.sand, c.wine)
  }
  stepped(cx, cy, width * 0.225, height * 0.2, 14, c.sand)
  stepped(cx, cy, width * 0.212, height * 0.188, 14, c.ink)
  stepped(cx, cy, width * 0.165, height * 0.142, 12, c.wine)
  stepped(cx, cy, width * 0.15, height * 0.128, 12, c.deep)
  for (let i = 0; i < 12; i += 1) {
    const a = i * TAU / 12
    rosette(cx + Math.cos(a) * width * 0.118, cy + Math.sin(a) * height * 0.083, width * 0.02, c.brass, c.ivory, 6)
  }
  rosette(cx, cy, width * 0.088, c.ivory, c.wine, 12)
  rosette(cx, cy, width * 0.045, c.brass, c.ink, 8)
  ctx.restore()

  // Abrasch: feine Farbschwankung je Knüpfreihe, dazu Knotenraster
  const image = ctx.getImageData(0, 0, width, height)
  const data = image.data
  for (let y = 0; y < height; y += 1) {
    const band = 1 + 0.09 * noise2(0.5, y / 46, 31) + 0.05 * noise2(0.5, y / 7, 32)
    for (let x = 0; x < width; x += 1) {
      const i = (y * width + x) * 4
      const g = band * (1 + 0.1 * noise2(x / 2.2, y / 2.2, 33))
      data[i] *= g; data[i + 1] *= g; data[i + 2] *= g
    }
  }
  ctx.putImageData(image, 0, 0)
  const texture = finish(new CanvasTexture(element), [1, 1], anisotropy, SRGBColorSpace)
  return texture
}

// Faserdichte für den Flor: jede Faser hat eine eigene Höhe.
export function pileNoise(size = 256) {
  const random = rng(77)
  const data = new Uint8Array(size * size * 4)
  for (let i = 0; i < size * size; i += 1) {
    data[i * 4] = 90 + random() * 165
    data[i * 4 + 1] = random() * 255
    data[i * 4 + 2] = random() * 255
    data[i * 4 + 3] = 255
  }
  const texture = finish(new DataTexture(data, size, size, RGBAFormat, UnsignedByteType), [1, 1], 1)
  return texture
}

// Frottierbordüre, Rauch- und Wasserränder: eine Kanal-Maske aus einer Funktion.
export function mask(fn, size = 512, repeat = [1, 1]) {
  const data = new Uint8Array(size * size * 4)
  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      const c = fn(x / size, y / size)
      const i = (y * size + x) * 4
      data[i] = c[0] * 255; data[i + 1] = c[1] * 255; data[i + 2] = c[2] * 255; data[i + 3] = 255
    }
  }
  return finish(new DataTexture(data, size, size, RGBAFormat, UnsignedByteType), repeat, 4, SRGBColorSpace)
}

// Emissive Map der Lichtleiste: weiche Enden, hellere Mitte, damit sie wie ein mattierter Diffusor wirkt.
export function diffuserMap() {
  const w = 16
  const h = 128
  const data = new Uint8Array(w * h * 4)
  for (let y = 0; y < h; y += 1) {
    for (let x = 0; x < w; x += 1) {
      const across = Math.sin((x + 0.5) / w * Math.PI)
      const along = smooth(0, 0.08, y / h) * smooth(0, 0.08, 1 - y / h)
      const l = Math.pow(across, 0.6) * along
      const i = (y * w + x) * 4
      data[i] = 255 * l; data[i + 1] = 224 * l; data[i + 2] = 176 * l; data[i + 3] = 255
    }
  }
  const texture = new DataTexture(data, w, h, RGBAFormat, UnsignedByteType)
  texture.colorSpace = SRGBColorSpace
  texture.magFilter = LinearFilter
  texture.minFilter = LinearFilter
  texture.needsUpdate = true
  return texture
}

export function clearTextureCache() {
  cache.clear()
}
