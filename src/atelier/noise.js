// Deterministische Zufalls- und Rauschfunktionen. Gleicher Seed, gleiches Stück.

export function rng(seed = 1) {
  let s = seed >>> 0
  return () => {
    s = (s + 0x6d2b79f5) >>> 0
    let t = s
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const hash = (x, y, seed) => {
  let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(seed, 144665)
  h = Math.imul(h ^ (h >>> 13), 1274126177)
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295
}

const fade = (t) => t * t * t * (t * (t * 6 - 15) + 10)

// Value Noise in [-1, 1]. `period` macht das Muster kachelbar.
export function noise2(x, y, seed = 0, period = 0) {
  const xi = Math.floor(x)
  const yi = Math.floor(y)
  const u = fade(x - xi)
  const v = fade(y - yi)
  const wrap = (n) => (period ? ((n % period) + period) % period : n)
  const a = hash(wrap(xi), wrap(yi), seed)
  const b = hash(wrap(xi + 1), wrap(yi), seed)
  const c = hash(wrap(xi), wrap(yi + 1), seed)
  const d = hash(wrap(xi + 1), wrap(yi + 1), seed)
  return (a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v) * 2 - 1
}

export function fbm(x, y, seed = 0, octaves = 4, period = 0) {
  let sum = 0
  let amp = 0.5
  let freq = 1
  for (let i = 0; i < octaves; i += 1) {
    sum += amp * noise2(x * freq, y * freq, seed + i * 17, period ? period * freq : 0)
    amp *= 0.5
    freq *= 2
  }
  return sum
}

export const clamp = (v, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v))
export const mix = (a, b, t) => a + (b - a) * t
export const smooth = (a, b, v) => {
  const t = clamp((v - a) / (b - a))
  return t * t * (3 - 2 * t)
}
export const gauss = (x, w) => Math.exp(-(x * x) / (w * w))
