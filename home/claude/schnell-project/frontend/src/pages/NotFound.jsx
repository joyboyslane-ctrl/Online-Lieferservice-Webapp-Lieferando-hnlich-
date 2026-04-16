// NotFound: 404-Seite
import React from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'

export default function NotFound() {
  return (
    <div className="min-h-[70vh] flex items-center justify-center text-center px-6">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <p className="text-8xl mb-6">🍽️</p>
        <h1 className="font-display text-5xl font-bold text-gradient-brand mb-2">404</h1>
        <p className="font-display text-2xl text-warm mb-2">Seite nicht gefunden</p>
        <p className="text-warm/40 text-sm mb-8">Diese Seite existiert nicht oder wurde verschoben.</p>
        <Link to="/" className="btn-primary px-8 py-3.5">Zurück zur Startseite</Link>
      </motion.div>
    </div>
  )
}
