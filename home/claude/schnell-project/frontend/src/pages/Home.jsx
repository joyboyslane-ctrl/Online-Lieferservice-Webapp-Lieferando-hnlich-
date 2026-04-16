// Home: Startseite mit Hero-Suche, Küchen-Kategorien und Featured Restaurants
import React, { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import RestaurantCard from '../components/restaurant/RestaurantCard'
import { restaurantService } from '../services/restaurantService'
import AddressSearch from '../components/ui/AddressSearch'

const CUISINES = [
  { emoji: '🍕', label: 'Pizza', slug: 'pizza' },
  { emoji: '🍔', label: 'Burger', slug: 'burger' },
  { emoji: '🍜', label: 'Asiatisch', slug: 'asiatisch' },
  { emoji: '🌮', label: 'Mexikanisch', slug: 'mexikanisch' },
  { emoji: '🍣', label: 'Sushi', slug: 'sushi' },
  { emoji: '🥗', label: 'Salate', slug: 'salate' },
  { emoji: '🍗', label: 'Chicken', slug: 'chicken' },
  { emoji: '🥙', label: 'Döner', slug: 'doener' },
]

const STATS = [
  { value: '200+', label: 'Restaurants' },
  { value: '30 Min', label: 'Ø Lieferzeit' },
  { value: '4.8★', label: 'Bewertung' },
  { value: '0€', label: 'Mindest-Liefergebühr' },
]

export default function Home() {
  const [search, setSearch] = useState('')
  const [deliveryAddress, setDeliveryAddress] = useState(null)
  const [featured, setFeatured] = useState([])
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  useEffect(() => {
    restaurantService.getFeatured()
      .then(d => setFeatured(d?.restaurants || SAMPLE_RESTAURANTS))
      .catch(() => setFeatured(SAMPLE_RESTAURANTS))
      .finally(() => setLoading(false))
  }, [])

  const handleSearch = (e) => {
    e.preventDefault()
    if (search.trim()) navigate(`/restaurants?search=${encodeURIComponent(search)}`)
  }

  return (
    <div>
      {/* ── HERO ── */}
      <section className="relative min-h-[75vh] flex items-center overflow-hidden">
        {/* Hintergrund */}
        <div className="absolute inset-0">
          <img src="https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=1600&q=80"
            alt="Food" className="w-full h-full object-cover" />
          <div className="absolute inset-0" style={{ background: 'linear-gradient(135deg, rgba(15,10,7,0.97) 0%, rgba(15,10,7,0.85) 50%, rgba(15,10,7,0.6) 100%)' }} />
        </div>

        <div className="relative page-container py-20">
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} className="max-w-2xl">
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium mb-6"
              style={{ background: 'rgba(255,87,34,0.15)', border: '1px solid rgba(255,87,34,0.3)', color: '#FF8A65' }}>
              ⚡ Jetzt in Berlin verfügbar
            </motion.div>

            <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
              className="font-display text-5xl md:text-7xl font-bold text-warm leading-[1.0] tracking-tight mb-4">
              Hunger?<br />
              <span className="text-gradient-brand">SCHNELL</span><br />
              gelöst.
            </motion.h1>

            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.35 }}
              className="text-warm/50 text-lg mb-8 max-w-md">
              Die besten Restaurants deiner Stadt. Frisch. Schnell. Direkt zu dir.
            </motion.p>

            {/* Adress + Suche */}
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.45 }}
              className="flex flex-col gap-2 max-w-xl">
              {/* Adresssuche */}
              <div className="rounded-xl overflow-hidden border border-white/15 hover:border-brand/40 focus-within:border-brand/60 transition-colors"
                style={{ background: 'rgba(255,255,255,0.07)', backdropFilter: 'blur(10px)' }}>
                <AddressSearch
                  placeholder="Deine Lieferadresse eingeben…"
                  onSelect={(r) => {
                    setDeliveryAddress(r)
                    if (r) {
                      localStorage.setItem('schnell_address_full', JSON.stringify(r))
                      localStorage.setItem('schnell_address', [r.shortName, r.city].filter(Boolean).join(', '))
                    }
                  }}
                  defaultValue={localStorage.getItem('schnell_address') || ''}
                />
              </div>
              {/* Restaurant-Suche */}
              <form onSubmit={handleSearch} className="flex gap-2">
                <div className="flex-1 flex items-center gap-3 px-4 py-3 rounded-xl border border-white/15 hover:border-white/25 focus-within:border-brand/60 transition-colors"
                  style={{ background: 'rgba(255,255,255,0.07)', backdropFilter: 'blur(10px)' }}>
                  <span className="text-warm/40">🔍</span>
                  <input type="text" value={search} onChange={e => setSearch(e.target.value)}
                    placeholder="Restaurant oder Gericht suchen…"
                    className="bg-transparent flex-1 text-warm placeholder-white/30 text-sm outline-none font-body" />
                </div>
                <button type="submit" className="btn-primary px-6 py-3 rounded-xl text-sm whitespace-nowrap">
                  Suchen
                </button>
              </form>
            </motion.div>

            {/* Quick-Links */}
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.55 }}
              className="flex flex-wrap gap-2 mt-5">
              {['🍕 Pizza', '🍔 Burger', '🍜 Asiatisch', '🥙 Döner'].map(label => (
                <button key={label} onClick={() => navigate(`/restaurants?search=${label.split(' ')[1]}`)}
                  className="px-3 py-1.5 rounded-full text-xs text-warm/60 border border-white/10 hover:border-brand/40 hover:text-brand-light transition-all"
                  style={{ background: 'rgba(255,255,255,0.05)' }}>
                  {label}
                </button>
              ))}
            </motion.div>
          </motion.div>
        </div>

        {/* Stats */}
        <div className="absolute bottom-0 left-0 right-0">
          <div className="page-container">
            <div className="grid grid-cols-4 gap-px border-t border-white/[0.06]" style={{ background: 'rgba(15,10,7,0.85)', backdropFilter: 'blur(20px)' }}>
              {STATS.map((s, i) => (
                <motion.div key={s.label} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 + i * 0.05 }}
                  className="px-4 py-4 text-center">
                  <p className="font-display font-bold text-xl text-gradient-brand">{s.value}</p>
                  <p className="text-[11px] text-warm/35 mt-0.5">{s.label}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── KÜCHEN-KATEGORIEN ── */}
      <section className="page-container py-14">
        <motion.div initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="mb-8">
          <p className="text-xs tracking-[0.2em] uppercase text-brand mb-2">Kategorien</p>
          <h2 className="section-title">Was hast du Lust?</h2>
        </motion.div>

        <div className="grid grid-cols-4 md:grid-cols-8 gap-3">
          {CUISINES.map((c, i) => (
            <motion.div key={c.slug} initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }} transition={{ delay: i * 0.04 }}>
              <Link to={`/restaurants/${c.slug}`}
                className="group flex flex-col items-center gap-2.5 p-3 rounded-2xl border border-white/[0.06] hover:border-brand/40 transition-all duration-200"
                style={{ background: 'rgba(26,17,8,0.8)' }}>
                <div className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl group-hover:scale-110 transition-transform duration-200"
                  style={{ background: 'rgba(255,87,34,0.1)' }}>
                  {c.emoji}
                </div>
                <span className="text-xs font-medium text-warm/60 group-hover:text-warm transition-colors">{c.label}</span>
              </Link>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ── FEATURED RESTAURANTS ── */}
      <section className="page-container pb-16">
        <motion.div initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
          className="flex items-end justify-between mb-8">
          <div>
            <p className="text-xs tracking-[0.2em] uppercase text-brand mb-2">Empfohlen</p>
            <h2 className="section-title">Top Restaurants</h2>
          </div>
          <Link to="/restaurants" className="text-sm text-warm/40 hover:text-warm transition-colors hidden md:block">
            Alle ansehen →
          </Link>
        </motion.div>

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
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {featured.map((r, i) => <RestaurantCard key={r._id} restaurant={r} index={i} />)}
          </div>
        )}
      </section>

      {/* ── HOW IT WORKS ── */}
      <section className="border-t border-white/[0.06]" style={{ background: 'rgba(26,17,8,0.5)' }}>
        <div className="page-container py-16">
          <div className="text-center mb-12">
            <p className="text-xs tracking-[0.2em] uppercase text-brand mb-2">So einfach</p>
            <h2 className="section-title">In 3 Schritten bestellen</h2>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              { step: '01', emoji: '📍', title: 'Standort wählen', desc: 'Gib deine Adresse ein und entdecke Restaurants in deiner Nähe.' },
              { step: '02', emoji: '🍽️', title: 'Gericht auswählen', desc: 'Stöbere durch Speisekarten, füge Gerichte zum Warenkorb hinzu.' },
              { step: '03', emoji: '🚀', title: 'Geliefert bekommen', desc: 'Bezahle sicher und verfolge deine Bestellung in Echtzeit.' },
            ].map((item, i) => (
              <motion.div key={item.step} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }} transition={{ delay: i * 0.1 }}
                className="text-center">
                <div className="relative inline-flex mb-5">
                  <div className="w-16 h-16 rounded-2xl flex items-center justify-center text-3xl"
                    style={{ background: 'rgba(255,87,34,0.12)', border: '1px solid rgba(255,87,34,0.2)' }}>
                    {item.emoji}
                  </div>
                  <span className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-brand text-white text-[10px] font-bold flex items-center justify-center">
                    {item.step}
                  </span>
                </div>
                <h3 className="font-display font-bold text-warm mb-2">{item.title}</h3>
                <p className="text-sm text-warm/45 leading-relaxed">{item.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA BANNER ── */}
      <section className="page-container py-16">
        <motion.div initial={{ opacity: 0, scale: 0.97 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }}
          className="relative overflow-hidden rounded-3xl p-8 md:p-12 text-center"
          style={{ background: 'linear-gradient(135deg, rgba(255,87,34,0.2) 0%, rgba(255,87,34,0.05) 100%)', border: '1px solid rgba(255,87,34,0.2)' }}>
          <div className="absolute inset-0 opacity-5" style={{ backgroundImage: 'radial-gradient(circle at 20% 50%, #FF5722 0%, transparent 50%)' }} />
          <div className="relative">
            <p className="text-5xl mb-4">🍕</p>
            <h2 className="font-display text-3xl md:text-4xl font-bold text-warm mb-3">
              Hunger auf mehr?
            </h2>
            <p className="text-warm/50 mb-8 max-w-md mx-auto">
              Registriere dich jetzt und erhalte <strong className="text-brand">5€ Rabatt</strong> auf deine erste Bestellung.
            </p>
            <div className="flex gap-3 justify-center">
              <Link to="/register" className="btn-primary px-8 py-3.5 text-base">Jetzt registrieren</Link>
              <Link to="/restaurants" className="btn-secondary px-8 py-3.5 text-base">Restaurants entdecken</Link>
            </div>
          </div>
        </motion.div>
      </section>
    </div>
  )
}

