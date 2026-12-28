import { Link } from 'react-router-dom'

// Kontextlinks der Unterseiten
export default function PageLinks({ links, className = '' }) {
  return (
    <nav aria-label="Passende Informationen" className={className}>
      <ul className="flex flex-wrap gap-x-7 gap-y-1">
        {links.map(({ label, to }) => (
          <li key={to}><Link to={to} className="link inline-flex min-h-11 items-center text-[0.9375rem]">{label}</Link></li>
        ))}
      </ul>
    </nav>
  )
}
