import { useEffect, useRef, useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { Clock, Menu, Phone, X } from 'lucide-react'
import Logo from '../ui/Logo'
import OpenStatus from '../ui/OpenStatus'
import ThemeSwitch from '../ui/ThemeSwitch'
import { HeartIcon } from '../ui/Heart'
import { openPanel, useMerkliste } from '../../lib/merkliste'
import { reducedMotion } from '../../lib/prefs'
import { navLinks } from '../../data/nav'
import { business, telHref, temporaryClosure, isTemporaryClosureActive } from '../../data/business'

const NOTICE_DISMISS_KEY = 'te-mittagspause-notice-dismissed'

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [menuMounted, setMenuMounted] = useState(false)
  const [noticeDismissed, setNoticeDismissed] = useState(true)
  const headerRef = useRef(null)
  const menuButtonRef = useRef(null)
  const sheetRef = useRef(null)

  // Einblenden erst nach dem Einhängen, Aushängen erst nach dem Ausblenden
  useEffect(() => {
    if (menuOpen) { setMenuMounted(true); return undefined }
    const timer = window.setTimeout(() => setMenuMounted(false), reducedMotion() ? 0 : 420)
    return () => window.clearTimeout(timer)
  }, [menuOpen])

  useEffect(() => {
    if (!menuMounted || !menuOpen) return undefined
    const sheet = sheetRef.current
    const button = menuButtonRef.current.getBoundingClientRect()
    const box = sheet.getBoundingClientRect()
    sheet.style.setProperty('--ox', `${button.left + button.width / 2 - box.left}px`)
    sheet.style.setProperty('--oy', `${button.top + button.height / 2 - box.top}px`)
    const frame = requestAnimationFrame(() => { sheet.dataset.open = 'true' })
    return () => { cancelAnimationFrame(frame); sheet.dataset.open = 'false' }
  }, [menuMounted, menuOpen])

  useEffect(() => {
    if (!menuOpen) return undefined
    const header = headerRef.current
    if (!header) return undefined
    const root = document.documentElement
    const previousOverflow = root.style.overflow
    root.style.overflow = 'hidden'
    const desktop = window.matchMedia('(min-width: 1024px)')

    // The full-screen menu obscures the page. Keep those siblings out of
    // both the accessibility tree and the keyboard tab order while open.
    const background = Array.from(header.parentElement?.children || [])
      .filter((element) => element !== header && element instanceof HTMLElement && 'inert' in element)
      .map((element) => [element, element.inert])
    background.forEach(([element]) => { element.inert = true })
    menuButtonRef.current?.focus({ preventScroll: true })

    const onMenuKeyDown = (event) => {
      if (event.key === 'Escape') {
        setMenuOpen(false)
        menuButtonRef.current?.focus({ preventScroll: true })
      } else if (event.key === 'Tab' && !event.defaultPrevented && !event.altKey && !event.ctrlKey && !event.metaKey) {
        const focusable = Array.from(header.querySelectorAll('a[href], button:not([disabled]), [tabindex]'))
          .filter((element) => element.tabIndex >= 0 && !element.closest('[inert]') &&
            element.getClientRects().length > 0 && getComputedStyle(element).visibility === 'visible')
        if (!focusable.length) return
        const first = focusable[0]
        const last = focusable[focusable.length - 1]
        const active = document.activeElement
        const leavingMenu = !focusable.includes(active) ||
          (event.shiftKey ? active === first : active === last)
        if (leavingMenu) {
          event.preventDefault()
          const target = event.shiftKey ? last : first
          target.focus()
        }
      }
    }
    window.addEventListener('keydown', onMenuKeyDown)
    const closeOnDesktop = (event) => {
      if (!event.matches) return
      setMenuOpen(false)
      // The breakpoint hides the former mobile focus target before the
      // media-query event may run. Move focus to the still-visible logo.
      header.querySelector('a[href="/"]')?.focus({ preventScroll: true })
    }
    desktop.addEventListener('change', closeOnDesktop)
    return () => {
      background.forEach(([element, previousInert]) => { element.inert = previousInert })
      root.style.overflow = previousOverflow
      desktop.removeEventListener('change', closeOnDesktop)
      window.removeEventListener('keydown', onMenuKeyDown)
    }
  }, [menuOpen])

  useEffect(() => {
    if (!isTemporaryClosureActive()) return
    try {
      setNoticeDismissed(sessionStorage.getItem(NOTICE_DISMISS_KEY) === '1')
    } catch {
      setNoticeDismissed(false)
    }
  }, [])

  function dismissNotice() {
    setNoticeDismissed(true)
    try {
      sessionStorage.setItem(NOTICE_DISMISS_KEY, '1')
    } catch {
      // sessionStorage kann in privaten Tabs blockiert sein — dann bleibt die Anzeige bis zum nächsten Laden sichtbar
    }
  }

  const showNotice = isTemporaryClosureActive() && !noticeDismissed

  return (
    <header ref={headerRef} className="modern-masthead on-stage fixed inset-x-0 top-0 z-50 border-b border-cream/10 bg-night">
      {showNotice && (
        <div className="relative bg-gold-gradient text-night">
          <div className="wrap flex flex-wrap items-center justify-center gap-x-3 gap-y-1 py-2 pr-14 text-center text-sm">
            <span className="inline-flex items-center gap-2 font-display font-semibold">
              <Clock className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />
              {temporaryClosure.bannerHeadline}
            </span>
            <span className="num font-medium">{temporaryClosure.rangeLabel}</span>
            <span className="num">Mo – Fr {temporaryClosure.weekdayHoursShort}</span>
          </div>
          <button type="button" onClick={dismissNotice} aria-label="Hinweis schließen" className="absolute right-2 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full">
            <X className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
          </button>
        </div>
      )}

      <div className="masthead-status hidden border-b border-cream/10 lg:block">
        <div className="wrap flex h-10 items-center justify-between gap-6 text-[0.8125rem] text-cream/85">
          <Link to="/kontakt" className="inline-flex min-h-9 items-center hover:text-gold-light"><OpenStatus /></Link>
          <div className="flex items-center gap-6">
            <MerklisteButton label />
            <a href={telHref} className="num inline-flex min-h-9 items-center gap-2 font-medium text-cream hover:text-gold-light">
              <Phone className="h-3.5 w-3.5" strokeWidth={2} aria-hidden="true" />
              {business.phoneDisplay}
            </a>
            <ThemeSwitch />
          </div>
        </div>
      </div>

      <div className="masthead-nav wrap flex h-[4.5rem] items-center justify-between gap-4">
        <Link to="/" onClick={() => setMenuOpen(false)} className="relative z-10 shrink-0" aria-label="Textilreinigung Ettlingen — Startseite">
          <Logo className="!h-11 lg:!h-12" />
        </Link>

        <nav aria-label="Hauptnavigation" className="group-fade hidden items-center gap-3 lg:flex xl:gap-5 2xl:gap-7">
          {navLinks.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) => `relative inline-flex min-h-11 items-center whitespace-nowrap text-[0.8125rem] font-medium xl:text-[0.9375rem] ${isActive ? 'text-gold-light after:absolute after:inset-x-0 after:bottom-1.5 after:h-0.5 after:rounded-full after:bg-gold-light' : 'text-cream'}`}
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        <Link to="/kontakt" className="masthead-contact btn btn-gold hidden !min-h-11 !px-4 !text-[0.8125rem] lg:inline-flex xl:!px-6 xl:!text-[0.9375rem]">
          Kontakt aufnehmen
        </Link>

        <div className="flex items-center gap-1.5 lg:hidden">
          {!menuOpen && <MerklisteButton />}
          <button
            type="button"
            aria-label={menuOpen ? 'Menü schließen' : 'Menü öffnen'}
            aria-expanded={menuOpen}
            aria-controls={menuMounted ? 'mobile-navigation' : undefined}
            ref={menuButtonRef}
            onClick={() => setMenuOpen((v) => !v)}
            className="icon-btn relative z-10 border border-cream/30"
          >
            {menuOpen ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
          </button>
        </div>
      </div>

      {menuMounted && (
        <div ref={sheetRef} id="mobile-navigation" className="menu-sheet absolute inset-x-0 top-full h-[calc(100dvh-4.5rem)] overflow-y-auto overscroll-contain bg-night lg:hidden">
          <div className="wrap flex min-h-full flex-col justify-between gap-6 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-3">
            <nav aria-label="Hauptnavigation" className="flex flex-col">
              {navLinks.map((link) => (
                <NavLink key={link.to} to={link.to} onClick={() => setMenuOpen(false)} className={({ isActive }) => `flex min-h-12 items-center border-b border-cream/10 font-display text-[1.375rem] font-medium sm:min-h-16 sm:text-3xl ${isActive ? 'text-gold-light' : 'text-cream'}`}>
                  {link.label}
                </NavLink>
              ))}
            </nav>
            <div className="flex flex-col gap-4">
              <div className="flex flex-wrap items-center justify-between gap-3 text-[0.9375rem]">
                <OpenStatus />
                <ThemeSwitch />
              </div>
              <a href={telHref} className="btn btn-gold num w-full"><Phone className="h-4 w-4" aria-hidden="true" /> {business.phoneDisplay}</a>
              <p className="text-center text-[0.9375rem] text-cream/80">{business.street}, {business.zip} {business.city}</p>
            </div>
          </div>
        </div>
      )}
    </header>
  )
}

function MerklisteButton({ label = false }) {
  const count = useMerkliste().length
  const name = count ? `Merkliste öffnen, ${count} ${count === 1 ? 'Eintrag' : 'Einträge'}` : 'Merkliste öffnen'
  return (
    <button type="button" onClick={openPanel} aria-label={name} aria-haspopup="dialog" className={label ? 'inline-flex min-h-9 items-center gap-2 font-medium text-cream hover:text-gold-light' : 'icon-btn relative'}>
      <span data-full={count > 0} className="merk-heart"><HeartIcon className={label ? 'h-4 w-4' : 'h-5 w-5'} /></span>
      {label && 'Merkliste'}
      {count > 0 && <span className={`num grid h-5 min-w-5 place-items-center rounded-full bg-brass px-1 text-xs font-semibold text-night ${label ? '' : 'absolute -right-0.5 top-0'}`}>{count}</span>}
    </button>
  )
}