// Sample-Daten für Offline/Dev
const SAMPLE_RESTAURANTS = [
  { _id: '1', name: 'Pizzeria Napoli', cuisine: ['Pizza', 'Pasta'], rating: 4.7, reviewCount: 342, deliveryTime: 25, deliveryFee: 0, minOrder: 12, isNew: false, hasDeals: true, tags: ['Vegane Optionen', 'Familienrestaurant'], image: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=600&q=80' },
  { _id: '2', name: 'Burger Brothers', cuisine: ['Burger', 'American'], rating: 4.5, reviewCount: 218, deliveryTime: 20, deliveryFee: 1.99, minOrder: 8, isNew: true, hasDeals: false, tags: ['Craft Burger', 'Smash Burger'], image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=600&q=80' },
  { _id: '3', name: 'Tokyo Garden', cuisine: ['Sushi', 'Japanisch'], rating: 4.9, reviewCount: 156, deliveryTime: 35, deliveryFee: 2.49, minOrder: 20, isNew: false, hasDeals: false, tags: ['Premium', 'Bio'], image: 'https://images.unsplash.com/photo-1579871494447-9811cf80d66c?w=600&q=80' },
  { _id: '4', name: 'Istanbul Kebab', cuisine: ['Döner', 'Türkisch'], rating: 4.6, reviewCount: 489, deliveryTime: 15, deliveryFee: 0, minOrder: 6, isNew: false, hasDeals: true, tags: ['Halal', 'Schnell'], image: 'https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?w=600&q=80' },
  { _id: '5', name: 'Wok Express', cuisine: ['Asiatisch', 'Chinesisch'], rating: 4.3, reviewCount: 203, deliveryTime: 28, deliveryFee: 1.49, minOrder: 10, isNew: true, hasDeals: false, tags: ['Vegan', 'Glutenfrei'], image: 'https://images.unsplash.com/photo-1563245372-f21724e3856d?w=600&q=80' },
  { _id: '6', name: 'Taco Loco', cuisine: ['Mexikanisch', 'Burritos'], rating: 4.4, reviewCount: 127, deliveryTime: 22, deliveryFee: 0, minOrder: 12, isNew: false, hasDeals: true, tags: ['Scharf', 'Frisch'], image: 'https://images.unsplash.com/photo-1565299585323-38d6b0865b47?w=600&q=80' },
]
