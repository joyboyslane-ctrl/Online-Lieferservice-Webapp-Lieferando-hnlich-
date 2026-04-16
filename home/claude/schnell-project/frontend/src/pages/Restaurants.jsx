// Restaurants: Übersichtsseite mit Kategoriefilter, Sortierung und Restaurantliste
import React, { useState, useEffect } from 'react'
import { useSearchParams, useParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import RestaurantCard from '../components/restaurant/RestaurantCard'
import { restaurantService } from '../services/restaurantService'

const CUISINES = ['Alle', 'Pizza', 'Burger', 'Asiatisch', 'Döner', 'Sushi', 'Mexikanisch', 'Salate']
const SORT_OPTIONS = [
  { value: 'rating', label: 'Beste Bewertung' },
  { value: 'deliveryTime', label: 'Schnellste Lieferung' },
  { value: 'deliveryFee', label: 'Günstigste Lieferung' },
  { value: 'newest', label: 'Neu bei SCHNELL' },
]

const SAMPLE = [
  { _id: '1', name: 'Pizzeria Napoli', cuisine: ['Pizza', 'Pasta'], rating: 4.7, reviewCount: 342, deliveryTime: 25, deliveryFee: 0, minOrder: 12, isNew: false, hasDeals: true, tags: ['Vegane Optionen'], image: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=600&q=80' },
  { _id: '2', name: 'Burger Brothers', cuisine: ['Burger', 'American'], rating: 4.5, reviewCount: 218, deliveryTime: 20, deliveryFee: 1.99, minOrder: 8, isNew: true, hasDeals: false, tags: ['Smash Burger'], image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=600&q=80' },
  { _id: '3', name: 'Tokyo Garden', cuisine: ['Sushi', 'Japanisch'], rating: 4.9, reviewCount: 156, deliveryTime: 35, deliveryFee: 2.49, minOrder: 20, isNew: false, hasDeals: false, tags: ['Premium'], image: 'https://images.unsplash.com/photo-1579871494447-9811cf80d66c?w=600&q=80' },
  { _id: '4', name: 'Istanbul Kebab', cuisine: ['Döner', 'Türkisch'], rating: 4.6, reviewCount: 489, deliveryTime: 15, deliveryFee: 0, minOrder: 6, isNew: false, hasDeals: true, tags: ['Halal'], image: 'https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?w=600&q=80' },
  { _id: '5', name: 'Wok Express', cuisine: ['Asiatisch', 'Chinesisch'], rating: 4.3, reviewCount: 203, deliveryTime: 28, deliveryFee: 1.49, minOrder: 10, isNew: true, hasDeals: false, tags: ['Vegan'], image: 'https://images.unsplash.com/photo-1563245372-f21724e3856d?w=600&q=80' },
  { _id: '6', name: 'Taco Loco', cuisine: ['Mexikanisch'], rating: 4.4, reviewCount: 127, deliveryTime: 22, deliveryFee: 0, minOrder: 12, isNew: false, hasDeals: true, tags: ['Frisch'], image: 'https://images.unsplash.com/photo-1565299585323-38d6b0865b47?w=600&q=80' },
  { _id: '7', name: 'Green Bowl', cuisine: ['Salate', 'Bowls'], rating: 4.6, reviewCount: 98, deliveryTime: 20, deliveryFee: 1.99, minOrder: 12, isNew: true, hasDeals: false, tags: ['Vegan', 'Bio'], image: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=600&q=80' },
  { _id: '8', name: 'Curry House', cuisine: ['Indisch', 'Curry'], rating: 4.8, reviewCount: 274, deliveryTime: 30, deliveryFee: 0, minOrder: 15, isNew: false, hasDeals: true, tags: ['Halal'], image: 'https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=600&q=80' },
]

export default function Restaurants() {
  const { category } = useParams()
  const [searchParams, setSearchParams] = useSearchParams()
  const [restaurants, setRestaurants] = useState([])
  const [loading, setLoading] = useState(true)
  const [sort, setSort] = useState('rating')

  const search = searchParams.get('search') || ''
  const filter = searchParams.get('filter') || ''

  useEffect(() => {
    setLoading(true)
    restaurantService.getAll({ category, search, sort, filter })
      .then(d => setRestaurants(d?.restaurants || SAMPLE))
      .catch(() => setRestaurants(SAMPLE))
      .finally(() => setLoading(false))
  }, [category, search, sort, filter])

  const activeCategory = category
    ? CUISINES.find(c => c.toLowerCase() === category.toLowerCase()) || 'Alle'
    : 'Alle'

  const setCategory = (cat) => {
    if (cat === 'Alle') setSearchParams({})
    else setSearchParams({ category: cat.toLowerCase() })
  }

  return (
    <div className="page-container py-10">
      {/* Titel */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
        <p className="text-xs tracking-[0.2em] uppercase text-brand mb-1">Entdecken</p>
        <h1 className="font-display text-3xl font-bold text-warm">
          {search ? `Ergebnisse für "${search}"` : activeCategory === 'Alle' ? 'Alle Restaurants' : activeCategory}
        </h1>
        <p className="text-sm text-warm/40 mt-1">{restaurants.length} Restaurants</p>
      </motion.div>

      {/* Toolbar */}
      <div className="flex items-center gap-3 mb-8 overflow-x-auto pb-1">
        {CUISINES.map(cat => (
          <button key={cat} onClick={() => setCategory(cat)}
            className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all ${
              activeCategory === cat
                ? 'bg-brand text-white shadow-brand'
                : 'border border-white/10 text-warm/50 hover:text-warm hover:border-white/25'
            }`}
            style={activeCategory !== cat ? { background: 'rgba(255,255,255,0.04)' } : {}}>
            {cat}
          </button>
        ))}
        <div className="flex-1" />
        <select value={sort} onChange={e => setSort(e.target.value)}
          className="input-base py-2 text-xs w-44 flex-shrink-0 cursor-pointer"
          style={{ background: '#1A1108' }}>
          {SORT_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
      </div>

      {/* Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="space-y-3">
              <div className="aspect-[16/9] skeleton" />
              <div className="h-4 skeleton w-2/3" />
              <div className="h-3 skeleton w-1/2" />
            </div>
          ))}
        </div>
      ) : restaurants.length === 0 ? (
        <div className="text-center py-20">
          <p className="text-4xl mb-4">🍽️</p>
          <p className="font-display text-xl text-warm/30">Keine Restaurants gefunden</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {restaurants.map((r, i) => <RestaurantCard key={r._id} restaurant={r} index={i} />)}
        </div>
      )}
    </div>
  )
}
