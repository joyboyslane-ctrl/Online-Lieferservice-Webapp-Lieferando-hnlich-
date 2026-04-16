// useAuth: Custom Hook für Auth-Context
import { useContext } from 'react'
import { AuthContext } from '../context/AuthContext'
export const useAuth = () => {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth muss innerhalb von AuthProvider verwendet werden')
  return ctx
}
