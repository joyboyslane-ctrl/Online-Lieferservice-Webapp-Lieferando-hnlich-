// CartDrawer: Warenkorb-Slider für Lieferung – zeigt Restaurant, Mindestbestellwert und Liefergebühr
import React from 'react'
import { Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { useCart } from '../../hooks/useCart'
import { formatPrice } from '../../utils/formatPrice'

const CloseIcon = () => (<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>)
const TrashIcon = () => (<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>)

export default function CartDrawer() {
  const { items, restaurant, isOpen, setIsOpen, totalItems, totalPrice, deliveryFee, minOrder, canOrder, updateQuantity, removeItem, clearCart } = useCart()

  // Fix: Wenn Warenkorb geleert wird während er offen ist → sofort schließen
  React.useEffect(() => {
    if (items.length === 0 && isOpen) {
      // Kurze Verzögerung damit leerer Zustand kurz sichtbar ist
      const t = setTimeout(() => {
        setIsOpen(false)
      }, 800)
      return () => clearTimeout(t)
    }
  }, [items.length])

  // Fix: body-styles immer aufräumen wenn Drawer zu geht
  React.useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden'
    } else {
      // Sofort + nach Verzögerung (doppelt sicher)
      document.body.style.overflow = ''
      document.body.style.pointerEvents = ''
      const t = setTimeout(() => {
        document.body.style.overflow = ''
        document.body.style.pointerEvents = ''
      }, 400)
      return () => clearTimeout(t)
    }
    return () => {
      document.body.style.overflow = ''
      document.body.style.pointerEvents = ''
    }
  }, [isOpen])
  const remaining = Math.max(0, minOrder - totalPrice)

  return (
    <AnimatePresence mode="wait">
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={() => setIsOpen(false)}
            className="fixed inset-0 bg-black/70 backdrop-blur-sm z-40"
            style={{ cursor: 'default' }} />

          <motion.div
            initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 300, damping: 35 }}
            className="fixed top-0 right-0 h-full w-full max-w-sm z-50 flex flex-col border-l border-white/[0.06]"
            style={{ background: '#1A1108' }}
          >
            {/* Header */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-white/[0.06]">
              <div>
                <h2 className="font-display text-lg font-bold text-warm">Warenkorb</h2>
                {restaurant && <p className="text-xs text-warm/40 mt-0.5">{restaurant.name}</p>}
              </div>
              <div className="flex items-center gap-2">
                {items.length > 0 && (
                  <button onClick={() => { clearCart(); setTimeout(() => setIsOpen(false), 150) }} className="text-xs text-warm/30 hover:text-red-400 transition-colors">Leeren</button>
                )}
                <button onClick={() => setIsOpen(false)} className="w-8 h-8 flex items-center justify-center rounded-lg text-warm/50 hover:text-warm hover:bg-white/5 transition-all">
                  <CloseIcon />
                </button>
              </div>
            </div>

            {/* Inhalt */}
            {items.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center gap-4 px-6 text-center">
                <span className="text-5xl">🛒</span>
                <p className="font-display text-lg text-warm/30">Noch leer</p>
                <p className="text-sm text-warm/20">Füge Gerichte hinzu um zu bestellen.</p>
                <button onClick={() => setIsOpen(false)} className="btn-primary">Gerichte auswählen</button>
              </div>
            ) : (
              <div className="flex-1 overflow-y-auto py-3">
                {/* Mindestbestellwert Progress */}
                {minOrder > 0 && (
                  <div className="mx-5 mb-4 p-3 rounded-xl border border-white/[0.06]" style={{ background: 'rgba(255,87,34,0.05)' }}>
                    <div className="flex justify-between text-xs mb-2">
                      <span className="text-warm/50">Mindestbestellwert</span>
                      <span className={remaining > 0 ? 'text-brand' : 'text-green-400 font-medium'}>
                        {remaining > 0 ? `Noch ${formatPrice(remaining)}` : '✓ Erreicht'}
                      </span>
                    </div>
                    <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
                      <motion.div className="h-full bg-brand rounded-full"
                        initial={{ width: 0 }}
                        animate={{ width: `${Math.min(100, (totalPrice / minOrder) * 100)}%` }}
                        transition={{ duration: 0.4 }} />
                    </div>
                  </div>
                )}

                {/* Artikel */}
                <div className="space-y-1 px-4">
                  {items.map(item => (
                    <motion.div key={item._id} layout initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }}
                      className="flex items-center gap-3 p-3 rounded-xl hover:bg-white/[0.03] transition-colors group">
                      {/* Emoji/Bild */}
                      <div className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl flex-shrink-0"
                        style={{ background: 'rgba(255,255,255,0.05)' }}>
                        {item.emoji || '🍽️'}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-warm truncate">{item.name}</p>
                        <p className="text-xs text-warm/40">{formatPrice(item.price)}</p>
                      </div>
                      {/* Mengensteuerung */}
                      <div className="flex items-center gap-1">
                        <button onClick={() => updateQuantity(item._id, item.quantity - 1)}
                          className="w-7 h-7 rounded-lg flex items-center justify-center text-warm/50 hover:text-warm hover:bg-white/10 transition-all text-sm">−</button>
                        <span className="w-6 text-center text-sm font-medium text-warm">{item.quantity}</span>
                        <button onClick={() => updateQuantity(item._id, item.quantity + 1)}
                          className="w-7 h-7 rounded-lg flex items-center justify-center text-warm/50 hover:text-warm hover:bg-white/10 transition-all text-sm">+</button>
                      </div>
                      <span className="text-sm font-medium text-warm w-14 text-right flex-shrink-0">
                        {formatPrice(item.price * item.quantity)}
                      </span>
                    </motion.div>
                  ))}
                </div>
              </div>
            )}

            {/* Footer */}
            {items.length > 0 && (
              <div className="border-t border-white/[0.06] px-5 py-4 space-y-3">
                <div className="space-y-1.5">
                  <div className="flex justify-between text-sm text-warm/50">
                    <span>Zwischensumme</span><span>{formatPrice(totalPrice)}</span>
                  </div>
                  <div className="flex justify-between text-sm text-warm/50">
                    <span>Liefergebühr</span>
                    <span className={deliveryFee === 0 ? 'text-green-400' : ''}>
                      {deliveryFee === 0 ? 'Kostenlos' : formatPrice(deliveryFee)}
                    </span>
                  </div>
                  <div className="divider my-2" />
                  <div className="flex justify-between font-semibold text-warm">
                    <span className="font-display">Gesamt</span>
                    <span className="text-brand text-lg">{formatPrice(totalPrice + deliveryFee)}</span>
                  </div>
                </div>
                <Link
                  to="/checkout"
                  onClick={e => { if (!canOrder) { e.preventDefault() } else { setIsOpen(false) } }}
                  className={`block w-full text-center py-3.5 rounded-xl font-semibold text-sm transition-all ${canOrder ? 'bg-brand text-white shadow-brand hover:bg-brand-dark' : 'bg-white/10 text-warm/30 cursor-not-allowed pointer-events-none'}`}>
                  {canOrder ? `Zur Kasse · ${formatPrice(totalPrice + deliveryFee)}` : `Noch ${formatPrice(remaining)} bis Mindestbestellung`}
                </Link>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}
