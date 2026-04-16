// RestaurantCard: Karte für Restaurant-Übersicht mit Bild, Bewertung, Lieferzeit und Tags
import React from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'

const StarIcon = ({ filled }) => (
  <svg width="11" height="11" viewBox="0 0 24 24" fill={filled ? '#FFC107' : 'none'} stroke="#FFC107" strokeWidth="2">
    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
  </svg>
)

export default function RestaurantCard({ restaurant, index = 0 }) {
  const { _id, name, cuisine, image, rating, reviewCount, deliveryTime, deliveryFee, minOrder, isNew, hasDeals, tags = [] } = restaurant

  const fallbackImage = `https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=600&q=80`

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.04, duration: 0.4 }}
    >
      <Link to={`/restaurant/${_id}`} className="group block card-hover overflow-hidden">
        {/* Bild */}
        <div className="relative overflow-hidden aspect-[16/9]">
          <img
            src={image || fallbackImage}
            alt={name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            onError={e => { e.target.src = fallbackImage }}
          />
          {/* Overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />

          {/* Badges */}
          <div className="absolute top-3 left-3 flex flex-col gap-1.5">
            {isNew && <span className="badge-brand text-[10px]">NEU</span>}
            {hasDeals && <span className="badge bg-yellow-500/20 text-yellow-400 border border-yellow-500/30 text-[10px]">ANGEBOT</span>}
          </div>

          {/* Lieferzeit unten im Bild */}
          <div className="absolute bottom-3 right-3 flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold text-white"
            style={{ background: 'rgba(15,10,7,0.85)', backdropFilter: 'blur(8px)' }}>
            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
            {deliveryTime} Min.
          </div>
        </div>

        {/* Info */}
        <div className="p-4">
          <div className="flex items-start justify-between gap-2 mb-1.5">
            <h3 className="font-display font-bold text-warm text-base group-hover:text-brand-light transition-colors line-clamp-1">
              {name}
            </h3>
            {/* Rating */}
            <div className="flex items-center gap-1 flex-shrink-0">
              <StarIcon filled />
              <span className="text-xs font-semibold text-warm">{rating?.toFixed(1)}</span>
              <span className="text-xs text-warm/30">({reviewCount})</span>
            </div>
          </div>

          {/* Küche */}
          <p className="text-xs text-warm/50 mb-3">{Array.isArray(cuisine) ? cuisine.join(' · ') : cuisine}</p>

          {/* Tags */}
          {tags.length > 0 && (
            <div className="flex gap-1.5 mb-3 flex-wrap">
              {tags.slice(0, 3).map(tag => (
                <span key={tag} className="text-[10px] px-2 py-0.5 rounded-full bg-white/[0.06] text-warm/40 border border-white/[0.06]">
                  {tag}
                </span>
              ))}
            </div>
          )}

          {/* Lieferinfo */}
          <div className="flex items-center gap-3 text-xs text-warm/40">
            <span>{deliveryFee === 0 ? '🚚 Kostenlos' : `🚚 ${(deliveryFee).toFixed(2)} €`}</span>
            <span>·</span>
            <span>Min. {minOrder?.toFixed(2)} €</span>
          </div>
        </div>
      </Link>
    </motion.div>
  )
}
