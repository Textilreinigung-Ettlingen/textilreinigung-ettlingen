import { useOpenStatus } from '../../lib/useOpenStatus'

export default function OpenStatus({ className = '', fallback = 'Öffnungszeiten und Anfahrt' }) {
  const status = useOpenStatus()
  return (
    <span className={`num inline-flex items-center gap-2 ${className}`}>
      <span aria-hidden="true" className={`h-2 w-2 shrink-0 rounded-full ${status?.open ? 'bg-ok' : 'border border-current opacity-70'}`} />
      {status ? status.text : fallback}
    </span>
  )
}
