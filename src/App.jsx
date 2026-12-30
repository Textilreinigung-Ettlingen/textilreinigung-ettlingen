import { useEffect, useState } from 'react'
import { Routes, Route } from 'react-router-dom'
import Header from './components/layout/Header'

import Footer from './components/layout/Footer'
import LocalGuidance from './components/sections/LocalGuidance'
import StickyMobileCTA from './components/layout/StickyMobileCTA'
import ScrollToTop from './components/layout/ScrollToTop'
import Panel from './components/merkliste/Panel'
import Toasts from './components/merkliste/Toasts'
import { usePanel } from './lib/merkliste'

import Home from './pages/Home'
import Leistungen from './pages/Leistungen'
import Preise from './pages/Preise'
import Brautkleid from './pages/Brautkleid'
import Hemdenservice from './pages/Hemdenservice'
import Firmenkunden from './pages/Firmenkunden'
import Kontakt from './pages/Kontakt'
import Teppichreinigung from './pages/Teppichreinigung'
import Versicherungsschaeden from './pages/Versicherungsschaeden'
import NotFound from './pages/NotFound'

export default function App() {
  return (
    <>
      <ScrollToTop />
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-night focus:px-5 focus:py-3 focus:text-sm focus:text-ivory"
      >
        Zum Inhalt springen
      </a>
      <Header />
      <main id="main" tabIndex={-1} className="pt-[var(--head)]">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/leistungen" element={<Leistungen />} />
          <Route path="/preise" element={<Preise />} />
          <Route path="/brautkleid" element={<Brautkleid />} />
          <Route path="/hemdenservice" element={<Hemdenservice />} />
          <Route path="/firmenkunden" element={<Firmenkunden />} />
          <Route path="/kontakt" element={<Kontakt />} />
          <Route path="/teppichreinigung" element={<Teppichreinigung />} />
          <Route path="/versicherungsschaeden" element={<Versicherungsschaeden />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
        <LocalGuidance />
      </main>
      <Footer />
      <StickyMobileCTA />
      <LocalTools />
    </>
  )
}

// Merkliste und Meldungen brauchen JavaScript und stehen deshalb nicht im vorgerenderten HTML
function LocalTools() {
  const [ready, setReady] = useState(false)
  const open = usePanel()
  useEffect(() => setReady(true), [])
  if (!ready) return null
  return (
    <>
      <Panel />
      {!open && <Toasts />}
    </>
  )
}
