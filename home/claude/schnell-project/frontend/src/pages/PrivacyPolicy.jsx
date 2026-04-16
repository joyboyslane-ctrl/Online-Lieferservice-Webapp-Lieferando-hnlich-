// PrivacyPolicy.jsx: Auto-generiert aus customerConfig – nur dort Daten ändern!
import React from 'react'
import { motion } from 'framer-motion'
import customerConfig from '../config/customerConfig'

const { legal, company, cookieCategories, dataProcessing, thirdParties } = customerConfig

const rgb = (hex) => {
  const r = parseInt(hex.slice(1,3),16), g = parseInt(hex.slice(3,5),16), b = parseInt(hex.slice(5,7),16)
  return `${r},${g},${b}`
}
const Box = ({ children }) => (
  <div className="rounded-xl p-4" style={{ background: 'rgba(255,248,245,0.03)', border: '1px solid rgba(255,248,245,0.07)' }}>{children}</div>
)
const Section = ({ title, children }) => (
  <div className="mb-10">
    <h2 className="font-display text-xl font-bold text-warm mb-4">{title}</h2>
    <div className="text-sm text-warm/60 leading-relaxed space-y-3">{children}</div>
  </div>
)

export default function PrivacyPolicy() {
  const openSettings = () => window.dispatchEvent(new Event('openCookieSettings'))
  const pc = company.primaryColor

  return (
    <div className="page-container py-14 max-w-3xl">
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
        <p className="text-xs tracking-[0.2em] uppercase mb-3" style={{ color: pc }}>Rechtliches</p>
        <h1 className="font-display text-4xl font-bold text-warm mb-2">Datenschutzerklärung</h1>
        <p className="text-warm/40 text-sm mb-4">Zuletzt aktualisiert: {legal.dpvDate} · Version {legal.dpv}</p>
        <button onClick={openSettings} className="text-xs px-3 py-1.5 rounded-lg mb-10 transition-all"
          style={{ background: `rgba(${rgb(pc)},0.12)`, color: pc, border: `1px solid rgba(${rgb(pc)},0.3)` }}>
          ⚙️ Cookie-Einstellungen ändern
        </button>

        <div className="divider-brand mb-10" />

        <Section title="1. Verantwortliche Stelle (Art. 13 DSGVO)">
          <Box>
            <p className="font-medium text-warm">{legal.companyFull}</p>
            <p>{legal.street}, {legal.zip} {legal.city}</p>
            <p className="mt-2">E-Mail: <a href={`mailto:${legal.privacyEmail}`} style={{ color: pc }}>{legal.privacyEmail}</a></p>
            <p>Telefon: {legal.phone}</p>
            {legal.vatId && <p className="mt-2 text-warm/40 text-xs">USt-IdNr.: {legal.vatId} · {legal.registerCourt} {legal.registerNumber}</p>}
          </Box>
        </Section>

        <Section title="2. Datenverarbeitung im Überblick">
          <div className="space-y-3">
            {dataProcessing.map((dp, i) => (
              <Box key={i}>
                <p className="font-medium text-warm/80 mb-1">{dp.purpose}</p>
                <p><span className="text-warm/40">Daten: </span>{dp.data}</p>
                <p><span className="text-warm/40">Rechtsgrundlage: </span>{dp.legalBasis}</p>
                <p><span className="text-warm/40">Speicherdauer: </span>{dp.retention}</p>
              </Box>
            ))}
          </div>
        </Section>

        <Section title="3. Cookies und Tracking">
          <p>
            Wir verwenden Cookies gemäß DSGVO Art. 6 Abs. 1 lit. a, ePrivacy-Richtlinie 2002/58/EG
            und BGH-Urteil vom 28.05.2020 (I ZR 7/16). Beim ersten Besuch wirst du um deine
            Einwilligung gebeten.
          </p>
          <div className="space-y-3 mt-3">
            {cookieCategories.map(cat => (
              <Box key={cat.id}>
                <div className="flex items-center justify-between mb-2">
                  <p className="font-medium text-warm/80">{cat.name}</p>
                  <span className={`text-[10px] px-2 py-0.5 rounded-full ${cat.required ? 'bg-green-900/30 text-green-400' : 'bg-white/10 text-warm/40'}`}>
                    {cat.required ? 'Technisch erforderlich' : 'Nur mit Einwilligung'}
                  </span>
                </div>
                <p className="text-xs text-warm/50 mb-2">{cat.description}</p>
                {cat.cookies?.length > 0 && (
                  <div className="space-y-1">
                    {cat.cookies.map((c, j) => (
                      <div key={j} className="flex gap-3 text-xs text-warm/40">
                        <span className="font-mono w-28 flex-shrink-0">{c.name}</span>
                        <span className="flex-1">{c.purpose}</span>
                        <span className="flex-shrink-0">{c.duration}</span>
                      </div>
                    ))}
                  </div>
                )}
              </Box>
            ))}
          </div>
          <p className="mt-3">
            Einstellungen jederzeit ändern:{' '}
            <button onClick={openSettings} className="underline underline-offset-2" style={{ color: pc }}>Cookie-Einstellungen</button>
          </p>
        </Section>

        <Section title="4. Drittanbieter & Datentransfers">
          <div className="space-y-3">
            {thirdParties.map((tp, i) => (
              <Box key={i}>
                <p className="font-medium text-warm/80">{tp.name}</p>
                <p className="text-xs text-warm/50 mt-0.5">{tp.purpose}</p>
                <p className="text-xs text-warm/35">{tp.country}</p>
                <a href={tp.privacyUrl} target="_blank" rel="noopener noreferrer"
                  className="text-xs underline underline-offset-2 mt-1 inline-block" style={{ color: pc }}>
                  Datenschutzerklärung →
                </a>
              </Box>
            ))}
          </div>
        </Section>

        <Section title="5. Deine Rechte (DSGVO Art. 15–22)">
          <div className="grid grid-cols-2 gap-2">
            {[
              ['Auskunft (Art. 15)', 'Welche Daten wir über dich haben'],
              ['Berichtigung (Art. 16)', 'Korrektur unrichtiger Daten'],
              ['Löschung (Art. 17)', '"Recht auf Vergessenwerden"'],
              ['Einschränkung (Art. 18)', 'Verarbeitungsbeschränkung'],
              ['Datenübertragbarkeit (Art. 20)', 'Export deiner Daten'],
              ['Widerspruch (Art. 21)', 'Gegen Direktwerbung & Profiling'],
              ['Widerruf (Art. 7 Abs. 3)', 'Einwilligung widerrufen'],
              ['Beschwerde (Art. 77)', 'Bei der Aufsichtsbehörde'],
            ].map(([right, desc]) => (
              <Box key={right}>
                <p className="text-xs font-semibold" style={{ color: pc }}>{right}</p>
                <p className="text-xs text-warm/50 mt-0.5">{desc}</p>
              </Box>
            ))}
          </div>
          <p className="mt-4">
            Datenschutzanfragen: <a href={`mailto:${legal.privacyEmail}`} className="underline underline-offset-2" style={{ color: pc }}>{legal.privacyEmail}</a>
          </p>
          <Box>
            <p className="text-xs font-medium text-warm/70">Zuständige Aufsichtsbehörde:</p>
            <p className="text-xs text-warm/50 mt-0.5">{legal.supervisoryAuthority}</p>
            <a href={legal.supervisoryAuthorityUrl} target="_blank" rel="noopener noreferrer"
              className="text-xs underline underline-offset-2 mt-1 inline-block" style={{ color: pc }}>
              {legal.supervisoryAuthorityUrl}
            </a>
          </Box>
        </Section>

        <Section title="6. Datensicherheit">
          <p>
            HTTPS/TLS-Verschlüsselung, bcrypt-Passwort-Hashing (Faktor 12), kurzlebige JWT-Tokens,
            Zahlungsabwicklung via Stripe (PCI DSS Level 1). Keine Klartextspeicherung sensibler Daten.
          </p>
        </Section>

        <Section title="7. Änderungen">
          <p>
            Bei wesentlichen Änderungen informieren wir per E-Mail.
            Aktuelle Version: {legal.dpv} · Stand: {legal.dpvDate}
          </p>
        </Section>

        <Box>
          <p className="text-sm text-center text-warm/50">
            Fragen? <a href={`mailto:${legal.privacyEmail}`} className="underline underline-offset-2 font-medium" style={{ color: pc }}>{legal.privacyEmail}</a>
          </p>
        </Box>
      </motion.div>
    </div>
  )
}
