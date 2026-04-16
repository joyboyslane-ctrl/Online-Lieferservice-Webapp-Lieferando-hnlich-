// RestaurantDetail: Restaurantseite mit Speisekarte, Kategorien und Add-to-Cart
import React, { useState, useEffect, useRef } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { useCart } from '../hooks/useCart'
import { restaurantService } from '../services/restaurantService'
import { formatPrice } from '../utils/formatPrice'
import toast from 'react-hot-toast'

const StarIcon = () => (<svg width="12" height="12" viewBox="0 0 24 24" fill="#FFC107" stroke="#FFC107" strokeWidth="1"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>)

export default function RestaurantDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { addItem, switchRestaurant, items, restaurant: cartRestaurant } = useCart()
  const [restaurant, setRestaurant] = useState(null)
  const [loading, setLoading] = useState(true)
  const [activeCategory, setActiveCategory] = useState(null)
  const [showSwitchWarning, setShowSwitchWarning] = useState(null) // item pending
  const categoryRefs = useRef({})

  useEffect(() => {
    restaurantService.getById(id)
      .then(d => {
        setRestaurant(d?.restaurant || SAMPLE_RESTAURANT)
        setActiveCategory(d?.restaurant?.menu?.[0]?.category || SAMPLE_RESTAURANT.menu[0].category)
      })
      .catch(() => {
        setRestaurant(SAMPLE_RESTAURANT)
        setActiveCategory(SAMPLE_RESTAURANT.menu[0].category)
      })
      .finally(() => setLoading(false))
  }, [id])

  const handleAddToCart = (item) => {
    // Warnung wenn anderes Restaurant schon im Warenkorb
    if (cartRestaurant && cartRestaurant._id !== id && items.length > 0) {
      setShowSwitchWarning(item)
      return
    }
    addItem(item, { _id: id, name: restaurant.name, deliveryFee: restaurant.deliveryFee, minOrder: restaurant.minOrder })
    toast.success(`${item.name} hinzugefügt`)
  }

  const confirmSwitch = () => {
    switchRestaurant({ _id: id, name: restaurant.name, deliveryFee: restaurant.deliveryFee, minOrder: restaurant.minOrder })
    addItem(showSwitchWarning, { _id: id, name: restaurant.name, deliveryFee: restaurant.deliveryFee, minOrder: restaurant.minOrder })
    toast.success(`Neuer Warenkorb – ${showSwitchWarning.name} hinzugefügt`)
    setShowSwitchWarning(null)
  }

  if (loading) return (
    <div className="page-container py-8">
      <div className="h-64 skeleton rounded-2xl mb-6" />
      <div className="h-8 skeleton w-1/3 mb-4" />
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        {[...Array(6)].map((_, i) => <div key={i} className="h-32 skeleton rounded-2xl" />)}
      </div>
    </div>
  )

  const categories = restaurant.menu?.map(m => m.category) || []

  return (
    <div>
      {/* Restaurant-Header mit Bild */}
      <div className="relative h-52 md:h-72 overflow-hidden">
        <img src={restaurant.image || 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=1200&q=80'}
          alt={restaurant.name} className="w-full h-full object-cover" />
        <div className="absolute inset-0" style={{ background: 'linear-gradient(to top, rgba(15,10,7,1) 0%, rgba(15,10,7,0.4) 60%, transparent 100%)' }} />
        {/* Info über dem Bild */}
        <div className="absolute bottom-0 left-0 right-0 page-container pb-6">
          <div className="flex items-end justify-between gap-4">
            <div>
              <div className="flex flex-wrap gap-2 mb-2">
                {restaurant.cuisine?.map(c => (
                  <span key={c} className="badge-gray text-[10px]">{c}</span>
                ))}
                {restaurant.isNew && <span className="badge-brand text-[10px]">NEU</span>}
              </div>
              <h1 className="font-display text-3xl md:text-4xl font-bold text-warm">{restaurant.name}</h1>
              <div className="flex items-center gap-4 mt-2 text-sm text-warm/50">
                <span className="flex items-center gap-1"><StarIcon /> {restaurant.rating?.toFixed(1)} ({restaurant.reviewCount} Bewertungen)</span>
                <span>⏱ {restaurant.deliveryTime} Min.</span>
                <span>🚚 {restaurant.deliveryFee === 0 ? 'Kostenlos' : formatPrice(restaurant.deliveryFee)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Kategorien Sticky Nav */}
      <div className="sticky top-16 z-30 border-b border-white/[0.06]" style={{ background: 'rgba(15,10,7,0.95)', backdropFilter: 'blur(16px)' }}>
        <div className="page-container overflow-x-auto">
          <div className="flex gap-1 py-3">
            {categories.map(cat => (
              <button key={cat} onClick={() => {
                setActiveCategory(cat)
                categoryRefs.current[cat]?.scrollIntoView({ behavior: 'smooth', block: 'start' })
              }}
                className={`px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-all ${
                  activeCategory === cat ? 'bg-brand text-white' : 'text-warm/50 hover:text-warm hover:bg-white/5'
                }`}>
                {cat}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Speisekarte */}
      <div className="page-container py-8">
        <div className="max-w-3xl space-y-10">
          {restaurant.menu?.map(section => (
            <div key={section.category} ref={el => categoryRefs.current[section.category] = el}>
              <h2 className="font-display text-xl font-bold text-warm mb-4">{section.category}</h2>
              <div className="space-y-3">
                {section.items?.map(item => (
                  <motion.div key={item._id} whileHover={{ x: 2 }}
                    className="card flex items-center gap-4 p-4 group hover:border-white/15 transition-all cursor-pointer"
                    onClick={() => handleAddToCart(item)}>
                    {/* Emoji/Bild */}
                    <div className="w-16 h-16 rounded-xl flex items-center justify-center text-3xl flex-shrink-0"
                      style={{ background: 'rgba(255,87,34,0.08)' }}>
                      {item.emoji || '🍽️'}
                    </div>
                    {/* Info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="font-medium text-warm text-sm group-hover:text-brand-light transition-colors">{item.name}</h3>
                        <span className="font-display font-bold text-brand text-sm flex-shrink-0">{formatPrice(item.price)}</span>
                      </div>
                      {item.description && <p className="text-xs text-warm/40 mt-0.5 line-clamp-2">{item.description}</p>}
                      <div className="flex gap-2 mt-2">
                        {item.isVegan && <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-green-900/30 text-green-400 border border-green-500/20">🌱 Vegan</span>}
                        {item.isSpicy && <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-red-900/30 text-red-400 border border-red-500/20">🌶️ Scharf</span>}
                        {item.isPopular && <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-yellow-900/30 text-yellow-400 border border-yellow-500/20">⭐ Beliebt</span>}
                      </div>
                    </div>
                    {/* Add-Button */}
                    <div className="w-8 h-8 rounded-xl flex items-center justify-center text-brand border border-brand/30 group-hover:bg-brand group-hover:text-white transition-all flex-shrink-0 text-xl leading-none">
                      +
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Restaurant-Wechsel-Warnung Modal */}
      <AnimatePresence>
        {showSwitchWarning && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setShowSwitchWarning(null)}
              className="fixed inset-0 bg-black/70 z-50" />
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}
              className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-sm z-50 p-4">
              <div className="card rounded-2xl p-6 text-center">
                <span className="text-4xl mb-4 block">⚠️</span>
                <h3 className="font-display font-bold text-warm mb-2">Warenkorb leeren?</h3>
                <p className="text-sm text-warm/50 mb-5">
                  Du hast bereits Artikel von <strong className="text-warm">{cartRestaurant?.name}</strong> im Warenkorb. Möchtest du einen neuen Warenkorb starten?
                </p>
                <div className="flex gap-2">
                  <button onClick={() => setShowSwitchWarning(null)} className="btn-secondary flex-1 py-2.5 text-sm">Abbrechen</button>
                  <button onClick={confirmSwitch} className="btn-primary flex-1 py-2.5 text-sm">Neuer Warenkorb</button>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  )
}

// Sample-Daten
const SAMPLE_RESTAURANT = {
  _id: '1', name: 'Pizzeria Napoli', cuisine: ['Pizza', 'Pasta', 'Italienisch'],
  rating: 4.7, reviewCount: 342, deliveryTime: 25, deliveryFee: 0, minOrder: 12,
  isNew: false, image: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=1200&q=80',
  menu: [
    {
      category: 'Pizzen',
      items: [
        { _id: 'm1', name: 'Margherita', description: 'Tomatensauce, Mozzarella, Basilikum', price: 9.90, emoji: '🍕', isVegan: false, isSpicy: false, isPopular: true },
        { _id: 'm2', name: 'Salami Piccante', description: 'Tomatensauce, Mozzarella, scharfe Salami', price: 12.90, emoji: '🍕', isVegan: false, isSpicy: true, isPopular: false },
        { _id: 'm3', name: 'Vegana', description: 'Tomatensauce, Gemüse der Saison, ohne Käse', price: 11.90, emoji: '🍕', isVegan: true, isSpicy: false, isPopular: false },
      ]
    },
    {
      category: 'Pasta',
      items: [
        { _id: 'm4', name: 'Spaghetti Carbonara', description: 'Speck, Ei, Parmesan, schwarzer Pfeffer', price: 13.50, emoji: '🍝', isVegan: false, isSpicy: false, isPopular: true },
        { _id: 'm5', name: 'Penne Arrabbiata', description: 'Scharfe Tomatensauce, Knoblauch', price: 10.90, emoji: '🍝', isVegan: true, isSpicy: true, isPopular: false },
      ]
    },
    {
      category: 'Getränke',
      items: [
        { _id: 'm6', name: 'Cola', description: '0,5 Liter', price: 2.90, emoji: '🥤', isVegan: true, isSpicy: false, isPopular: false },
        { _id: 'm7', name: 'Wasser', description: 'Still oder mit Kohlensäure, 0,5 Liter', price: 1.90, emoji: '💧', isVegan: true, isSpicy: false, isPopular: false },
      ]
    }
  ]
}
