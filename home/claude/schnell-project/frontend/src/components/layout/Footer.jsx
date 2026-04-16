// Footer: Links, App-Download-Hinweis, Social Media
import React from 'react'
import { Link } from 'react-router-dom'

// Öffnet das Cookie-Banner erneut (für Widerruf der Einwilligung – DSGVO Art. 7 Abs. 3)
const reopenCookieBanner = () => {
  localStorage.removeItem('schnell_cookie_consent')
  window.location.reload()
}

export default function Footer() {
  return (
    <footer className="mt-20 border-t border-white/[0.06]">
      <div className="page-container py-12">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-10">
          {/* Branding */}
          <div className="col-span-2 md:col-span-1">
            <Link to="/" className="font-display text-2xl font-bold">
              <span className="text-gradient-brand">SCHNELL</span><span className="text-warm/20">⚡</span>
            </Link>
            <p className="text-warm/40 text-sm mt-3 leading-relaxed max-w-[180px]">
              Dein Essen. Dein Restaurant. Blitzschnell geliefert.
            </p>
            <div className="flex gap-3 mt-5">
              {['🍕', '🍜', '🍔', '🌮'].map(e => (
                <span key={e} className="w-8 h-8 flex items-center justify-center rounded-lg bg-white/5 border border-white/10 text-sm">{e}</span>
              ))}
            </div>
          </div>

          {[
            { title: 'Entdecken', links: [{ l: 'Alle Restaurants', t: '/restaurants' }, { l: 'Neu bei SCHNELL', t: '/restaurants?filter=new' }, { l: 'Top bewertet', t: '/restaurants?sort=rating' }, { l: 'Angebote', t: '/restaurants?filter=deals' }] },
            { title: 'Konto', links: [{ l: 'Anmelden', t: '/login' }, { l: 'Registrieren', t: '/register' }, { l: 'Bestellungen', t: '/profile' }, { l: 'Profil', t: '/profile' }] },
            { title: 'Rechtliches', links: [{ l: 'Datenschutz', t: '/datenschutz' }, { l: 'Impressum', t: '/impressum' }, { l: 'AGB', t: '/agb' }], cookieSettings: true },
          ].map(col => (
            <div key={col.title}>
              <h4 className="text-xs font-semibold tracking-[0.12em] uppercase text-warm/30 mb-4">{col.title}</h4>
              <ul className="space-y-2.5">
                {col.links.map(({ l, t }) => (
                  <li key={l}><Link to={t} className="text-sm text-warm/50 hover:text-warm transition-colors">{l}</Link></li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="divider mb-5" />
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-xs text-warm/25">© {new Date().getFullYear()} SCHNELL Delivery GmbH · v1.1</p>
          <div className="flex gap-4">
            {['Datenschutz', 'Impressum', 'AGB'].map(l => (
            <Link key={l} to={`/${l.toLowerCase()}`} className="text-xs text-warm/25 hover:text-warm/50 transition-colors">{l}</Link>
          ))}
            <button onClick={reopenCookieBanner} className="text-xs text-warm/25 hover:text-brand transition-colors">
              🍪 Cookie-Einstellungen
            </button>
          {['XXX'].filter(()=>false).map(l => (
              <Link key={l} to={`/${l.toLowerCase()}`} className="text-xs text-warm/25 hover:text-warm/50 transition-colors">{l}</Link>
            ))}
          </div>
        </div>
      </div>
    </footer>
  )
}
