// Auth-Context: verwaltet Login-Status, Token und alle Auth-Aktionen
import React, { createContext, useState, useEffect, useCallback } from 'react'
import { authService } from '../services/authService'

export const AuthContext = createContext(null)

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [token, setToken] = useState(() => localStorage.getItem('accessToken'))
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const initAuth = async () => {
      const savedToken = localStorage.getItem('accessToken')
      if (savedToken) {
        try {
          const userData = await authService.getMe(savedToken)
          setUser(userData?.user || userData)
          setToken(savedToken)
        } catch {
          try {
            const newToken = await authService.refreshToken()
            if (newToken) {
              const userData = await authService.getMe(newToken)
              setUser(userData?.user || userData)
              setToken(newToken)
              localStorage.setItem('accessToken', newToken)
            }
          } catch { logout() }
        }
      }
      setLoading(false)
    }
    initAuth()
  }, [])

  const register = useCallback(async (name, email, password) => {
    const res = await authService.register(name, email, password)
    const newUser = res?.user || res
    const newToken = res?.token
    if (newToken) {
      setUser(newUser); setToken(newToken)
      localStorage.setItem('accessToken', newToken)
    }
    return newUser
  }, [])

  const login = useCallback(async (email, password) => {
    const result = await authService.login(email, password)
    if (result.requires2FA) return { requires2FA: true, userId: result.userId }
    const userData = result?.user || result
    const tokenData = result?.token
    if (tokenData) {
      setUser(userData); setToken(tokenData)
      localStorage.setItem('accessToken', tokenData)
    }
    return { requires2FA: false }
  }, [])

  const verify2FA = useCallback(async (userId, code) => {
    const { user: v, token: t } = await authService.verify2FA(userId, code)
    setUser(v); setToken(t)
    localStorage.setItem('accessToken', t)
    return v
  }, [])

  const logout = useCallback(() => {
    setUser(null); setToken(null)
    localStorage.removeItem('accessToken')
    authService.logout().catch(() => {})
  }, [])

  const refreshUser = useCallback(async () => {
    if (token) { const u = await authService.getMe(token); setUser(u) }
  }, [token])

  return (
    <AuthContext.Provider value={{
      user, token, loading,
      isAuthenticated: !!user,
      isAdmin: user?.role === 'admin',
      register, login, verify2FA, logout, refreshUser, setUser
    }}>
      {children}
    </AuthContext.Provider>
  )
}
