// Header: Sticky Navbar mit Logo, Standort, Suche, Cart-Badge und Login-Status
import React, { useState, useEffect, useRef } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { useAuth } from '../../hooks/useAuth'
import AddressSearch from '../ui/AddressSearch'
import { useCart } from '../../hooks/useCart'

const CartIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
    <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/>
    <line x1="3" y1="6" x2="21" y2="6"/>
    <path d="M16 10a4 4 0 0 1-8 0"/>
  </svg>
)
const UserIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
    <circle cx="12" cy="7" r="4"/>
  </svg>
)
const LocationIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/>
    <circle cx="12" cy="10" r="3"/>
  </svg>
)
const SearchIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
  </svg>
)
const MenuIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
    <line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/>
  </svg>
)
const CloseIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
    <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
  </svg>
)

export default function Header() {
  const { user, logout, isAuthenticated, isAdmin } = useAuth()
  const { totalItems, setIsOpen: openCart, restaurant } = useCart()
  const navigate = useNavigate()
  const [scrolled, setScrolled] = useState(false)
  const [address, setAddress] = useState(() => localStorage.getItem('schnell_address') || '')
  const [mobileOpen, setMobileOpen] = useState(false)
  const [userMenuOpen, setUserMenuOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const userMenuRef = useRef(null)

  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', fn, { passive: true })
    return () => window.removeEventListener('scroll', fn)
  }, [])

  useEffect(() => {
    const fn = (e) => { if (userMenuRef.current && !userMenuRef.current.contains(e.target)) setUserMenuOpen(false) }
    document.addEventListener('mousedown', fn)
    return () => document.removeEventListener('mousedown', fn)
  }, [])

  const handleSearch = (e) => {
    e.preventDefault()
    if (searchQuery.trim()) {
      navigate(`/restaurants?search=${encodeURIComponent(searchQuery.trim())}`)
      setSearchOpen(false)
      setSearchQuery('')
    }
  }

  return (
    <header className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
      scrolled ? 'bg-[rgba(15,10,7,0.95)] backdrop-blur-xl border-b border-white/[0.06] shadow-[0_4px_20px_rgba(0,0,0,0.5)]' : 'bg-transparent'
    }`}>
      <div className="page-container">
        <div className="flex items-center gap-4 h-16 md:h-18">

          {/* Logo */}
          <Link to="/" className="font-display text-xl font-semibold tracking-tight flex-shrink-0">
            <span className="text-gradient-brand">SCHNELL</span>
            <span className="text-warm/20 text-lg ml-0.5">⚡</span>
          </Link>

          {/* Standort-Suche (Desktop) */}
          <div className="hidden md:block w-52">
            <AddressSearch
              compact={true}
              placeholder={address ? address.split(',')[0] : 'Lieferadresse…'}
              defaultValue={address}
              onSelect={(r) => {
                if (r) {
                  const label = [r.shortName, r.city].filter(Boolean).join(', ')
                  setAddress(label)
                  localStorage.setItem('schnell_address', label)
                  localStorage.setItem('schnell_address_full', JSON.stringify(r))
                } else {
                  setAddress('')
                  localStorage.removeItem('schnell_address')
                  localStorage.removeItem('schnell_address_full')
                }
              }}
            />
          </div>

          {/* Suchleiste (Desktop) */}
          <form onSubmit={handleSearch} className="hidden md:flex flex-1 max-w-sm items-center gap-2 px-3 py-2 rounded-xl bg-white/5 border border-white/10 hover:border-white/20 focus-within:border-brand/50 transition-colors">
            <SearchIcon />
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Restaurant oder Gericht suchen…"
              className="bg-transparent text-sm text-warm placeholder-white/25 outline-none flex-1 font-body"
            />
          </form>

          <div className="flex-1 md:flex-none" />

          {/* Rechte Icons */}
          <div className="flex items-center gap-1">

            {/* Mobile Suche */}
            <button onClick={() => setSearchOpen(v => !v)} className="btn-ghost p-2.5 rounded-xl md:hidden">
              <SearchIcon />
            </button>

            {/* Warenkorb */}
            <button onClick={() => openCart(true)} className="relative btn-ghost p-2.5 rounded-xl">
              <CartIcon />
              {totalItems > 0 && (
                <motion.span
                  key={totalItems}
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] bg-brand text-white text-[10px] font-bold rounded-full flex items-center justify-center px-1"
                >
                  {totalItems > 9 ? '9+' : totalItems}
                </motion.span>
              )}
            </button>

            {/* User-Menü */}
            <div ref={userMenuRef} className="relative hidden md:block">
              <button
                onClick={() => isAuthenticated ? setUserMenuOpen(v => !v) : navigate('/login')}
                className={`btn-ghost p-2.5 rounded-xl flex items-center gap-2 ${isAuthenticated ? 'text-warm' : ''}`}
              >
                <UserIcon />
                {isAuthenticated && <span className="text-xs font-medium hidden lg:block">{user?.name?.split(' ')[0]}</span>}
              </button>

              <AnimatePresence>
                {userMenuOpen && isAuthenticated && (
                  <motion.div
                    initial={{ opacity: 0, y: -8, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -8, scale: 0.97 }}
                    transition={{ duration: 0.15 }}
                    className="absolute right-0 top-12 w-52 card rounded-xl overflow-hidden shadow-card-hover"
                  >
                    <div className="px-4 py-3 border-b border-white/[0.06]">
                      <p className="text-sm font-medium text-warm truncate">{user?.name}</p>
                      <p className="text-xs text-warm/40 truncate">{user?.email}</p>
                    </div>
                    {[
                      { label: 'Mein Profil & Bestellungen', to: '/profile' },
                      ...(isAdmin ? [{ label: 'Admin-Panel', to: '/admin' }] : []),
                    ].map(item => (
                      <Link key={item.to} to={item.to} onClick={() => setUserMenuOpen(false)}
                        className="block px-4 py-2.5 text-sm text-warm/60 hover:text-warm hover:bg-white/5 transition-colors">
                        {item.label}
                      </Link>
                    ))}
                    <button onClick={() => { logout(); setUserMenuOpen(false) }}
                      className="w-full text-left px-4 py-2.5 text-sm text-red-400 hover:bg-white/5 border-t border-white/[0.06] transition-colors">
                      Abmelden
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Mobile Menü */}
            <button onClick={() => setMobileOpen(v => !v)} className="btn-ghost p-2.5 rounded-xl md:hidden">
              {mobileOpen ? <CloseIcon /> : <MenuIcon />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Suche */}
      <AnimatePresence>
        {searchOpen && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}
            className="md:hidden overflow-hidden border-t border-white/[0.06] bg-[rgba(15,10,7,0.95)] backdrop-blur-xl">
            <form onSubmit={handleSearch} className="page-container py-3 flex gap-2">
              <input autoFocus type="text" value={searchQuery} onChange={e => setSearchQuery(e.target.value)}
                placeholder="Restaurant oder Gericht suchen…"
                className="input-base text-sm flex-1" />
              <button type="submit" className="btn-primary px-4 py-2 text-sm">Suchen</button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile Nav */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.nav initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }} transition={{ duration: 0.25 }}
            className="md:hidden overflow-hidden bg-[rgba(15,10,7,0.95)] backdrop-blur-xl border-t border-white/[0.06]">
            <div className="page-container py-4 flex flex-col gap-1">
              {[
                { label: '🍕 Restaurants', to: '/restaurants' },
                { label: '⚡ Schnellrestaurants', to: '/restaurants/fastfood' },
                { label: '🍜 Asiatisch', to: '/restaurants/asiatisch' },
                { label: '🍔 Burger', to: '/restaurants/burger' },
              ].map(({ label, to }) => (
                <NavLink key={to} to={to} onClick={() => setMobileOpen(false)}
                  className={({ isActive }) => `px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${isActive ? 'bg-brand/20 text-brand' : 'text-warm/60 hover:text-warm hover:bg-white/5'}`}>
                  {label}
                </NavLink>
              ))}
              <div className="divider my-2" />
              {isAuthenticated ? (
                <>
                  <Link to="/profile" onClick={() => setMobileOpen(false)} className="px-3 py-2.5 rounded-xl text-sm text-warm/60 hover:text-warm hover:bg-white/5">Profil</Link>
                  {isAdmin && <Link to="/admin" onClick={() => setMobileOpen(false)} className="px-3 py-2.5 rounded-xl text-sm text-warm/60 hover:text-warm hover:bg-white/5">Admin</Link>}
                  <button onClick={() => { logout(); setMobileOpen(false) }} className="px-3 py-2.5 rounded-xl text-sm text-red-400 text-left hover:bg-white/5">Abmelden</button>
                </>
              ) : (
                <>
                  <Link to="/login" onClick={() => setMobileOpen(false)} className="px-3 py-2.5 rounded-xl text-sm text-warm/60 hover:text-warm hover:bg-white/5">Anmelden</Link>
                  <Link to="/register" onClick={() => setMobileOpen(false)} className="px-3 py-2.5 rounded-xl text-sm text-brand hover:bg-brand/10">Registrieren</Link>
                </>
              )}
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  )
}
