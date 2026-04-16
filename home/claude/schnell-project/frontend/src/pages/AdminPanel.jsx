// AdminPanel: Restaurant- und Bestellverwaltung für Admins
import React, { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { formatPrice } from '../utils/formatPrice'
import api from '../services/api'
import toast from 'react-hot-toast'

const TABS = ['Dashboard', 'Bestellungen', 'Restaurants']
const STATUS_OPTS = ['pending','confirmed','preparing','ontheway','delivered','cancelled']
const STATUS_LABELS = { pending:'Ausstehend', confirmed:'Bestätigt', preparing:'In Zubereitung', ontheway:'Unterwegs', delivered:'Geliefert', cancelled:'Storniert' }

export default function AdminPanel() {
  const [tab, setTab] = useState('Dashboard')
  const [stats, setStats] = useState(null)
  const [orders, setOrders] = useState([])
  const [restaurants, setRestaurants] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setLoading(true)
    const load = async () => {
      try {
        if (tab === 'Dashboard') {
          const d = await api.get('/admin/dashboard')
          setStats(d.stats); setOrders(d.recentOrders || [])
        } else if (tab === 'Bestellungen') {
          const d = await api.get('/admin/orders')
          setOrders(d.orders || [])
        } else if (tab === 'Restaurants') {
          const d = await api.get('/restaurants')
          setRestaurants(d.restaurants || [])
        }
      } catch {}
      setLoading(false)
    }
    load()
  }, [tab])

  const updateOrderStatus = async (id, status) => {
    try {
      await api.put(`/admin/orders/${id}/status`, { status })
      setOrders(prev => prev.map(o => o._id === id ? { ...o, status } : o))
      toast.success(`Status: ${STATUS_LABELS[status]}`)
    } catch (err) { toast.error(err.message) }
  }

  return (
    <div className="page-container py-10">
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="font-display text-3xl font-bold text-warm mb-8">Admin-Panel</h1>

        <div className="flex gap-1 border-b border-white/[0.06] mb-8">
          {TABS.map(t => (
            <button key={t} onClick={() => setTab(t)}
              className={`px-4 py-2.5 text-sm font-medium border-b-2 -mb-px transition-all ${tab === t ? 'border-brand text-brand' : 'border-transparent text-warm/40 hover:text-warm'}`}>
              {t}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="flex justify-center py-16"><div className="w-8 h-8 border-2 border-brand/30 border-t-brand rounded-full animate-spin" /></div>
        ) : (
          <>
            {tab === 'Dashboard' && stats && (
              <div className="space-y-8">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {[
                    { label: 'Umsatz', value: formatPrice(stats.revenue || 0), icon: '💰' },
                    { label: 'Bestellungen', value: stats.totalOrders, icon: '🍽️' },
                    { label: 'User', value: stats.totalUsers, icon: '👤' },
                    { label: 'Restaurants', value: stats.totalRestaurants, icon: '🏪' },
                  ].map(s => (
                    <div key={s.label} className="card rounded-2xl p-5">
                      <span className="text-2xl">{s.icon}</span>
                      <p className="font-display text-2xl font-bold text-gradient-brand mt-2">{s.value}</p>
                      <p className="text-xs text-warm/40 mt-0.5">{s.label}</p>
                    </div>
                  ))}
                </div>
                <div>
                  <h2 className="font-display font-bold text-warm mb-3">Neueste Bestellungen</h2>
                  <div className="space-y-2">
                    {orders.slice(0, 5).map(o => (
                      <div key={o._id} className="card px-4 py-3 flex items-center justify-between gap-4 flex-wrap">
                        <div>
                          <p className="text-sm font-medium text-warm">#{o._id.slice(-8).toUpperCase()}</p>
                          <p className="text-xs text-warm/40">{o.user?.name} · {o.restaurant?.name}</p>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="text-xs text-warm/50">{STATUS_LABELS[o.status]}</span>
                          <span className="text-sm font-bold text-brand">{formatPrice(o.total)}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {tab === 'Bestellungen' && (
              <div className="space-y-3">
                {orders.map(o => (
                  <div key={o._id} className="card p-4">
                    <div className="flex items-start justify-between gap-4 flex-wrap">
                      <div>
                        <p className="text-sm font-medium text-warm">#{o._id.slice(-8).toUpperCase()} · {o.restaurant?.name}</p>
                        <p className="text-xs text-warm/40">{o.user?.name} · {o.deliveryAddress?.street}, {o.deliveryAddress?.city}</p>
                        <p className="text-xs text-warm/30 mt-1">{o.items?.map(i => `${i.emoji || ''} ${i.name}`).join(', ')}</p>
                      </div>
                      <div className="flex items-center gap-3">
                        <select value={o.status} onChange={e => updateOrderStatus(o._id, e.target.value)}
                          className="input-base py-1.5 text-xs w-36 cursor-pointer">
                          {STATUS_OPTS.map(s => <option key={s} value={s} className="bg-[#1A1108]">{STATUS_LABELS[s]}</option>)}
                        </select>
                        <span className="text-sm font-bold text-brand">{formatPrice(o.total)}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {tab === 'Restaurants' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {restaurants.map(r => (
                  <div key={r._id} className="card p-4 flex items-center gap-4">
                    <img src={r.image} alt={r.name} className="w-14 h-14 rounded-xl object-cover bg-[#1A1108] flex-shrink-0" onError={e => e.target.style.display='none'} />
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-warm text-sm truncate">{r.name}</p>
                      <p className="text-xs text-warm/40">{Array.isArray(r.cuisine) ? r.cuisine.join(', ') : r.cuisine}</p>
                      <p className="text-xs text-brand mt-0.5">⭐ {r.rating?.toFixed(1)} · ⏱ {r.deliveryTime} Min.</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </motion.div>
    </div>
  )
}
