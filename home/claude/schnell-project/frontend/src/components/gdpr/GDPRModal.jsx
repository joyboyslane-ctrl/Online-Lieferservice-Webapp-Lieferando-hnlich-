// GDPRModal: DSGVO-konformes Cookie-Einwilligungs-Banner mit Kategorien, Details und Einzel-Toggles
// Erscheint beim ersten Besuch – konform mit DSGVO, ePrivacy-Richtlinie und deutschem Recht
import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import api from '../../services/api'

// Cookie-Kategorien mit Beschreibungen
const COOKIE_CATEGORIES = [
  {
    key: 'necessary',
    label: 'Technisch notwendig',
    emoji: '🔒',
    required: true,   // Kann nicht abgelehnt werden
    description: 'Diese Cookies sind für den Betrieb der Website zwingend erforderlich. Sie ermöglichen grundlegende Funktionen wie die Navigation, den Warenkorb, das Login und die Zahlungsabwicklung. Die Website kann ohne diese Cookies nicht ordnungsgemäß funktionieren.',
    examples: ['Session-ID', 'Warenkorb-Daten', 'Login-Token (JWT)', 'CSRF-Schutz', 'Cookie-Einwilligung'],
    duration: 'Session / bis zu 7 Tage',
    legalBasis: 'Art. 6 Abs. 1 lit. b DSGVO (Vertragserfüllung)',
  },
  {
    key: 'functional',
    label: 'Funktional',
    emoji: '⚙️',
    required: false,
    description: 'Diese Cookies speichern Ihre Präferenzen und ermöglichen erweiterte Funktionen. Sie sind nicht zwingend erforderlich, verbessern aber Ihre Nutzererfahrung erheblich.',
    examples: ['Spracheinstellungen', 'Standort-Präferenz', 'Zuletzt angesehene Restaurants', 'Lieblingsgerichte'],
    duration: 'Bis zu 1 Jahr',
    legalBasis: 'Art. 6 Abs. 1 lit. a DSGVO (Einwilligung)',
  },
  {
    key: 'analytics',
    label: 'Analyse & Performance',
    emoji: '📊',
    required: false,
    description: 'Diese Cookies helfen uns zu verstehen, wie Besucher mit der Website interagieren. Alle Daten werden anonymisiert erfasst und können nicht zur Identifikation einzelner Personen verwendet werden.',
    examples: ['Seitenaufrufe', 'Verweildauer', 'Herkunft der Besucher', 'Beliebteste Restaurants', 'Conversion-Rate'],
    duration: 'Bis zu 2 Jahre',
    legalBasis: 'Art. 6 Abs. 1 lit. a DSGVO (Einwilligung)',
  },
  {
    key: 'marketing',
    label: 'Marketing & Personalisierung',
    emoji: '🎯',
    required: false,
    description: 'Diese Cookies werden verwendet, um Ihnen relevante Angebote und Empfehlungen zu zeigen. Sie ermöglichen die Personalisierung von Inhalten und können mit Drittanbietern geteilt werden.',
    examples: ['Personalisierte Angebote', 'Restaurant-Empfehlungen', 'Remarketing', 'Social-Media-Integration'],
    duration: 'Bis zu 2 Jahre',
    legalBasis: 'Art. 6 Abs. 1 lit. a DSGVO (Einwilligung)',
  },
]

// Cookie-Einstellungen im localStorage speichern
const STORAGE_KEY = 'schnell_cookie_consent'
const CONSENT_VERSION = '4.0'

const getStoredConsent = () => {
  try {
    // Alte Keys aus früheren Versionen löschen
    localStorage.removeItem('schnell_gdpr')
    localStorage.removeItem('schnell_cookie_consent')
    localStorage.removeItem('cookie_consent')
    const stored = localStorage.getItem(STORAGE_KEY)
    if (!stored) return null
    const parsed = JSON.parse(stored)
    // Bei neuer Version: Banner erneut anzeigen
    if (parsed.version !== CONSENT_VERSION) {
      localStorage.removeItem(STORAGE_KEY)
      return null
    }
    return parsed
  } catch { return null }
}

const saveConsent = (settings) => {
  const consent = {
    version: CONSENT_VERSION,
    date: new Date().toISOString(),
    settings,
  }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(consent))
  return consent
}

