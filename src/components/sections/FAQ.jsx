import AccordionItem from '../ui/Accordion'
import Reveal from '../ui/Reveal'
import { faqs as allFaqs } from '../../data/faq'

export default function FAQ({
  ids,
  eyebrow = 'Häufige Fragen',
  title = 'Antworten, bevor Sie fragen müssen.',
  className = '',
}) {
  const faqs = ids ? allFaqs.filter((f) => ids.includes(f.id)) : allFaqs

  return (
    <section className={`section ${className}`}>
      <div className="wrap grid-12 gap-y-8">
        <Reveal group className="col-span-12 lg:col-span-4">
          <p className="label">{eyebrow}</p>
          <h2 className="h-section mt-3">{title}</h2>
        </Reveal>
        <div className="col-span-12 border-t border-cream/15 lg:col-span-7 lg:col-start-6">
          {faqs.map((faq) => <AccordionItem key={faq.id} {...faq} />)}
        </div>
      </div>
    </section>
  )
}
