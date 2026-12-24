import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import NoiseOverlay from '../ui/NoiseOverlay'

const ease = [0.16, 1, 0.3, 1]

export default function PageHero({ eyebrow, title, subtitle, image, imagePosition = 'center', links = [] }) {
  return (
    <section className="relative min-h-[420px] overflow-hidden bg-ink pb-20 pt-36 text-cream md:min-h-[480px] md:pb-24 md:pt-44">
      {image && (
        <img
          src={image}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 h-full w-full object-cover"
          style={{ objectPosition: imagePosition }}
        />
      )}
      <NoiseOverlay opacity={0.05} />
      {/* A base scrim combined with the existing gradient keeps text readable
          even if the hero photograph is white behind the text. */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-ink/65" />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-ink via-ink/75 to-ink/40" />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-ink/50 via-transparent to-ink" />

      <div className="container-premium relative z-10">
        <motion.span
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease }}
          className="eyebrow text-gold-light"
        >
          <span className="h-px w-8 bg-gold-light" />
          {eyebrow}
        </motion.span>
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease, delay: 0.1 }}
          className="mt-6 max-w-2xl text-balance font-display text-[clamp(1.75rem,8vw,2.25rem)] font-medium leading-[1.1] hyphens-auto [overflow-wrap:anywhere] sm:text-4xl md:text-5xl lg:text-6xl"
        >
          {title}
        </motion.h1>
        {subtitle && (
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease, delay: 0.22 }}
            className="mt-6 max-w-xl text-balance text-base leading-relaxed text-cream md:text-lg"
          >
            {subtitle}
          </motion.p>
        )}
        {links.length > 0 && (
          <nav aria-label="Passende Informationen" className="mt-6 max-w-2xl">
            <ul className="flex flex-wrap gap-x-6 gap-y-3">
              {links.map(({ label, to }) => (
                <li key={to}>
                  <Link to={to} className="inline-block py-1 text-sm font-medium text-gold-light underline underline-offset-4 hover:text-cream focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        )}
      </div>
    </section>
  )
}
