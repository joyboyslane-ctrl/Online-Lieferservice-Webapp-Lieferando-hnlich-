// Profile: Benutzerprofil mit Bestellhistorie und Adresse
import React, { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { orderService } from '../services/orderService'
import { formatPrice } from '../utils/formatPrice'

const STATUS_LABELS = { pending: 'Ausstehend', confirmed: 'Bestätigt', preparing: 'In Zubereitung', ontheway: 'Unterwegs', delivered: 'Geliefert', cancelled: 'Storniert' }
const STATUS_COLORS = { pending: 'badge-warning', confirmed: 'badge-brand', preparing: 'badge-brand', ontheway: 'badge-brand', delivered: 'badge-success', cancelled: 'bg-red-900/30 text-red-400 border border-red-500/30' }

export default function Profile() {
  const { user, logout } = useAuth()
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [tab, setTab] = useState('orders')

  useEffect(() => {
    orderService.getMine()
      .then(d => setOrders(d?.orders || []))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  return (
    <div className="page-container py-10">
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <div className="w-14 h-14 rounded-2xl flex items-center justify-center text-2xl font-bold text-brand font-display"
            style={{ background: 'rgba(255,87,34,0.15)', border: '1px solid rgba(255,87,34,0.25)' }}>
            {user?.name?.charAt(0).toUpperCase()}
          </div>
          <div>
            <h1 className="font-display text-2xl font-bold text-warm">{user?.name}</h1>
            <p className="text-sm text-warm/40">{user?.email}</p>
          </div>
          <button onClick={logout} className="ml-auto text-sm text-red-400 hover:bg-red-900/20 px-3 py-1.5 rounded-lg transition-colors">Abmelden</button>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 border-b border-white/[0.06] mb-6">
          {['orders', 'address'].map(t => (
            <button key={t} onClick={() => setTab(t)}
              className={`px-4 py-2.5 text-sm font-medium border-b-2 -mb-px transition-all ${tab === t ? 'border-brand text-brand' : 'border-transparent text-warm/40 hover:text-warm'}`}>
              {t === 'orders' ? '🍽️ Bestellungen' : '📍 Adresse'}
            </button>
          ))}
        </div>

        {tab === 'orders' && (
          <div className="space-y-3">
            {loading ? (
              [...Array(3)].map((_, i) => <div key={i} className="h-20 skeleton rounded-2xl" />)
            ) : orders.length === 0 ? (
              <div className="text-center py-16">
                <p className="text-4xl mb-3">🍽️</p>
                <p className="font-display text-xl text-warm/30">Noch keine Bestellungen</p>
                <Link to="/restaurants" className="btn-primary inline-block mt-5">Jetzt bestellen</Link>
              </div>
            ) : (
              orders.map(order => (
                <Link key={order._id} to={`/order/${order._id}`} className="card block p-4 hover:border-white/15 transition-all">
                  <div className="flex items-center justify-between gap-4 flex-wrap">
                    <div>
                      <p className="text-xs text-warm/40 mb-0.5">#{order._id.slice(-8).toUpperCase()} · {order.restaurant?.name}</p>
                      <p className="text-sm font-medium text-warm">{order.items?.map(i => i.name).join(', ')}</p>
                      <p className="text-xs text-warm/30 mt-0.5">{new Date(order.createdAt).toLocaleDateString('de-DE', { day: '2-digit', month: 'long', year: 'numeric' })}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className={`badge ${STATUS_COLORS[order.status]}`}>{STATUS_LABELS[order.status]}</span>
                      <span className="font-display font-bold text-brand">{formatPrice(order.total)}</span>
                    </div>
                  </div>
                </Link>
              ))
            )}
          </div>
        )}

        {tab === 'address' && (
          <div className="max-w-md">
            <div className="card rounded-2xl p-5">
              <p className="text-sm text-warm/50 mb-1">Standardadresse</p>
              {user?.address?.street ? (
                <div className="text-sm text-warm">
                  <p>{user.address.street}</p>
                  <p>{user.address.zip} {user.address.city}</p>
                </div>
              ) : (
                <p className="text-sm text-warm/30">Noch keine Adresse gespeichert</p>
              )}
            </div>
          </div>
        )}
      </motion.div>
    </div>
  )
}
