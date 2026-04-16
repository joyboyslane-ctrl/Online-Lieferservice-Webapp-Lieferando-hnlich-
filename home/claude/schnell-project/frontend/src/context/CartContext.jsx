// Cart-Context: Warenkorb immer nur für EIN Restaurant (wie bei Lieferando/UberEats)
import React, { createContext, useState, useEffect, useCallback } from 'react'

export const CartContext = createContext(null)

export const CartProvider = ({ children }) => {
  const [items, setItems] = useState([])
  const [restaurant, setRestaurant] = useState(null) // Aktuelles Restaurant im Warenkorb
  const [isOpen, setIsOpen] = useState(false)

  // Aus localStorage laden
  useEffect(() => {
    try {
      const saved = localStorage.getItem('schnell_cart')
      if (saved) {
        const parsed = JSON.parse(saved)
        setItems(parsed.items || [])
        setRestaurant(parsed.restaurant || null)
      }
    } catch {}
  }, [])

  // In localStorage speichern
  useEffect(() => {
    localStorage.setItem('schnell_cart', JSON.stringify({ items, restaurant }))
  }, [items, restaurant])

  // Artikel hinzufügen – prüft ob Restaurant wechselt
  const addItem = useCallback((item, restaurantInfo, quantity = 1) => {
    // Wenn anderes Restaurant: Warenkorb zuerst leeren (wie bei Lieferando)
    setItems(prev => {
      if (restaurant && restaurant._id !== restaurantInfo._id) {
        // Warenkorb-Wechsel – neues Restaurant
        setRestaurant(restaurantInfo)
        return [{ ...item, quantity }]
      }
      if (!restaurant) setRestaurant(restaurantInfo)
      const existing = prev.find(i => i._id === item._id)
      if (existing) return prev.map(i => i._id === item._id ? { ...i, quantity: i.quantity + quantity } : i)
      return [...prev, { ...item, quantity }]
    })
    setIsOpen(true)
  }, [restaurant])

  // Andere Restaurant -> neuen Warenkorb starten (gibt true zurück als Bestätigung)
  const switchRestaurant = useCallback((restaurantInfo) => {
    setRestaurant(restaurantInfo)
    setItems([])
  }, [])

  const updateQuantity = useCallback((id, qty) => {
    if (qty < 1) { removeItem(id); return }
    setItems(prev => prev.map(i => i._id === id ? { ...i, quantity: qty } : i))
  }, [])

  const removeItem = useCallback((id) => {
    setItems(prev => {
      const next = prev.filter(i => i._id !== id)
      if (next.length === 0) setRestaurant(null)
      return next
    })
  }, [])

  const clearCart = useCallback(() => {
    setIsOpen(false)
    setItems([]); setRestaurant(null)
    localStorage.removeItem('schnell_cart')
  }, [])

  const totalItems = items.reduce((s, i) => s + i.quantity, 0)
  const totalPrice = items.reduce((s, i) => s + i.price * i.quantity, 0)
  const deliveryFee = restaurant?.deliveryFee || 0
  const minOrder = restaurant?.minOrder || 0
  const canOrder = totalPrice >= minOrder

  return (
    <CartContext.Provider value={{
      items, restaurant, isOpen, totalItems, totalPrice,
      deliveryFee, minOrder, canOrder,
      setIsOpen, addItem, switchRestaurant,
      updateQuantity, removeItem, clearCart
    }}>
      {children}
    </CartContext.Provider>
  )
}
