import { Plus } from 'lucide-react'

export default function AccordionItem({ question, answer, defaultOpen = false }) {
  return (
    <details open={defaultOpen || undefined} className="qa border-b border-cream/15">
      <summary className="flex w-full cursor-pointer list-none items-center justify-between gap-6 py-5 text-left md:py-6 [&::-webkit-details-marker]:hidden">
        <span className="font-display text-lg font-medium leading-snug md:text-[1.375rem]">{question}</span>
        <span className="qa__plus flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-cream/25 text-gold-light">
          <Plus className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
        </span>
      </summary>
      <p className="qa__body num-text max-w-[64ch] pb-7 pr-12 leading-relaxed text-cream/85">{answer}</p>
    </details>
  )
}
