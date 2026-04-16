// Checkout.jsx – Stripe Payment Element mit mode-Ansatz (kein Backend-Aufruf zum Initialisieren nötig)
// Google Pay, Apple Pay, PayPal, SEPA, Kreditkarte – alles in einem Element
import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useForm } from 'react-hook-form'
import { loadStripe } from '@stripe/stripe-js'
import { Elements, PaymentElement, useStripe, useElements } from '@stripe/react-stripe-js'
import { useCart } from '../hooks/useCart'
import { useAuth } from '../hooks/useAuth'
import { formatPrice } from '../utils/formatPrice'
import AddressSearch from '../components/ui/AddressSearch'
import api from '../services/api'
import toast from 'react-hot-toast'

// Stripe Public Key – direkt eingebaut, kein env-Parsing nötig
const STRIPE_PK = 'pk_test_51TH2MWPwdt99IIGKX17G8YCOFkxipuf8m0oCzGBphbBQlfroearlDIKSNZYNOz2qn0Hq3Zpq2nJj2Kb8YGgynMJC00W8ZNb5GA'
const stripePromise = loadStripe(STRIPE_PK)

// Stripe Appearance – passt zum SCHNELL-Design
const stripeAppearance = {
  theme: 'night',
  variables: {
    colorPrimary: '#FF5722',
    colorBackground: '#231810',
    colorText: '#FFF8F5',
    colorDanger: '#ef4444',
    colorTextSecondary: '#C4B5AC',
    colorTextPlaceholder: '#7A6860',
    fontFamily: '"Space Grotesk", system-ui, sans-serif',
    fontSizeBase: '14px',
    borderRadius: '12px',
  },
  rules: {
    '.Input': { backgroundColor: '#1A1108', border: '1px solid rgba(255,248,245,0.12)', color: '#FFF8F5' },
    '.Input:focus': { border: '1px solid rgba(255,87,34,0.6)', boxShadow: '0 0 0 3px rgba(255,87,34,0.15)' },
    '.Label': { color: '#C4B5AC', fontSize: '13px' },
    '.Tab': { backgroundColor: '#1A1108', border: '1px solid rgba(255,248,245,0.08)', color: '#C4B5AC' },
    '.Tab--selected': { backgroundColor: 'rgba(255,87,34,0.12)', border: '1px solid rgba(255,87,34,0.5)', color: '#FF8A65' },
    '.Tab:hover': { border: '1px solid rgba(255,87,34,0.35)' },
    '.Block': { backgroundColor: '#1A1108', border: '1px solid rgba(255,248,245,0.06)' },
    '.Error': { color: '#f87171' },
  },
}

// ── Inneres Stripe-Formular (hat Zugriff auf stripe/elements hooks) ─────────
function StripeForm({ total, addressData, onSuccess }) {
  const stripe = useStripe()
  const elements = useElements()
  const [processing, setProcessing] = useState(false)
  const [error, setError] = useState(null)

  const handlePay = async (e) => {
    e.preventDefault()
    if (!stripe || !elements) return
    setProcessing(true)
    setError(null)

    // 1. Elements validieren
    const { error: submitError } = await elements.submit()
    if (submitError) {
      setError(getGermanError(submitError))
      setProcessing(false)
      return
    }

    // 2. PaymentIntent im Backend erstellen
    let clientSecret
    try {
      const res = await api.post('/payment/create-intent', {
        amount: total,
        currency: 'eur',
      })
      clientSecret = res.clientSecret
    } catch (err) {
      setError('Server nicht erreichbar. Bitte stelle sicher dass das Backend läuft.')
      setProcessing(false)
      return
    }

    // 3. Stripe-Zahlung bestätigen
    const { error: payError, paymentIntent } = await stripe.confirmPayment({
      elements,
      clientSecret,
      redirect: 'if_required',
      confirmParams: { return_url: `${window.location.origin}/order/success` },
    })

    if (payError) {
      setError(getGermanError(payError))
      setProcessing(false)
      return
    }

    if (paymentIntent?.status === 'succeeded' || paymentIntent?.status === 'processing') {
      await onSuccess(paymentIntent.id)
    }
    setProcessing(false)
  }

  return (
    <form onSubmit={handlePay} className="space-y-4">
      <PaymentElement options={{
        layout: {
          type: 'tabs',
          defaultCollapsed: false,
          radios: false,
          spacedAccordionItems: false,
        },
        wallets: { applePay: 'auto', googlePay: 'auto' },
        defaultValues: { billingDetails: { name: addressData?.name || '' } },
        fields: { billingDetails: { name: 'auto' } },
      }} />

      {error && (
        <motion.div initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }}
          className="px-4 py-3 rounded-xl text-sm text-red-400 border border-red-500/20"
          style={{ background: 'rgba(239,68,68,0.08)' }}>
          ⚠️ {error}
        </motion.div>
      )}

      <button type="submit" disabled={!stripe || processing}
        className="w-full py-4 rounded-xl font-semibold text-base flex items-center justify-center gap-2 transition-all"
        style={{ background: processing ? 'rgba(255,87,34,0.5)' : '#FF5722', color: '#fff' }}>
        {processing
          ? <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Verarbeite Zahlung…</>
          : <>🔒 Jetzt bezahlen · {formatPrice(total)}</>
        }
      </button>
      <p className="text-[11px] text-warm/25 text-center">Verschlüsselt & sicher über Stripe · PCI DSS Level 1 zertifiziert</p>
    </form>
  )
}

