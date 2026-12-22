import { Plus } from 'lucide-react'

export default function AccordionItem({ question, answer, defaultOpen = false }) {
  return (
    <details open={defaultOpen || undefined} className="group border-b border-cream/10">
      <summary className="flex w-full cursor-pointer list-none items-center justify-between gap-6 py-6 text-left [&::-webkit-details-marker]:hidden">
        <span className="font-display text-lg font-medium text-cream md:text-xl">{question}</span>
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-cream/20 transition-transform duration-300 group-open:rotate-45">
          <Plus className="h-4 w-4 text-cream" strokeWidth={2} />
        </span>
      </summary>
      <p className="pb-6 max-w-2xl text-cream/65 leading-relaxed">{answer}</p>
    </details>
  )
}
