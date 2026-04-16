// Register: Registrierungsseite mit DSGVO-Checkbox
import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useForm } from 'react-hook-form'
import { useAuth } from '../hooks/useAuth'
import toast from 'react-hot-toast'

export default function Register() {
  const { register: registerUser } = useAuth()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const { register, handleSubmit, watch, formState: { errors } } = useForm()

  const onSubmit = async ({ name, email, password, gdpr }) => {
    if (!gdpr) { toast.error('Bitte stimme der Datenschutzerklärung zu'); return }
    setLoading(true)
    try {
      await registerUser(name, email, password)
      localStorage.setItem('schnell_gdpr', JSON.stringify({ accepted: true, date: new Date().toISOString(), version: '1.0' }))
      toast.success('Willkommen bei SCHNELL! 🍕')
      navigate('/')
    } catch (err) { toast.error(err.message || 'Registrierung fehlgeschlagen') }
    finally { setLoading(false) }
  }

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-6 py-12">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-sm">
        <Link to="/" className="font-display text-2xl font-bold mb-8 block"><span className="text-gradient-brand">SCHNELL</span><span className="text-warm/20">⚡</span></Link>
        <h1 className="font-display text-3xl font-bold text-warm mb-1">Konto erstellen</h1>
        <p className="text-sm text-warm/40 mb-8">Bereits registriert? <Link to="/login" className="text-brand hover:underline">Anmelden</Link></p>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {[
            { label: 'Name', key: 'name', type: 'text', placeholder: 'Max Mustermann', rules: { required: true, minLength: 2 } },
            { label: 'E-Mail', key: 'email', type: 'email', placeholder: 'deine@email.de', rules: { required: true, pattern: /^\S+@\S+\.\S+$/i } },
            { label: 'Passwort', key: 'password', type: 'password', placeholder: 'Min. 8 Zeichen', rules: { required: true, minLength: 8, pattern: /^(?=.*[A-Z])(?=.*\d).+$/ } },
            { label: 'Passwort bestätigen', key: 'confirm', type: 'password', placeholder: '••••••••', rules: { required: true, validate: v => v === watch('password') || 'Stimmt nicht überein' } },
          ].map(f => (
            <div key={f.key}>
              <label className="text-xs text-warm/40 mb-1.5 block">{f.label}</label>
              <input type={f.type} className={`input-base ${errors[f.key] ? 'border-red-500/50' : ''}`} placeholder={f.placeholder} {...register(f.key, f.rules)} />
              {errors[f.key] && <p className="text-red-400 text-xs mt-1">{errors[f.key].message || 'Pflichtfeld'}</p>}
            </div>
          ))}

          <label className="flex items-start gap-2.5 cursor-pointer group mt-2">
            <div className="relative mt-0.5 flex-shrink-0">
              <input type="checkbox" className="sr-only" {...register('gdpr', { required: true })} />
              <div className={`w-4 h-4 rounded border-2 flex items-center justify-center transition-all ${watch('gdpr') ? 'bg-brand border-brand' : 'border-white/30 group-hover:border-brand/50'}`}>
                {watch('gdpr') && <svg width="9" height="9" viewBox="0 0 12 12" fill="none"><polyline points="2,6 5,9 10,3" stroke="white" strokeWidth="1.5" strokeLinecap="round"/></svg>}
              </div>
            </div>
            <span className="text-xs text-warm/40 leading-relaxed">
              Ich akzeptiere die <Link to="/datenschutz" target="_blank" className="text-brand hover:underline">Datenschutzerklärung</Link> *
            </span>
          </label>

          <button type="submit" disabled={loading} className="btn-primary w-full py-3.5 flex items-center justify-center gap-2 mt-2">
            {loading ? <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />Erstelle Konto…</> : 'Konto erstellen 🍕'}
          </button>
        </form>
      </motion.div>
    </div>
  )
}