export default function GDPRModal() {
  const [show, setShow] = useState(false)
  const [view, setView] = useState('banner')      // 'banner' | 'details' | 'settings'
  const [expandedCategory, setExpandedCategory] = useState(null)
  const [consents, setConsents] = useState({
    necessary: true,    // Immer true
    functional: false,
    analytics: false,
    marketing: false,
  })

  // Beim Laden: prüfen ob Einwilligung bereits vorhanden
  useEffect(() => {
    const stored = getStoredConsent()
    if (!stored) {
      // Kurze Verzögerung für bessere UX (Seite soll zuerst laden)
      setTimeout(() => setShow(true), 800)
    }
  }, [])

  // Alle Cookies akzeptieren
  const acceptAll = async () => {
    const allConsents = { necessary: true, functional: true, analytics: true, marketing: true }
    saveConsent(allConsents)
    await syncWithServer(allConsents)
    setShow(false)
  }

  // Nur notwendige Cookies akzeptieren
  const acceptNecessaryOnly = async () => {
    const minConsents = { necessary: true, functional: false, analytics: false, marketing: false }
    saveConsent(minConsents)
    await syncWithServer(minConsents)
    setShow(false)
  }

  // Individuelle Auswahl speichern
  const saveSelection = async () => {
    const finalConsents = { ...consents, necessary: true }
    saveConsent(finalConsents)
    await syncWithServer(finalConsents)
    setShow(false)
  }

  // Einwilligung an Server senden (falls eingeloggt)
  const syncWithServer = async (settings) => {
    try {
      const token = localStorage.getItem('accessToken')
      if (token) {
        await api.post('/auth/gdpr-consent', { cookieSettings: settings })
      }
    } catch { /* ignorieren – lokale Speicherung reicht */ }
  }

  // Toggle für einzelne Kategorie
  const toggleCategory = (key) => {
    if (key === 'necessary') return  // Kann nicht deaktiviert werden
    setConsents(prev => ({ ...prev, [key]: !prev[key] }))
  }

  return (
    <AnimatePresence>
      {show && (
        <>
          {/* Dunkler Overlay (nur bei Detailansicht) */}
          {view !== 'banner' && (
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/75 backdrop-blur-sm z-[100]"
              onClick={() => setView('banner')}
            />
          )}

          {/* ── BANNER-ANSICHT (Standard) ── */}
          {view === 'banner' && (
            <motion.div
              initial={{ opacity: 0, y: 100 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 100 }}
              transition={{ type: 'spring', stiffness: 280, damping: 30 }}
              className="fixed bottom-0 left-0 right-0 z-[101] p-4 md:p-5"
            >
              <div className="max-w-5xl mx-auto rounded-2xl p-5 md:p-6 shadow-[0_-8px_40px_rgba(0,0,0,0.6)]"
                style={{ background: '#1A1108', border: '1px solid rgba(255,248,245,0.1)' }}>

                <div className="flex flex-col md:flex-row md:items-start gap-5">
                  {/* Icon + Text */}
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-9 h-9 rounded-xl flex items-center justify-center text-xl flex-shrink-0"
                        style={{ background: 'rgba(255,87,34,0.15)' }}>
                        🍪
                      </div>
                      <div>
                        <h3 className="font-display font-bold text-warm text-base leading-tight">
                          Einwilligung zu Cookies & Datenverarbeitung
                        </h3>
                        <p className="text-[11px] text-warm/30 mt-0.5">Gemäß DSGVO · ePrivacy-Richtlinie · Stand: 2026</p>
                      </div>
                    </div>

                    <p className="text-sm text-warm/55 leading-relaxed mb-3">
                      Wir verwenden Cookies und ähnliche Technologien, um unsere Dienste bereitzustellen,
                      zu verbessern und Ihnen ein personalisiertes Erlebnis zu bieten. Einige Cookies sind
                      für den Betrieb der Website technisch erforderlich, andere setzen wir nur mit Ihrer
                      ausdrücklichen Einwilligung ein.
                    </p>

                    <p className="text-xs text-warm/35 leading-relaxed">
                      Sie können Ihre Einwilligung jederzeit widerrufen oder anpassen.
                      Weitere Informationen in unserer{' '}
                      <Link to="/datenschutz" onClick={() => setShow(false)}
                        className="text-brand hover:underline underline-offset-2">
                        Datenschutzerklärung
                      </Link>.
                      Diese Einstellungen gelten für: <span className="text-warm/50">schnell.de</span>
                    </p>

                    {/* Cookie-Kategorien Kurzübersicht */}
                    <div className="flex flex-wrap gap-2 mt-3">
                      {COOKIE_CATEGORIES.map(cat => (
                        <span key={cat.key}
                          className={`flex items-center gap-1 text-[11px] px-2 py-1 rounded-full border ${
                            cat.required
                              ? 'border-brand/30 text-brand bg-brand/10'
                              : 'border-white/10 text-warm/40 bg-white/[0.03]'
                          }`}>
                          {cat.emoji} {cat.label}
                          {cat.required && <span className="text-brand/60">·&nbsp;Erforderlich</span>}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Buttons */}
                  <div className="flex flex-col gap-2 min-w-[200px]">
                    <button onClick={acceptAll}
                      className="btn-primary py-3 text-sm font-semibold">
                      Alle akzeptieren
                    </button>
                    <button onClick={acceptNecessaryOnly}
                      className="btn-secondary py-3 text-sm">
                      Nur notwendige
                    </button>
                    <button onClick={() => setView('settings')}
                      className="text-xs text-warm/40 hover:text-warm transition-colors py-2 text-center underline underline-offset-2">
                      Einstellungen anpassen
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {/* ── EINSTELLUNGS-ANSICHT (Detailliert) ── */}
          {view === 'settings' && (
            <motion.div
              initial={{ opacity: 0, scale: 0.97, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97, y: 20 }}
              transition={{ type: 'spring', stiffness: 300, damping: 30 }}
              className="fixed inset-4 md:inset-auto md:top-1/2 md:left-1/2 md:-translate-x-1/2 md:-translate-y-1/2 md:w-[640px] md:max-h-[85vh] z-[102] flex flex-col"
            >
              <div className="rounded-2xl flex flex-col overflow-hidden shadow-[0_20px_60px_rgba(0,0,0,0.8)]"
                style={{ background: '#1A1108', border: '1px solid rgba(255,248,245,0.1)', maxHeight: '85vh' }}>

                {/* Header */}
                <div className="px-6 py-5 border-b flex-shrink-0"
                  style={{ borderColor: 'rgba(255,248,245,0.08)' }}>
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="font-display font-bold text-warm text-lg">Cookie-Einstellungen</h2>
                      <p className="text-xs text-warm/35 mt-0.5">Wähle welche Cookies du erlaubst</p>
                    </div>
                    <button onClick={() => setView('banner')}
                      className="w-8 h-8 rounded-lg flex items-center justify-center text-warm/40 hover:text-warm hover:bg-white/5 transition-all">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
                      </svg>
                    </button>
                  </div>
                </div>

                {/* Scrollbarer Inhalt */}
                <div className="overflow-y-auto flex-1 p-5 space-y-3">
                  {COOKIE_CATEGORIES.map(cat => (
                    <div key={cat.key}
                      className="rounded-xl border overflow-hidden transition-all"
                      style={{ borderColor: consents[cat.key] ? 'rgba(255,87,34,0.3)' : 'rgba(255,248,245,0.08)', background: consents[cat.key] ? 'rgba(255,87,34,0.05)' : 'rgba(255,255,255,0.02)' }}>

                      {/* Kategorie-Header mit Toggle */}
                      <div className="flex items-center gap-3 p-4">
                        <span className="text-xl flex-shrink-0">{cat.emoji}</span>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="font-medium text-warm text-sm">{cat.label}</span>
                            {cat.required && (
                              <span className="text-[10px] px-2 py-0.5 rounded-full bg-brand/20 text-brand border border-brand/30">
                                Erforderlich
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-warm/40 mt-0.5 line-clamp-1">
                            {cat.examples.slice(0, 3).join(', ')}…
                          </p>
                        </div>

                        {/* Toggle-Switch */}
                        <div className="flex items-center gap-2 flex-shrink-0">
                          <button
                            onClick={() => setExpandedCategory(expandedCategory === cat.key ? null : cat.key)}
                            className="text-[11px] text-warm/30 hover:text-warm transition-colors underline underline-offset-2">
                            Details
                          </button>
                          <button
                            onClick={() => toggleCategory(cat.key)}
                            disabled={cat.required}
                            className={`relative w-11 h-6 rounded-full transition-all duration-300 ${
                              cat.required ? 'cursor-not-allowed opacity-80' : 'cursor-pointer'
                            } ${consents[cat.key] ? 'bg-brand' : 'bg-white/15'}`}
                            aria-label={`${cat.label} ${consents[cat.key] ? 'deaktivieren' : 'aktivieren'}`}
                          >
                            <span className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow-sm transition-transform duration-300 ${
                              consents[cat.key] ? 'translate-x-5' : 'translate-x-0'
                            }`} />
                          </button>
                        </div>
                      </div>

                      {/* Ausgeklappte Details */}
                      <AnimatePresence>
                        {expandedCategory === cat.key && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.2 }}
                            className="overflow-hidden"
                          >
                            <div className="px-4 pb-4 space-y-3 border-t"
                              style={{ borderColor: 'rgba(255,248,245,0.06)' }}>
                              <p className="text-xs text-warm/50 leading-relaxed pt-3">
                                {cat.description}
                              </p>

                              <div className="grid grid-cols-2 gap-2">
                                {/* Beispiele */}
                                <div className="rounded-lg p-3" style={{ background: 'rgba(255,255,255,0.03)' }}>
                                  <p className="text-[10px] text-warm/30 uppercase tracking-wide mb-2">Beispiele</p>
                                  <ul className="space-y-1">
                                    {cat.examples.map(e => (
                                      <li key={e} className="text-xs text-warm/50 flex items-center gap-1.5">
                                        <span className="w-1 h-1 rounded-full bg-warm/25 flex-shrink-0" />
                                        {e}
                                      </li>
                                    ))}
                                  </ul>
                                </div>
                                {/* Rechtliches */}
                                <div className="rounded-lg p-3" style={{ background: 'rgba(255,255,255,0.03)' }}>
                                  <p className="text-[10px] text-warm/30 uppercase tracking-wide mb-2">Rechtliches</p>
                                  <div className="space-y-2">
                                    <div>
                                      <p className="text-[10px] text-warm/25">Speicherdauer</p>
                                      <p className="text-xs text-warm/50">{cat.duration}</p>
                                    </div>
                                    <div>
                                      <p className="text-[10px] text-warm/25">Rechtsgrundlage</p>
                                      <p className="text-xs text-warm/50">{cat.legalBasis}</p>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  ))}

                  {/* Rechtliche Hinweise */}
                  <div className="rounded-xl p-4 text-xs text-warm/35 leading-relaxed space-y-2"
                    style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,248,245,0.05)' }}>
                    <p>
                      <strong className="text-warm/50">Widerruf:</strong> Sie können Ihre Einwilligung
                      jederzeit mit Wirkung für die Zukunft widerrufen. Klicken Sie dazu auf
                      „Cookie-Einstellungen" im Footer der Website.
                    </p>
                    <p>
                      <strong className="text-warm/50">Drittanbieter:</strong> Für Zahlungen nutzen
                      wir Stripe (USA) mit EU-Standardvertragsklauseln. Weitere Informationen in unserer{' '}
                      <Link to="/datenschutz" onClick={() => setShow(false)}
                        className="text-brand hover:underline">Datenschutzerklärung</Link>.
                    </p>
                    <p>
                      <strong className="text-warm/50">Verantwortlicher:</strong> SCHNELL Delivery GmbH,
                      Musterstraße 1, 10115 Berlin · datenschutz@schnell.de
                    </p>
                  </div>
                </div>

                {/* Footer mit Buttons */}
                <div className="px-5 py-4 border-t flex-shrink-0 space-y-2"
                  style={{ borderColor: 'rgba(255,248,245,0.08)', background: '#1A1108' }}>
                  <div className="flex gap-2">
                    <button onClick={acceptNecessaryOnly}
                      className="btn-secondary flex-1 py-2.5 text-sm">
                      Nur notwendige
                    </button>
                    <button onClick={saveSelection}
                      className="btn-secondary flex-1 py-2.5 text-sm border-brand/40 text-brand hover:bg-brand/10">
                      Auswahl speichern
                    </button>
                    <button onClick={acceptAll}
                      className="btn-primary flex-1 py-2.5 text-sm">
                      Alle akzeptieren
                    </button>
                  </div>
                  <p className="text-[10px] text-warm/20 text-center">
                    Konform mit DSGVO Art. 7 · ePrivacy-Richtlinie 2002/58/EG · Version {CONSENT_VERSION}
                  </p>
                </div>
              </div>
            </motion.div>
          )}
        </>
      )}
    </AnimatePresence>
  )
}

// ── Hilfsfunktion: Cookie-Einstellungen aus localStorage lesen ────────────
// Kann von anderen Komponenten verwendet werden um zu prüfen ob Cookies erlaubt sind
export const getCookieConsent = () => getStoredConsent()?.settings || null
export const hasConsent = (category) => getStoredConsent()?.settings?.[category] ?? false
