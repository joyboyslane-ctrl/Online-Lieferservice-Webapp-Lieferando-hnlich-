// Layout: Wrapper mit Header, Footer und Cart-Drawer
import React from 'react'
import Header from './Header'
import Footer from './Footer'
import CartDrawer from '../restaurant/CartDrawer'

export default function Layout({ children }) {
  return (
    <div className="min-h-screen flex flex-col" style={{ background: '#0F0A07' }}>
      <Header />
      <main className="flex-1 pt-16 md:pt-18">{children}</main>
      <Footer />
      <CartDrawer />
    </div>
  )
}
