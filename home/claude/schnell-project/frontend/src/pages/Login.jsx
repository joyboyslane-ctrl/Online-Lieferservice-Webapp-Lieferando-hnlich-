// Login: Anmeldeseite
import React, { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useForm } from 'react-hook-form'
import { useAuth } from '../hooks/useAuth'
import toast from 'react-hot-toast'

export default function Login() {
  const { login, verify2FA } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const from = location.state?.from?.pathname || '/'
  const [step, setStep] = useState('login')
  const [loading, setLoading] = useState(false)
  const [pendingUserId, setPendingUserId] = useState(null)
  const { register, handleSubmit, formState: { errors } } = useForm()
  const { register: r2, handleSubmit: h2 } = useForm()

  const onLogin = async ({ email, password }) => {
    setLoading(true)
    try {
      const result = await login(email, password)
      if (result.requires2FA) { setPendingUserId(result.userId); setStep('2fa') }
      else { toast.success('Willkommen zurück! 🍕'); navigate(from, { replace: true }) }
    } catch (err) { toast.error(err.message || 'Login fehlgeschlagen') }
    finally { setLoading(false) }
  }

  const on2FA = async ({ code }) => {
    setLoading(true)
    try {
      await verify2FA(pendingUserId, code.replace(/\s/g, ''))
      toast.success('Angemeldet! 🎉')
      navigate(from, { replace: true })
    } catch (err) { toast.error(err.message || 'Ungültiger Code') }
    finally { setLoading(false) }
  }

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-6 py-12">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-sm">
        <Link to="/" className="font-display text-2xl font-bold mb-8 block"><span className="text-gradient-brand">SCHNELL</span><span className="text-warm/20">⚡</span></Link>

        {step === 'login' ? (
          <>
            <h1 className="font-display text-3xl font-bold text-warm mb-1">Anmelden</h1>
            <p className="text-sm text-warm/40 mb-8">Neu hier? <Link to="/register" className="text-brand hover:underline">Registrieren</Link></p>
            <form onSubmit={handleSubmit(onLogin)} className="space-y-4">
              <div>
                <label className="text-xs text-warm/40 mb-1.5 block">E-Mail</label>
                <input type="email" className={`input-base ${errors.email ? 'border-red-500/50' : ''}`} placeholder="deine@email.de"
                  {...register('email', { required: true, pattern: /^\S+@\S+$/i })} />
              </div>
              <div>
                <div className="flex justify-between mb-1.5">
                  <label className="text-xs text-warm/40">Passwort</label>
                  <span className="text-xs text-warm/30 hover:text-warm cursor-pointer">Vergessen?</span>
                </div>
                <input type="password" className="input-base" placeholder="••••••••"
                  {...register('password', { required: true })} />
              </div>
              <button type="submit" disabled={loading} className="btn-primary w-full py-3.5 flex items-center justify-center gap-2">
                {loading ? <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />Anmelden…</> : 'Anmelden'}
              </button>
            </form>
          </>
        ) : (
          <motion.div initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }}>
            <div className="w-12 h-12 rounded-2xl flex items-center justify-center text-2xl mb-5" style={{ background: 'rgba(255,87,34,0.15)' }}>🔐</div>
            <h1 className="font-display text-2xl font-bold text-warm mb-2">2FA-Code eingeben</h1>
            <p className="text-sm text-warm/40 mb-6">6-stelliger Code aus deiner Authenticator-App</p>
            <form onSubmit={h2(on2FA)} className="space-y-4">
              <input type="text" maxLength={6} placeholder="000000" className="input-base text-center text-2xl tracking-[0.4em] font-mono"
                {...r2('code', { required: true, pattern: /^\d{6}$/ })} />
              <button type="submit" disabled={loading} className="btn-primary w-full py-3.5">Bestätigen</button>
              <button type="button" onClick={() => setStep('login')} className="w-full text-xs text-warm/30 hover:text-warm/60 transition-colors text-center">← Zurück</button>
            </form>
          </motion.div>
        )}
      </motion.div>
    </div>
  )
}
