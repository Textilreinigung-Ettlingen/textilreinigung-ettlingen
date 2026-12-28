import { usePill } from '../../lib/usePill'

// Umschalter mit wenigen Möglichkeiten: Pille gleitet, gibt beim Drücken nach (toggle squash)
export default function Segment({ options, value, onChange, label, className = '' }) {
  const [track, pill] = usePill(value)
  return (
    <div ref={track} role="group" aria-label={label} className={`seg ${className}`}>
      <span aria-hidden="true" className="seg__pill" style={pill || { opacity: 0 }} />
      {options.map((option) => (
        <button key={option.value} type="button" className="seg__item" aria-pressed={value === option.value} data-active={value === option.value} onClick={() => onChange(option.value)}>
          {option.label}
        </button>
      ))}
    </div>
  )
}
