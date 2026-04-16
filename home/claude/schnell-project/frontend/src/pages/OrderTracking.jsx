// OrderTracking: Live-Bestellverfolgung mit Statusanzeige und Zeitschätzung
import React, { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { orderService } from '../services/orderService'
import { formatPrice } from '../utils/formatPrice'

const STEPS = [
  { key: 'pending',    label: 'Bestellung eingegangen', emoji: '📋', desc: 'Deine Bestellung wird bearbeitet' },
  { key: 'confirmed', label: 'Bestätigt',               emoji: '✅', desc: 'Das Restaurant hat bestätigt' },
  { key: 'preparing', label: 'In Zubereitung',          emoji: '👨‍🍳', desc: 'Dein Essen wird zubereitet' },
  { key: 'ontheway',  label: 'Unterwegs',               emoji: '🛵', desc: 'Dein Fahrer ist auf dem Weg' },
  { key: 'delivered', label: 'Geliefert',               emoji: '🎉', desc: 'Guten Appetit!' },
]

export default function OrderTracking() {
  const { id } = useParams()
  const [order, setOrder] = useState(null)
  const [loading, setLoading] = useState(true)
  const [eta, setEta] = useState(30)

  useEffect(() => {
    const load = () => {
      orderService.getById(id)
        .then(d => setOrder(d?.order || SAMPLE_ORDER))
        .catch(() => setOrder(SAMPLE_ORDER))
        .finally(() => setLoading(false))
    }
    load()
    // Alle 30 Sekunden Status aktualisieren
    const interval = setInterval(load, 30000)
    return () => clearInterval(interval)
  }, [id])

  // Countdown-Timer
  useEffect(() => {
    if (order?.status === 'delivered') return
    const t = setInterval(() => setEta(e => Math.max(0, e - 1)), 60000)
    return () => clearInterval(t)
  }, [order])

  if (loading) return (
    <div className="page-container py-16 text-center">
      <div className="w-10 h-10 border-2 border-brand/30 border-t-brand rounded-full animate-spin mx-auto" />
    </div>
  )

  const currentStepIdx = STEPS.findIndex(s => s.key === (order?.status || 'pending'))
  const isDelivered = order?.status === 'delivered'

  return (
    <div className="page-container py-10 max-w-2xl">
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
        {/* Header */}
        <div className="text-center mb-10">
          <motion.div
            animate={isDelivered ? {} : { scale: [1, 1.05, 1] }}
            transition={{ repeat: Infinity, duration: 2 }}
            className="text-6xl mb-4 inline-block">
            {isDelivered ? '🎉' : '🛵'}
          </motion.div>
          <h1 className="font-display text-3xl font-bold text-warm mb-1">
            {isDelivered ? 'Geliefert! Guten Appetit!' : 'Bestellung unterwegs'}
          </h1>
          <p className="text-warm/40 text-sm">#{id?.slice(-8).toUpperCase()}</p>
          {!isDelivered && (
            <div className="inline-flex items-center gap-2 mt-4 px-4 py-2 rounded-full text-sm font-medium"
              style={{ background: 'rgba(255,87,34,0.12)', border: '1px solid rgba(255,87,34,0.25)', color: '#FF8A65' }}>
              ⏱ Geschätzte Lieferzeit: {eta} Minuten
            </div>
          )}
        </div>

        {/* Tracking Steps */}
        <div className="card rounded-2xl p-6 mb-6">
          <div className="space-y-1">
            {STEPS.map((step, i) => {
              const isDone = i < currentStepIdx
              const isActive = i === currentStepIdx
              const isPending = i > currentStepIdx
              return (
                <div key={step.key} className="flex items-start gap-4">
                  <div className="flex flex-col items-center">
                    <div className={`w-10 h-10 rounded-full border-2 flex items-center justify-center text-lg transition-all ${
                      isDone ? 'border-green-500/50 bg-green-900/20' :
                      isActive ? 'border-brand bg-brand/15 animate-pulse-brand' :
                      'border-white/10 bg-white/5'
                    }`}>
                      {isDone ? '✓' : step.emoji}
                    </div>
                    {i < STEPS.length - 1 && (
                      <div className={`w-0.5 h-8 mt-1 transition-all ${isDone ? 'bg-green-500/40' : 'bg-white/[0.06]'}`} />
                    )}
                  </div>
                  <div className="pt-2">
                    <p className={`text-sm font-medium transition-all ${isDone ? 'text-green-400' : isActive ? 'text-warm' : 'text-warm/30'}`}>
                      {step.label}
                    </p>
                    {isActive && <p className="text-xs text-warm/40 mt-0.5">{step.desc}</p>}
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* Bestelldetails */}
        {order?.items && (
          <div className="card rounded-2xl p-5 mb-6">
            <h3 className="font-display font-bold text-warm mb-3 text-sm">Deine Bestellung</h3>
            <div className="space-y-2">
              {order.items.map((item, i) => (
                <div key={i} className="flex justify-between text-sm">
                  <span className="text-warm/50">{item.emoji} {item.name} ×{item.quantity}</span>
                  <span className="text-warm">{formatPrice(item.price * item.quantity)}</span>
                </div>
              ))}
              <div className="divider my-2" />
              <div className="flex justify-between font-semibold text-sm">
                <span className="text-warm">Gesamt</span>
                <span className="text-brand">{formatPrice(order.total)}</span>
              </div>
            </div>
          </div>
        )}

        {/* Lieferadresse */}
        {order?.deliveryAddress && (
          <div className="card rounded-2xl p-5 mb-6">
            <h3 className="font-display font-bold text-warm mb-2 text-sm">📍 Lieferadresse</h3>
            <p className="text-sm text-warm/50">{order.deliveryAddress.name}</p>
            <p className="text-sm text-warm/50">{order.deliveryAddress.street}, {order.deliveryAddress.zip} {order.deliveryAddress.city}</p>
          </div>
        )}

        <div className="flex gap-3">
          <Link to="/restaurants" className="btn-secondary flex-1 text-center text-sm py-3">Weiter bestellen</Link>
          <Link to="/profile" className="btn-ghost flex-1 text-center text-sm py-3">Alle Bestellungen</Link>
        </div>
      </motion.div>
    </div>
  )
}

const SAMPLE_ORDER = {
  _id: 'sample123', status: 'preparing', total: 22.80,
  items: [
    { name: 'Margherita', emoji: '🍕', price: 9.90, quantity: 1 },
    { name: 'Spaghetti Carbonara', emoji: '🍝', price: 13.50, quantity: 1 },
  ],
  deliveryAddress: { name: 'Max Mustermann', street: 'Musterstraße 42', zip: '10115', city: 'Berlin' }
}
