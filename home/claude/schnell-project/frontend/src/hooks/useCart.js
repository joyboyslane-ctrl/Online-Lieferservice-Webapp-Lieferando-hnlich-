// useCart: Custom Hook für Warenkorb-Context
import { useContext } from 'react'
import { CartContext } from '../context/CartContext'
export const useCart = () => {
  const ctx = useContext(CartContext)
  if (!ctx) throw new Error('useCart muss innerhalb von CartProvider verwendet werden')
  return ctx
}
