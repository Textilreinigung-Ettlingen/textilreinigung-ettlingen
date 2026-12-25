import { Component, lazy, Suspense, useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { ChevronDown } from 'lucide-react'
import SeasonalDecoration from '../ui/SeasonalDecoration'
import NoiseOverlay from '../ui/NoiseOverlay'
import CTAGroup from '../ui/CTAGroup'
import logoFull from '../../assets/logo-full-web.png'

const FabricScene = lazy(() => import('../three/FabricScene'))

const ease = [0.16, 1, 0.3, 1]

function FabricFallback() {
  return (
    <div
      className="absolute inset-0 bg-[radial-gradient(circle_at_50%_45%,#3C3F46_0%,#15161A_70%)]"
      aria-hidden="true"
    />
  )
}

// Check the browser before requesting the optional 3D bundle.
function canLoadFabricScene() {
  try {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false
    const gl = document.createElement('canvas').getContext('webgl2')
    if (!gl) return false
    gl.getExtension('WEBGL_lose_context')?.loseContext()
    return true
  } catch {
    return false
  }
}

// Decorative WebGL must never take down the interactive page.
class FabricErrorBoundary extends Component {
  state = { hasError: false }

  static getDerivedStateFromError() {
    return { hasError: true }
  }

  render() {
    return this.state.hasError ? <FabricFallback /> : this.props.children
  }
}

export default function Hero() {
  const [fabricEnabled, setFabricEnabled] = useState(false)

  useEffect(() => {
    setFabricEnabled(canLoadFabricScene())
  }, [])

  return (
    <section id="top" className="relative flex min-h-[100svh] items-center overflow-hidden bg-ink">
      {fabricEnabled ? (
        <FabricErrorBoundary>
          <Suspense fallback={<FabricFallback />}>
            <FabricScene />
          </Suspense>
        </FabricErrorBoundary>
      ) : <FabricFallback />}
      <NoiseOverlay opacity={0.05} />
      {/* Preserve readable text and navigation even over the brightest animation frame. */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-ink/75" />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink via-ink/10 to-ink/40" />

      <SeasonalDecoration />

      <div className="container-premium relative z-10 pb-24 pt-32 md:pb-32 md:pt-40">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: [0, -10, 0] }}
          transition={{
            opacity: { duration: 1, ease },
            y: { duration: 5, repeat: Infinity, ease: 'easeInOut', delay: 1 },
          }}
          className="relative mx-auto mb-8 flex justify-center"
        >
          <img
            src={logoFull}
            alt="Textilreinigung Ettlingen"
            className="h-28 w-auto object-contain drop-shadow-[0_12px_30px_rgba(0,0,0,0.55)] sm:h-36 md:h-44 lg:h-48"
          />
          <motion.div
            aria-hidden="true"
            initial={{ backgroundPosition: '-60% -60%' }}
            animate={{ backgroundPosition: ['-60% -60%', '160% 160%', '160% 160%'] }}
            transition={{ duration: 6, times: [0, 0.08, 1], repeat: Infinity, ease: 'easeInOut', delay: 1.6 }}
            className="pointer-events-none absolute inset-0"
            style={{
              backgroundImage:
                'linear-gradient(115deg, transparent 42%, rgba(255,255,255,0.9) 50%, transparent 58%)',
              backgroundSize: '300% 300%',
              WebkitMaskImage: `url(${logoFull})`,
              maskImage: `url(${logoFull})`,
              WebkitMaskSize: 'contain',
              maskSize: 'contain',
              WebkitMaskRepeat: 'no-repeat',
              maskRepeat: 'no-repeat',
              WebkitMaskPosition: 'center',
              maskPosition: 'center',
            }}
          />
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 28 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, ease, delay: 0.25 }}
          className="mt-7 max-w-4xl text-balance font-display text-4xl font-medium leading-[1.08] text-cream sm:text-5xl md:text-6xl lg:text-7xl"
        >
          Textilreinigung Ettlingen – für Textilien, die etwas bedeuten.
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, ease, delay: 0.45 }}
          className="mt-7 max-w-xl text-balance text-base leading-relaxed text-cream md:text-lg"
        >
          Ihre Annahmestelle für Textilreinigung in Ettlingen: Von Anzügen über Brautkleider bis zur Firmenwäsche beraten wir Sie und nehmen Ihre Textilien entgegen. Die Reinigung erfolgt im Fachbetrieb.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, ease, delay: 0.65 }}
          className="mt-10"
        >
          <CTAGroup />
          <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-cream">
            <span>Durlacher Straße 23, 76275 Ettlingen</span>
            <Link to="/preise" className="font-medium text-gold-light underline underline-offset-4">Preise ansehen</Link>
            <Link to="/kontakt" className="font-medium text-gold-light underline underline-offset-4">Öffnungszeiten & Anfahrt</Link>
          </div>
        </motion.div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: -30 }}
        animate={{ opacity: 1, y: [0, -60, 0] }}
        transition={{ duration: 1, delay: 1, opacity: { duration: 1 }, y: { duration: 3.5, repeat: Infinity, ease: 'easeInOut' } }}
        className="pointer-events-none absolute right-8 top-40 hidden rounded-2xl border border-cream/15 bg-cream/5 px-5 py-4 backdrop-blur-md md:block"
      >
        <p className="text-2xl font-display font-medium text-cream">Vor Ort</p>
        <p className="text-xs uppercase tracking-wider2 text-cream/80">Persönliche Beratung</p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1, delay: 1.4 }}
        className="absolute bottom-10 left-1/2 z-10 -translate-x-1/2 md:bottom-14"
      >
        <motion.a
          href="#vertrauen"
          onClick={(e) => {
            e.preventDefault()
            window.__lenis?.scrollTo('#vertrauen', { offset: -84 })
          }}
          animate={{ y: [0, 8, 0] }}
          transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
          className="flex flex-col items-center gap-2 rounded-lg bg-ink/90 px-3 py-2 text-cream"
          aria-label="Weiter scrollen"
        >
          <span className="text-[0.65rem] uppercase tracking-wider2">Entdecken</span>
          <ChevronDown className="h-4 w-4" />
        </motion.a>
      </motion.div>
    </section>
  )
}
