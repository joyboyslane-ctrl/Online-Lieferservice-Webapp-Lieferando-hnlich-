// AddressSearch: Wiederverwendbare Adress-Suchkomponente mit OpenStreetMap Nominatim Autocomplete
import React, { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useAddressSearch } from '../../hooks/useAddressSearch'

const PinIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/>
    <circle cx="12" cy="10" r="3"/>
  </svg>
)

export default function AddressSearch({ placeholder, onSelect, defaultValue = '', compact = false }) {
  const [query, setQuery] = useState(defaultValue)
  const [open, setOpen] = useState(false)
  const [selected, setSelected] = useState(!!defaultValue)
  const { results, loading, search, clear } = useAddressSearch()
  const wrapRef = useRef(null)

  useEffect(() => {
    const fn = (e) => { if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false) }
    document.addEventListener('mousedown', fn)
    return () => document.removeEventListener('mousedown', fn)
  }, [])

  const handleChange = (e) => {
    setQuery(e.target.value)
    setSelected(false)
    search(e.target.value)
    setOpen(true)
  }

  const handleSelect = (result) => {
    const label = result.displayName.split(',').slice(0, 2).join(',').trim()
    setQuery(label)
    setSelected(true)
    setOpen(false)
    clear()
    onSelect?.(result)
  }

  return (
    <div ref={wrapRef} className="relative w-full">
      <div className={`flex items-center gap-2 transition-all ${
        compact
          ? 'px-3 py-1.5 rounded-lg border border-white/10 hover:border-brand/30 cursor-text'
          : 'input-base'
      }`}
        style={compact ? { background: 'rgba(255,255,255,0.05)' } : {}}>
        <span className={selected ? 'text-brand' : 'text-warm/40'}><PinIcon /></span>
        <input
          type="text"
          value={query}
          onChange={handleChange}
          onFocus={() => { if (query.length >= 3) { search(query); setOpen(true) } }}
          placeholder={placeholder || 'Adresse eingeben…'}
          className={`bg-transparent outline-none flex-1 text-warm placeholder-white/30 min-w-0 ${compact ? 'text-xs' : 'text-sm'}`}
        />
        {loading && <div className="w-3.5 h-3.5 border-2 border-brand/30 border-t-brand rounded-full animate-spin flex-shrink-0" />}
        {query && !loading && (
          <button onClick={() => { setQuery(''); setSelected(false); clear(); setOpen(false); onSelect?.(null) }}
            className="text-warm/30 hover:text-warm/60 transition-colors flex-shrink-0 p-0.5">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
            </svg>
          </button>
        )}
      </div>

      <AnimatePresence>
        {open && results.length > 0 && (
          <motion.ul
            initial={{ opacity: 0, y: -4, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.98 }}
            transition={{ duration: 0.12 }}
            className="absolute top-full left-0 right-0 mt-1.5 rounded-xl overflow-hidden z-[500] shadow-[0_8px_40px_rgba(0,0,0,0.7)]"
            style={{ background: '#1A1108', border: '1px solid rgba(255,248,245,0.12)' }}
          >
            {results.map((r, i) => (
              <li key={i}>
                <button
                  onClick={() => handleSelect(r)}
                  className="w-full text-left px-4 py-3 flex items-start gap-3 hover:bg-white/[0.06] transition-colors"
                  style={{ borderBottom: i < results.length - 1 ? '1px solid rgba(255,248,245,0.04)' : 'none' }}
                >
                  <span className="text-brand/50 mt-0.5 flex-shrink-0"><PinIcon /></span>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm text-warm font-medium leading-tight">
                      {r.shortName || r.displayName.split(',')[0]}
                    </p>
                    <p className="text-xs text-warm/40 mt-0.5 truncate">
                      {r.zip && `${r.zip} `}{r.city}
                      {r.displayName.split(',').slice(2, 4).join(',')}
                    </p>
                  </div>
                </button>
              </li>
            ))}
            <li className="px-4 py-2 flex items-center gap-1.5 border-t border-white/[0.04]">
              <svg width="10" height="10" viewBox="0 0 100 100" style={{ flex: 'none' }}>
                <path d="M50 10C27.9 10 10 27.9 10 50s17.9 40 40 40 40-17.9 40-40S72.1 10 50 10z" fill="#7EBC6F"/>
              </svg>
              <span className="text-[10px] text-warm/20">© OpenStreetMap</span>
            </li>
          </motion.ul>
        )}
        {open && !loading && query.length >= 3 && results.length === 0 && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
            className="absolute top-full left-0 right-0 mt-1.5 rounded-xl px-4 py-3 z-[500]"
            style={{ background: '#1A1108', border: '1px solid rgba(255,248,245,0.1)' }}>
            <p className="text-xs text-warm/40 text-center">Keine Adresse gefunden – bitte genauer eingeben</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
