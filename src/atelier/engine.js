import {
  HalfFloatType, NoToneMapping, PCFShadowMap, PerspectiveCamera, Scene, ShaderMaterial, Vector2, Vector3,
  WebGLRenderer, WebGLRenderTarget,
} from 'three'
import './softshadow.js'
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js'
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js'
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js'
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js'
import { studioEnvironment, StudioFloor, dust } from './studio.js'
import { clearTextureCache } from './textures.js'

// Eine Bühne = ein Renderer. Die Szene beschreibt nur Inhalt und Kamera, alles andere
// (Güte, Takt, Pause, Nachbearbeitung, Messung) liegt hier.

export const TIERS = {
  high: { name: 'high', dpr: 1.6, res: 1, tex: 512, shadow: 2048, samples: 4, bloom: true, reflection: 0.5, particles: 1, physical: true },
  medium: { name: 'medium', dpr: 1.5, res: 0.72, tex: 512, shadow: 1024, samples: 4, bloom: true, reflection: 0.34, particles: 0.6, physical: true },
  low: { name: 'low', dpr: 1.15, res: 0.46, tex: 256, shadow: 512, samples: 2, bloom: false, reflection: 0, particles: 0.35, physical: false },
}

export function pickTier(rendererName = '') {
  const forced = new URLSearchParams(window.location.search).get('guete')
  if (forced && TIERS[forced]) return TIERS[forced]
  if (/swiftshader|llvmpipe|software|basic render/i.test(rendererName)) return TIERS.low
  const coarse = window.matchMedia('(pointer: coarse)').matches
  const small = Math.min(window.innerWidth, window.innerHeight) < 620
  const memory = navigator.deviceMemory || 8
  const cores = navigator.hardwareConcurrency || 4
  if (memory <= 3 || cores <= 3) return TIERS.low
  if (coarse || small || memory <= 4 || cores <= 6) return TIERS.medium
  return TIERS.high
}

// ACES Filmic (Fit nach Stephen Hill), danach Farbabstufung, Vignette und feines Dithering gegen Streifen.
const gradeShader = {
  uniforms: {
    tDiffuse: { value: null }, uExposure: { value: 1 }, uTime: { value: 0 }, uAspect: { value: 1 },
    uShadow: { value: new Vector3(0.99, 1.0, 1.015) }, uLight: { value: new Vector3(1.02, 1.0, 0.985) },
    uVignette: { value: 0.19 }, uGrain: { value: 0.006 },
    uBase: { value: new Vector3(15 / 255, 17 / 255, 18 / 255) }, // #15161a abzüglich des Rests aus der Filmkurve
  },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
  fragmentShader: `
    varying vec2 vUv; uniform sampler2D tDiffuse; uniform float uExposure; uniform float uTime; uniform float uAspect;
    uniform vec3 uShadow; uniform vec3 uLight; uniform float uVignette; uniform float uGrain; uniform vec3 uBase;
    const mat3 ACES_IN = mat3(0.59719, 0.07600, 0.02840, 0.35458, 0.90834, 0.13383, 0.04823, 0.01566, 0.83777);
    const mat3 ACES_OUT = mat3(1.60475, -0.10208, -0.00327, -0.53108, 1.10813, -0.07276, -0.07367, -0.00605, 1.07602);
    vec3 aces(vec3 c){
      c = ACES_IN * c;
      vec3 a = c * (c + 0.0245786) - 0.000090537;
      vec3 b = c * (0.983729 * c + 0.4329510) + 0.238081;
      return clamp(ACES_OUT * (a / b), 0.0, 1.0);
    }
    float hash(vec2 p){ vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
    void main(){
      vec3 c = texture2D(tDiffuse, vUv).rgb * uExposure;
      vec2 d = (vUv - 0.5) * vec2(mix(1.0, uAspect, 0.35), 1.0);
      c *= 1.0 - uVignette * smoothstep(0.18, 0.95, dot(d, d) * 2.2);
      c = aces(c);
      float l = dot(c, vec3(0.2126, 0.7152, 0.0722));
      c *= mix(uShadow, uLight, smoothstep(0.04, 0.6, l));
      c = mix(vec3(l), c, 1.015);
      c = mix(c * 12.92, 1.055 * pow(max(c, vec3(0.0)), vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c));
      c = pow(pow(max(c, vec3(0.0)), vec3(1.7)) + pow(uBase, vec3(1.7)), vec3(1.0 / 1.7)); // Schwarzpunkt = Seitengrund, damit die Bühne ohne Kante in die Seite übergeht
      c += (hash(gl_FragCoord.xy + fract(uTime) * 61.0) - 0.5) * uGrain;
      gl_FragColor = vec4(c, 1.0);
    }`,
}

