import { useEffect, useMemo, useState } from 'react'
import { Outlet, useLocation } from 'react-router'
import Header from '../Header/Header.jsx'
import Footer from '../Footer/Footer.jsx'
import OfflineError from '../OfflineError/OfflineError.jsx'
import useOnline from '../../hooks/useOnline.js'
import logos from '../../config/logos.js'
import './Layout.css'

// Pagine in cui l'header mostra la collaborazione con un partner.
// logoHeight: altezza del logo partner in px sul computer (20 se manca; sul cellulare 4/5).
// Il logo di Addetti ai lavori è su tre righe: alto come gli altri non si leggerebbe.
const HEADER_PARTNERS = {
  '/radici': { name: 'Radici', logo: logos.radici },
  '/addetti-ai-lavori': { name: 'Addetti ai lavori', logo: logos.addettiAiLavori, logoHeight: 32 },
}

export default function Layout() {
  const { pathname, state } = useLocation()
  const online = useOnline()
  const scrollTarget = state?.scrollTo
  // Una pagina può nascondere l'header (es. l'apertura della home): vedi useHideHeaderWhileVisible
  const [headerHidden, setHeaderHidden] = useState(false)
  const outletContext = useMemo(() => ({ setHeaderHidden }), [])

  // Ogni nuova pagina si apre dall'inizio, oppure sulla sezione indicata
  // (es. dalla galleria si torna direttamente al carosello dei lavori recenti)
  useEffect(() => {
    const target = scrollTarget && document.getElementById(scrollTarget)
    if (target) target.scrollIntoView({ behavior: 'instant' })
    else window.scrollTo({ top: 0, behavior: 'instant' })
  }, [pathname, scrollTarget])

  return (
    <div className="layout">
      <Header partner={HEADER_PARTNERS[pathname]} hidden={headerHidden} />
      <main className="layout__main" inert={!online}>
        <Outlet context={outletContext} />
      </main>
      <Footer />
      {!online && <OfflineError />}
    </div>
  )
}
