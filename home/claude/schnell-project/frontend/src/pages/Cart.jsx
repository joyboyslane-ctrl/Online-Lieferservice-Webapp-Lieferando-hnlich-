// Cart: Warenkorb-Seite
import React from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useCart } from '../hooks/useCart'
import { formatPrice } from '../utils/formatPrice'

export default function Cart() {
  const { items, restaurant, totalPrice, deliveryFee, minOrder, canOrder, updateQuantity, removeItem, clearCart } = useCart()
  const remaining = Math.max(0, minOrder - totalPrice)

  if (items.length === 0) return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4 text-center px-6">
      <span className="text-6xl">🛒</span>
      <p className="font-display text-2xl text-warm/30">Dein Warenkorb ist leer</p>
      <Link to="/restaurants" className="btn-primary">Restaurants entdecken</Link>
    </div>
  )

  return (
    <div className="page-container py-10">
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="font-display text-3xl font-bold text-warm">Warenkorb</h1>
            {restaurant && <p className="text-sm text-warm/40 mt-1">{restaurant.name}</p>}
          </div>
          <button onClick={clearCart} className="text-sm text-warm/30 hover:text-red-400 transition-colors">Leeren</button>
        </div>

        <div className="grid lg:grid-cols-[1fr_360px] gap-8">
          {/* Artikel */}
          <div className="space-y-3">
            {items.map(item => (
              <div key={item._id} className="card flex items-center gap-4 p-4">
                <div className="w-14 h-14 rounded-xl flex items-center justify-center text-3xl flex-shrink-0"
                  style={{ background: 'rgba(255,87,34,0.08)' }}>{item.emoji || '🍽️'}</div>
                <div className="flex-1">
                  <p className="font-medium text-warm text-sm">{item.name}</p>
                  <p className="text-xs text-warm/40">{formatPrice(item.price)}</p>
                </div>
                <div className="flex items-center gap-1 border border-white/10 rounded-xl overflow-hidden">
                  <button onClick={() => updateQuantity(item._id, item.quantity - 1)} className="w-8 h-8 flex items-center justify-center text-warm/50 hover:text-warm hover:bg-white/5 transition-all">−</button>
                  <span className="w-6 text-center text-sm text-warm">{item.quantity}</span>
                  <button onClick={() => updateQuantity(item._id, item.quantity + 1)} className="w-8 h-8 flex items-center justify-center text-warm/50 hover:text-warm hover:bg-white/5 transition-all">+</button>
                </div>
                <span className="text-sm font-medium text-warm w-14 text-right">{formatPrice(item.price * item.quantity)}</span>
              </div>
            ))}
          </div>

          {/* Summary */}
          <div className="h-fit">
            <div className="card rounded-2xl p-5">
              <h2 className="font-display font-bold text-warm mb-4">Zusammenfassung</h2>
              {minOrder > 0 && remaining > 0 && (
                <div className="p-3 rounded-xl mb-4 text-xs text-brand" style={{ background: 'rgba(255,87,34,0.08)', border: '1px solid rgba(255,87,34,0.2)' }}>
                  Noch {formatPrice(remaining)} bis Mindestbestellung
                </div>
              )}
              <div className="space-y-2 mb-4">
                <div className="flex justify-between text-sm text-warm/50"><span>Zwischensumme</span><span>{formatPrice(totalPrice)}</span></div>
                <div className="flex justify-between text-sm text-warm/50"><span>Liefergebühr</span><span className={deliveryFee === 0 ? 'text-green-400' : ''}>{deliveryFee === 0 ? 'Kostenlos' : formatPrice(deliveryFee)}</span></div>
                <div className="divider my-2" />
                <div className="flex justify-between font-semibold text-warm">
                  <span className="font-display">Gesamt</span>
                  <span className="text-brand text-lg">{formatPrice(totalPrice + deliveryFee)}</span>
                </div>
              </div>
              <Link to="/checkout" className={`block w-full text-center py-3.5 rounded-xl font-semibold text-sm transition-all ${canOrder ? 'bg-brand text-white hover:bg-brand-dark' : 'bg-white/10 text-warm/30 cursor-not-allowed pointer-events-none'}`}>
                Zur Kasse
              </Link>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  )
}