const nextTask = () => new Promise((resolve) => { setTimeout(resolve, 0) })

export class Atelier {
  constructor(canvas, { onStatus = () => {}, calm = false } = {}) {
    this.canvas = canvas
    this.onStatus = onStatus
    this.calm = calm
    this.disposed = false
    this.running = false
    this.paused = false
    this.visible = true
    this.time = 0
    this.progress = 0
    this.progressTarget = 0
    this.pointer = new Vector2()
    this.pointerTarget = new Vector2()
    this.state = {}
    this.stats = { frames: 0, fps: 0, min: 0, worst: 0, tier: '', dpr: 1, triangles: 0, drawCalls: 0, steps: [] }
    this.samples = []

    const renderer = new WebGLRenderer({ canvas, antialias: false, alpha: false, stencil: false, powerPreference: 'high-performance' })
    if (!renderer.capabilities.isWebGL2) throw new Error('WebGL2 fehlt')
    this.renderer = renderer
    const gl = renderer.getContext()
    const info = gl.getExtension('WEBGL_debug_renderer_info')
    this.gpu = info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER)
    this.tier = { ...pickTier(this.gpu) }
    this.stats.tier = this.tier.name
    this.stats.gpu = this.gpu
    renderer.toneMapping = NoToneMapping
    renderer.shadowMap.enabled = this.tier.shadow > 0
    renderer.shadowMap.type = PCFShadowMap
    renderer.info.autoReset = false
    this.dpr = Math.min(window.devicePixelRatio || 1, this.tier.dpr)
    this.maxDpr = this.dpr
    this.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy())

    this.scene = new Scene()
    this.camera = new PerspectiveCamera(30, 1, 0.1, 30)
    this.loop = this.loop.bind(this)
    this.onLost = (event) => { event.preventDefault(); this.stop(); this.onStatus({ type: 'lost' }) }
    canvas.addEventListener('webglcontextlost', this.onLost)
  }

  // Lädt in echten Etappen: Licht, Modelle, Shader, erstes Bild. `report` erhält 0..1.
  async build(factory, report = () => {}) {
    const step = async (value) => { report(value); await nextTask(); return !this.disposed }
    this.environment = studioEnvironment(this.renderer, factory.environment)
    this.scene.environment = this.environment.texture
    if (!await step(0.12)) return false

    const kit = {
      scene: this.scene, camera: this.camera, renderer: this.renderer, tier: this.tier, anisotropy: this.anisotropy, calm: this.calm,
      add: (object) => { this.scene.add(object); return object },
      floor: (options = {}) => {
        this.floor = new StudioFloor({ ...options, enabled: this.tier.reflection > 0, resolution: this.tier.reflection || 0.1 })
        this.scene.add(this.floor)
        return this.floor
      },
      dust: (options = {}) => {
        this.particles = dust({ ...options, count: Math.round((options.count || 420) * this.tier.particles) })
        this.scene.add(this.particles)
        return this.particles
      },
      step: (value) => step(0.12 + value * 0.6),
    }
    this.view = await factory.create(kit)
    if (this.disposed) return false
    clearTextureCache()
    if (!await step(0.76)) return false

    const samples = this.tier.samples
    this.composer = new EffectComposer(this.renderer, new WebGLRenderTarget(4, 4, { type: HalfFloatType, samples }))
    this.composer.addPass(new RenderPass(this.scene, this.camera))
    this.bloom = new UnrealBloomPass(new Vector2(4, 4), 0.3, 0.8, 1)
    this.bloom.enabled = this.tier.bloom
    this.composer.addPass(this.bloom)
    this.grade = new ShaderPass(new ShaderMaterial({ ...gradeShader, uniforms: structuredUniforms(), depthTest: false, depthWrite: false }))
    this.grade.uniforms = this.grade.material.uniforms
    this.grade.uniforms.uExposure.value = factory.exposure ?? 1
    this.composer.addPass(this.grade)
    this.resize()
    this.view.frame?.(0, 0, this.snapshot())
    this.compiling = this.renderer.compileAsync(this.scene, this.camera)
    await this.compiling
    this.compiling = null
    if (!await step(0.94)) return false
    this.draw(0)
    report(1)
    this.ready = true
    return true
  }

  snapshot() {
    return { progress: this.progress, pointer: this.pointer, state: this.state, aspect: this.camera.aspect, calm: this.calm, portrait: this.camera.aspect < 0.95 }
  }

  resize() {
    const { clientWidth, clientHeight } = this.canvas
    if (!clientWidth || !clientHeight || !this.composer) return
    this.width = clientWidth
    this.height = clientHeight
    this.renderer.setPixelRatio(this.dpr)
    this.renderer.setSize(clientWidth, clientHeight, false)
    this.composer.setPixelRatio(this.dpr)
    this.composer.setSize(clientWidth, clientHeight)
    this.bloom.setSize(clientWidth * this.dpr * 0.6, clientHeight * this.dpr * 0.6)
    this.camera.aspect = clientWidth / clientHeight
    this.camera.updateProjectionMatrix()
    this.floor?.setSize(clientWidth * this.dpr, clientHeight * this.dpr)
    this.grade.uniforms.uAspect.value = this.camera.aspect
    this.stats.dpr = this.dpr
    if (this.ready && !this.running) this.draw(0)
  }

  setProgress(value) { this.progressTarget = value }
  setPointer(x, y) { this.pointerTarget.set(x, y) }
  setState(patch) {
    this.state = { ...this.state, ...patch }
    if (this.ready && !this.running) this.settle()
  }

  // Im angehaltenen Zustand direkt ins Zielbild springen statt zu animieren
  settle() {
    this.progress = this.progressTarget
    for (let i = 0; i < 90; i += 1) this.view.frame?.(0.05, this.time, this.snapshot())
    this.draw(0)
  }

  draw(dt) {
    if (this.disposed) return
    this.renderer.info.reset()
    this.view.frame?.(dt, this.time, this.snapshot())
    if (this.particles) this.particles.material.uniforms.uTime.value = this.time
    this.camera.updateMatrixWorld()
    this.scene.updateMatrixWorld()
    this.floor?.update(this.renderer, this.scene, this.camera)
    this.grade.uniforms.uTime.value = this.time
    this.composer.render(dt)
    this.stats.triangles = this.renderer.info.render.triangles
    this.stats.drawCalls = this.renderer.info.render.calls
  }

  setPaused(paused) { this.paused = paused; this.sync() }
  setVisible(visible) { this.visible = visible; this.sync() }

  sync() {
    const shouldRun = this.ready && !this.paused && this.visible && !document.hidden && !this.still && !this.disposed
    if (shouldRun && !this.running) this.start()
    if (!shouldRun && this.running) this.stop()
  }

  start() {
    this.running = true
    this.last = 0
    this.samples = []
    this.raf = requestAnimationFrame(this.loop)
  }

  stop() {
    this.running = false
    cancelAnimationFrame(this.raf)
  }

  loop(now) {
    if (!this.running) return
    this.raf = requestAnimationFrame(this.loop)
    if (!this.last) { this.last = now; return }
    const elapsed = now - this.last
    if (elapsed < 15) return // höchstens rund 60 Bilder pro Sekunde, auch auf 120-Hz-Anzeigen
    this.last = now
    const dt = Math.min(elapsed, 100) / 1000
    this.time += dt
    const ease = 1 - Math.exp(-dt * 5)
    this.progress += (this.progressTarget - this.progress) * ease
    this.pointer.lerp(this.pointerTarget, 1 - Math.exp(-dt * 2.6))
    this.draw(dt)
    this.stats.frames += 1
    if (elapsed < 250) this.measure(elapsed)
  }

  measure(elapsed) {
    this.samples.push(elapsed)
    if (this.samples.length < 45) return
    const sorted = [...this.samples].sort((a, b) => a - b)
    const mean = sorted.reduce((sum, v) => sum + v, 0) / sorted.length
    this.samples = []
    this.windows = (this.windows || 0) + 1
    const fps = 1000 / mean
    this.stats.fps = Math.round(fps * 10) / 10
    this.stats.worst = Math.round(sorted[Math.floor(sorted.length * 0.95)] * 10) / 10
    if (this.windows > 1) this.stats.min = this.stats.min ? Math.min(this.stats.min, this.stats.fps) : this.stats.fps
    this.canvas.dataset.fps = String(this.stats.fps)
    if (this.windows > 1 && fps < 36) this.reduce(fps)
  }

  // Güte schrittweise senken: Pixeldichte, Bloom, Spiegelung, dann Standbild unter 24 fps.
  reduce(fps) {
    const { steps } = this.stats
    if (this.dpr > this.maxDpr * 0.7 && this.dpr > 0.8) {
      this.dpr = Math.max(0.8, this.dpr * 0.82)
      steps.push(`dpr ${this.dpr.toFixed(2)}`)
      this.resize()
    } else if (this.bloom.enabled) {
      this.bloom.enabled = false
      steps.push('bloom aus')
    } else if (this.floor?.enabled) {
      this.floor.enabled = false
      this.floor.uniforms.uStrength.value = 0
      steps.push('spiegelung aus')
    } else if (this.dpr > 0.62) {
      this.dpr = Math.max(0.6, this.dpr * 0.85)
      steps.push(`dpr ${this.dpr.toFixed(2)}`)
      this.resize()
    } else if (this.renderer.shadowMap.autoUpdate) {
      this.renderer.shadowMap.autoUpdate = false
      steps.push('schatten statisch')
    } else if (fps < 24) {
      this.still = true
      steps.push('standbild')
      this.sync()
      this.onStatus({ type: 'still', fps })
    }
  }

  dispose() {
    this.disposed = true
    this.stop()
    this.canvas.removeEventListener('webglcontextlost', this.onLost)
    // three.js fragt beim Kompilieren die Materialien ab: erst danach freigeben, sonst bricht ein schneller Seitenwechsel ab
    if (this.compiling) this.compiling.then(() => this.release())
    else this.release()
  }

  release() {
    this.view?.dispose?.()
    this.scene.traverse((object) => {
      object.geometry?.dispose()
      const materials = Array.isArray(object.material) ? object.material : [object.material]
      materials.filter(Boolean).forEach((material) => {
        Object.values(material).forEach((value) => { if (value?.isTexture) value.dispose() })
        material.dispose()
      })
    })
    this.floor?.dispose()
    this.environment?.dispose()
    this.composer?.dispose()
    this.bloom?.dispose()
    this.renderer.dispose()
    // Kontext sofort freigeben, sonst sammeln sich beim Seitenwechsel alte Kontexte an
    if (!this.renderer.getContext().isContextLost()) this.renderer.forceContextLoss()
  }
}

function structuredUniforms() {
  const out = {}
  for (const [key, uniform] of Object.entries(gradeShader.uniforms)) {
    out[key] = { value: uniform.value?.clone ? uniform.value.clone() : uniform.value }
  }
  return out
}

// Weiches Nachführen, unabhängig von der Bildrate
export const damp = (current, target, rate, dt) => (dt ? current + (target - current) * (1 - Math.exp(-rate * dt)) : target)