// ── Haupt-Komponente ─────────────────────────────────────────────────────────
export default function Checkout() {
  const { items, restaurant, totalPrice, deliveryFee, clearCart } = useCart()
  const { user } = useAuth()
  const navigate = useNavigate()
  const total = totalPrice + deliveryFee

  const [step, setStep] = useState('address')
  const [addressData, setAddressData] = useState(null)
  const [selectedAddress, setSelectedAddress] = useState(() => {
    try { return JSON.parse(localStorage.getItem('schnell_address_full')) } catch { return null }
  })

  const { register, handleSubmit, setValue, getValues, formState: { errors } } = useForm({
    defaultValues: {
      name: user?.name || '',
      street: selectedAddress?.street || '',
      zip: selectedAddress?.zip || '',
      city: selectedAddress?.city || '',
      note: '',
    }
  })

  useEffect(() => { if (!items.length) navigate('/restaurants') }, [])

  // Adresse bestätigen → zu Zahlung
  const onAddressSubmit = (data) => {
    setAddressData(data)
    setStep('payment')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  // Nach Stripe-Zahlung → Bestellung im Backend anlegen
  const onPaymentSuccess = async (paymentIntentId) => {
    try {
      const addr = addressData || getValues()
      const { order } = await api.post('/payment/confirm', {
        paymentIntentId,
        restaurantId: restaurant._id,
        items: items.map(i => ({
          menuItem: i._id,
          name: i.name,
          price: i.price,
          emoji: i.emoji || '🍽️',
          quantity: i.quantity,
        })),
        deliveryAddress: {
          name: addr.name || user?.name || 'Gast',
          street: addr.street || selectedAddress?.street || '',
          zip: addr.zip || selectedAddress?.zip || '',
          city: addr.city || selectedAddress?.city || '',
        },
      })
      clearCart()
      toast.success('Bestellung erfolgreich! 🎉')
      navigate(`/order/${order._id}`)
    } catch (err) {
      toast.error(err.message || 'Bestellung konnte nicht gespeichert werden.')
    }
  }

  // Dev-Mode: Bestellung ohne Stripe
  const devOrder = async () => {
    try {
      const addr = getValues()
      const { order } = await api.post('/orders', {
        restaurant: restaurant._id,
        items: items.map(i => ({ menuItem: i._id, name: i.name, price: i.price, emoji: i.emoji || '🍽️', quantity: i.quantity })),
        deliveryAddress: {
          name: addr.name || 'Gast',
          street: addr.street || selectedAddress?.street || 'Musterstraße 1',
          zip: addr.zip || selectedAddress?.zip || '10115',
          city: addr.city || selectedAddress?.city || 'Berlin',
        },
        paymentMethod: 'cash',
        subtotal: totalPrice,
        deliveryFee,
        total,
      })
      clearCart()
      navigate(`/order/${order._id}`)
    } catch (err) { toast.error(err.message) }
  }

  if (!items.length) return null

  return (
    <div className="page-container py-10">
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>

        {/* Progress-Schritte */}
        <div className="flex items-center gap-3 mb-10">
          {['Adresse', 'Zahlung'].map((label, i) => {
            const active = (i === 0 && step === 'address') || (i === 1 && step === 'payment')
            const done = i === 0 && step === 'payment'
            return (
              <React.Fragment key={label}>
                <div className="flex items-center gap-2">
                  <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                    done ? 'bg-green-500 text-white' : active ? 'bg-brand text-white' : 'bg-white/10 text-warm/30'
                  }`}>{done ? '✓' : i + 1}</div>
                  <span className={`text-sm font-medium ${active ? 'text-warm' : done ? 'text-green-400' : 'text-warm/30'}`}>{label}</span>
                </div>
                {i < 1 && <div className={`flex-1 h-px ${done ? 'bg-green-500/40' : 'bg-white/10'}`} />}
              </React.Fragment>
            )
          })}
        </div>

        <div className="grid lg:grid-cols-[1fr_380px] gap-8">
          {/* Linke Seite */}
          <div>
            {/* SCHRITT 1: Adresse */}
            {step === 'address' && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                <h2 className="font-display text-xl font-bold text-warm mb-5">📍 Lieferadresse</h2>
                <form onSubmit={handleSubmit(onAddressSubmit)} className="space-y-4">

                  {/* Name */}
                  <div>
                    <label className="text-xs text-warm/40 mb-1.5 block">Name</label>
                    <input className={`input-base ${errors.name ? 'border-red-500/50' : ''}`}
                      placeholder="Max Mustermann"
                      {...register('name', { required: 'Name erforderlich' })} />
                    {errors.name && <p className="text-xs text-red-400 mt-1">{errors.name.message}</p>}
                  </div>

                  {/* Adresssuche */}
                  <div>
                    <label className="text-xs text-warm/40 mb-1.5 block">Adresse suchen</label>
                    <AddressSearch
                      placeholder="Straße, Hausnummer, Stadt…"
                      defaultValue={selectedAddress ? [selectedAddress.shortName, selectedAddress.city].filter(Boolean).join(', ') : ''}
                      onSelect={(r) => {
                        setSelectedAddress(r)
                        if (r) {
                          setValue('street', r.street || r.shortName || '')
                          setValue('zip', r.zip || '')
                          setValue('city', r.city || '')
                          localStorage.setItem('schnell_address_full', JSON.stringify(r))
                        }
                      }}
                    />
                    {selectedAddress && (
                      <div className="mt-2 px-3 py-2 rounded-lg text-xs text-green-400 flex items-center gap-2"
                        style={{ background: 'rgba(74,222,128,0.08)', border: '1px solid rgba(74,222,128,0.2)' }}>
                        ✅ {selectedAddress.street && `${selectedAddress.street}, `}{selectedAddress.zip} {selectedAddress.city}
                      </div>
                    )}
                  </div>

                  {/* Felder manuell */}
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs text-warm/40 mb-1.5 block">Straße & Nr.</label>
                      <input className="input-base" placeholder="Musterstraße 42" {...register('street')} />
                    </div>
                    <div>
                      <label className="text-xs text-warm/40 mb-1.5 block">PLZ</label>
                      <input className="input-base" placeholder="10115" {...register('zip')} />
                    </div>
                  </div>
                  <div>
                    <label className="text-xs text-warm/40 mb-1.5 block">Stadt</label>
                    <input className="input-base" placeholder="Berlin" {...register('city')} />
                  </div>
                  <div>
                    <label className="text-xs text-warm/40 mb-1.5 block">Anmerkung (optional)</label>
                    <input className="input-base" placeholder="z.B. 2. Etage, Klingel Müller" {...register('note')} />
                  </div>

                  <button type="submit" className="w-full py-3.5 rounded-xl font-semibold text-sm mt-2"
                    style={{ background: '#FF5722', color: '#fff' }}>
                    Weiter zur Zahlung →
                  </button>
                </form>
              </motion.div>
            )}

            {/* SCHRITT 2: Stripe Zahlung */}
            {step === 'payment' && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                <div className="flex items-center justify-between mb-5">
                  <h2 className="font-display text-xl font-bold text-warm">💳 Zahlungsmethode</h2>
                  <button onClick={() => setStep('address')} className="text-xs text-warm/40 hover:text-warm transition-colors">
                    ← Adresse ändern
                  </button>
                </div>

                {/* Hinweis: Methoden kommen direkt von Stripe */}
                <div className="mb-5 px-4 py-3 rounded-xl text-xs text-warm/50 flex items-start gap-2"
                  style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
                  <span className="text-base flex-shrink-0">💳</span>
                  <span>Wähle deine Zahlungsmethode aus den Tabs. PayPal & SEPA aktivierst du unter
                    <a href="https://dashboard.stripe.com/settings/payment_methods" target="_blank" rel="noopener"
                      className="text-brand hover:underline ml-1">Stripe Dashboard → Payment Methods</a>.
                    Apple/Google Pay funktioniert auf HTTPS-Domains automatisch.
                  </span>
                </div>

                {/* Stripe Elements – mode statt clientSecret */}
                <Elements
                  stripe={stripePromise}
                  options={{
                    mode: 'payment',
                    amount: Math.round(total * 100),
                    currency: 'eur',
                    appearance: stripeAppearance,
                    // Alle verfügbaren Methoden automatisch anzeigen
                    paymentMethodOrder: ['apple_pay', 'google_pay', 'paypal', 'card', 'sepa_debit'],
                  }}
                >
                  <StripeForm
                    total={total}
                    addressData={addressData}
                    onSuccess={onPaymentSuccess}
                  />
                </Elements>

                {/* Dev-Mode Fallback */}
                <div className="mt-4 pt-4 border-t border-white/[0.06] text-center">
                  <button onClick={devOrder} className="text-xs text-warm/30 hover:text-warm/50 transition-colors underline underline-offset-2">
                    Zum Testen: Bestellung ohne Zahlung aufgeben
                  </button>
                </div>
              </motion.div>
            )}
          </div>

          {/* Rechte Seite – Bestellzusammenfassung */}
          <div className="h-fit lg:sticky lg:top-24">
            <div className="rounded-2xl p-5" style={{ background: '#231810', border: '1px solid rgba(255,248,245,0.08)' }}>
              <h2 className="font-display font-bold text-warm mb-1">Bestellung</h2>
              {restaurant && <p className="text-xs text-warm/40 mb-4">{restaurant.name}</p>}

              <div className="space-y-2 mb-4">
                {items.map(item => (
                  <div key={item._id} className="flex justify-between text-sm">
                    <span className="text-warm/60">{item.emoji} {item.name} <span className="text-warm/30">×{item.quantity}</span></span>
                    <span className="text-warm">{formatPrice(item.price * item.quantity)}</span>
                  </div>
                ))}
              </div>

              <div className="border-t border-white/[0.06] pt-3 space-y-1.5 mb-4">
                <div className="flex justify-between text-sm text-warm/50">
                  <span>Zwischensumme</span><span>{formatPrice(totalPrice)}</span>
                </div>
                <div className="flex justify-between text-sm text-warm/50">
                  <span>Liefergebühr</span>
                  <span className={deliveryFee === 0 ? 'text-green-400' : ''}>
                    {deliveryFee === 0 ? 'Kostenlos 🎉' : formatPrice(deliveryFee)}
                  </span>
                </div>
                <div className="border-t border-white/[0.06] pt-2 flex justify-between font-bold">
                  <span className="font-display text-warm">Gesamt</span>
                  <span className="font-display text-xl" style={{ color: '#FF5722' }}>{formatPrice(total)}</span>
                </div>
              </div>

              <div className="space-y-1 border-t border-white/[0.06] pt-3">
                {['🔒 SSL-verschlüsselt via Stripe', '🛡️ PCI DSS Level 1', '✅ Käuferschutz'].map(b => (
                  <p key={b} className="text-[11px] text-warm/25">{b}</p>
                ))}
              </div>
            </div>
            <p className="text-center text-[10px] text-warm/20 mt-3">
              Zahlungsabwicklung durch <span className="text-warm/35">Stripe</span>
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  )
}

// Deutsche Fehlermeldungen
function getGermanError(error) {
  const map = {
    card_declined: 'Karte abgelehnt – bitte andere Karte verwenden.',
    insufficient_funds: 'Nicht genügend Guthaben.',
    expired_card: 'Karte ist abgelaufen.',
    incorrect_cvc: 'Ungültiger CVV/CVC-Code.',
    processing_error: 'Verarbeitungsfehler – bitte erneut versuchen.',
    invalid_number: 'Ungültige Kartennummer.',
    require_payment_method: 'Bitte eine Zahlungsmethode auswählen.',
  }
  return map[error?.code] || error?.message || 'Zahlung fehlgeschlagen – bitte erneut versuchen.'
}
