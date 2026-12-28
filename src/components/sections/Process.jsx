import { useRef } from 'react'
import { useScrollProgress } from '../../lib/useScrollProgress'
import { processSteps } from '../../data/process'

const thread = 'M-60 34 H32 C134 34 134 118 236 118 S337 34 439 34 S540 118 641 118 S743 34 844 34 S945 118 1046 118 S1170 70 1280 70'

// Ein goldener Faden läuft durch die sechs Schritte und zieht sich mit dem Scrollen durch.
export default function Process() {
  const track = useRef(null)
  const gold = useRef(null)
  const line = useRef(null)
  useScrollProgress(track, (rect, height) => (height * 0.82 - rect.top) / (rect.height + height * 0.12), (value) => {
    if (gold.current) gold.current.style.clipPath = `inset(-10px ${((1 - value) * 106 - 6).toFixed(2)}% -10px -6%)`
    if (line.current) line.current.style.transform = `scaleY(${value})`
  })

  return (
    <section id="ablauf" className="section overflow-x-clip bg-ink-800">
      <div className="wrap">
        <p className="label">Ablauf</p>
        <h2 className="h-section mt-3 max-w-[18em]">Sechs Schritte von der Abgabe bis zur Abholung.</h2>

        <div ref={track} className="relative mt-12 lg:mt-16">
          <svg aria-hidden="true" viewBox="0 0 1200 152" preserveAspectRatio="none" className="absolute inset-x-0 top-0 hidden h-[152px] w-full overflow-visible text-cream/20 lg:block" fill="none">
            <path d={thread} stroke="currentColor" strokeWidth="1" vectorEffect="non-scaling-stroke" />
          </svg>
          <svg ref={gold} aria-hidden="true" viewBox="0 0 1200 152" preserveAspectRatio="none" className="absolute inset-x-0 top-0 hidden h-[152px] w-full overflow-visible text-gold-light lg:block" fill="none">
            <path d={thread} stroke="currentColor" strokeWidth="2" vectorEffect="non-scaling-stroke" />
          </svg>
          <span aria-hidden="true" className="absolute bottom-3 left-[1.375rem] top-3 w-px bg-cream/20 lg:hidden" />
          <span ref={line} aria-hidden="true" className="absolute bottom-3 left-[1.3125rem] top-3 w-0.5 origin-top bg-gold-light lg:hidden" />

          <ol className="grid gap-y-9 lg:grid-cols-6 lg:gap-x-6">
            {processSteps.map((step, i) => (
              <li key={step.step} className="relative pl-16 lg:pl-0">
                <span className="absolute left-0 top-0 lg:static lg:flex lg:h-[152px]">
                  <span className={`num grid h-11 w-11 place-items-center rounded-full border border-gold bg-ink-800 font-display text-[0.9375rem] font-medium text-gold-light lg:relative lg:h-[68px] lg:w-[68px] lg:text-xl ${i % 2 ? 'lg:self-end' : ''}`}>{step.step}</span>
                </span>
                <h3 className="text-balance pt-2 font-display text-xl font-medium leading-snug lg:min-h-[4.75rem] lg:pt-5">{step.title}</h3>
                <p className="mt-2 leading-relaxed text-cream/85 lg:text-[0.9375rem]">{step.description}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  )
}
