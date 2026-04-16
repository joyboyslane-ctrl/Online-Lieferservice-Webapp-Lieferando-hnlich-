// paymentController.js: Stripe-Integration für Google Pay, Apple Pay, PayPal und SEPA-Lastschrift
import Stripe from 'stripe'
import Order from '../models/Order.js'
import Restaurant from '../models/Restaurant.js'
import { sendEmail } from '../utils/emailService.js'
import { logger } from '../utils/logger.js'

// Stripe-Instanz mit API-Key aus .env
// Stripe Key – aus .env oder direkt als Fallback
const STRIPE_SK = process.env.STRIPE_SECRET_KEY || 'sk_test_51TH2MWPwdt99IIGKRAZCr7rWVirHMQiYmiSpl0NlqUER7Szju5SAsWnLEIxbCQCksbdMTfh9bxVxkcrtBS3rpYlP00drf00p33'
const stripe = new Stripe(STRIPE_SK)

// ── Payment Intent erstellen ──────────────────────────────────────────────
// Wird aufgerufen BEVOR der Checkout abgeschlossen wird
// Gibt einen client_secret zurück, den das Frontend für Stripe Elements braucht
export const createPaymentIntent = async (req, res, next) => {
  try {
    const { amount, currency = 'eur', restaurantId, metadata = {} } = req.body

    if (!amount || amount < 0.50) {  // Stripe minimum: 0.50€
      return res.status(400).json({ message: 'Ungültiger Betrag (Minimum: 0,50 €).' })
    }

    // Payment Intent bei Stripe anlegen
    // Stripe zeigt automatisch alle verfügbaren Zahlungsmethoden
    // (Apple Pay, Google Pay, PayPal, SEPA) basierend auf Browser/Region
    const paymentIntent = await stripe.paymentIntents.create({
      amount: Math.round(amount * 100),   // Stripe rechnet in Cent
      currency,
      // Alle Zahlungsmethoden die im Stripe-Dashboard aktiviert sind
      automatic_payment_methods: {
        enabled: true,
        allow_redirects: 'never',  // Kein Redirect für Karte/SEPA nötig
      },
      metadata: {
        userId: req.user?._id?.toString() || 'guest',
        restaurantId: restaurantId || '',
        userEmail: req.user?.email || '',
        ...metadata,
      },
      // Beschreibung auf Kontoauszug (SEPA/Kreditkarte)
      statement_descriptor_suffix: 'SCHNELL',
      receipt_email: req.user?.email,
    })

    logger(`PaymentIntent erstellt: ${paymentIntent.id} – ${(amount).toFixed(2)}€`)

    res.json({
      clientSecret: paymentIntent.client_secret,
      paymentIntentId: paymentIntent.id,
    })
  } catch (err) {
    if (err.type?.startsWith('Stripe')) {
      return res.status(400).json({ message: `Stripe-Fehler: ${err.message}` })
    }
    next(err)
  }
}

// ── Zahlung bestätigen und Bestellung anlegen ─────────────────────────────
// Wird aufgerufen NACHDEM Stripe die Zahlung erfolgreich verarbeitet hat
export const confirmPaymentAndCreateOrder = async (req, res, next) => {
  try {
    const {
      paymentIntentId,
      restaurantId,
      items,
      deliveryAddress,
      customerNote,
    } = req.body

    // Payment Intent bei Stripe verifizieren (verhindert Manipulation)
    const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId)

    if (paymentIntent.status !== 'succeeded') {
      return res.status(400).json({
        message: `Zahlung nicht abgeschlossen. Status: ${paymentIntent.status}`
      })
    }

    // Sicherstellen dass der Payment Intent dem eingeloggten User gehört
    if (req.user && paymentIntent.metadata.userId !== 'guest' && paymentIntent.metadata.userId !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Zugriff verweigert.' })
    }

    // Restaurant laden
    const restaurant = await Restaurant.findById(restaurantId)
    if (!restaurant) {
      return res.status(404).json({ message: 'Restaurant nicht gefunden.' })
    }

    // Gesamtbetrag aus dem verifizierten Payment Intent (in Euro umrechnen)
    const total = paymentIntent.amount / 100
    const deliveryFee = restaurant.deliveryFee || 0
    const subtotal = total - deliveryFee

    // Zahlungsmethode aus Stripe auslesen
    const paymentMethod = getPaymentMethodLabel(paymentIntent.payment_method_types?.[0])

    // Bestellung in DB anlegen
    const order = await Order.create({
      user: req.user?._id,
      restaurant: restaurant._id,
      restaurantName: restaurant.name,
      items,
      deliveryAddress,
      paymentMethod,
      stripePaymentIntentId: paymentIntent.id,  // Für Rückerstattungen
      subtotal: Math.round(subtotal * 100) / 100,
      deliveryFee,
      total: Math.round(total * 100) / 100,
      estimatedDelivery: restaurant.deliveryTime,
      customerNote,
      status: 'confirmed',  // Bereits bezahlt → direkt confirmed
    })

    // Bestellbestätigung per E-Mail
    if (req.user?.email) await sendEmail({
      to: req.user.email,
      subject: `SCHNELL – Bestellung #${order._id.toString().slice(-8).toUpperCase()} bestätigt ✅`,
      html: buildOrderConfirmationEmail(order, req.user.name, restaurant.name, paymentMethod),
    }).catch(err => logger(`E-Mail-Fehler: ${err.message}`, 'warn'))


    logger(`Bestellung bestätigt: ${order._id} – ${restaurant.name} – ${total.toFixed(2)}€ via ${paymentMethod}`)
    res.status(201).json({ order })
  } catch (err) {
    if (err.type?.startsWith('Stripe')) {
      return res.status(400).json({ message: `Stripe-Fehler: ${err.message}` })
    }
    next(err)
  }
}

// ── Stripe Webhook (optional für Produktionsumgebung) ─────────────────────
// Verarbeitet asynchrone Events von Stripe (z.B. SEPA-Lastschrift dauert 2-3 Tage)
export const handleStripeWebhook = async (req, res, next) => {
  const sig = req.headers['stripe-signature']
  let event

  try {
    // Webhook-Signatur prüfen (Sicherheit – verhindert gefälschte Webhooks)
    event = stripe.webhooks.constructEvent(
      req.body,   // Raw Body (nicht geparst!)
      sig,
      process.env.STRIPE_WEBHOOK_SECRET
    )
  } catch (err) {
    logger(`Webhook-Signatur ungültig: ${err.message}`, 'error')
    return res.status(400).json({ message: `Webhook-Fehler: ${err.message}` })
  }

  // Event-Typen verarbeiten
  switch (event.type) {
    // Zahlung erfolgreich (relevant für SEPA-Lastschrift)
    case 'payment_intent.succeeded': {
      const pi = event.data.object
      logger(`Webhook: Zahlung erfolgreich – ${pi.id}`)
      // Bestellung auf 'confirmed' setzen falls noch 'pending'
      await Order.findOneAndUpdate(
        { stripePaymentIntentId: pi.id, status: 'pending' },
        { status: 'confirmed' }
      )
      break
    }

    // Zahlung fehlgeschlagen
    case 'payment_intent.payment_failed': {
      const pi = event.data.object
      logger(`Webhook: Zahlung fehlgeschlagen – ${pi.id}`, 'warn')
      await Order.findOneAndUpdate(
        { stripePaymentIntentId: pi.id },
        { status: 'cancelled', cancellationReason: 'Zahlung fehlgeschlagen' }
      )
      break
    }

    // SEPA-Lastschrift: Rückbuchung
    case 'charge.refunded': {
      const charge = event.data.object
      logger(`Webhook: Rückbuchung – ${charge.payment_intent}`, 'warn')
      break
    }

    default:
      logger(`Webhook: Unbekanntes Event – ${event.type}`)
  }

  res.json({ received: true })
}

// ── Rückerstattung (Admin) ────────────────────────────────────────────────
export const refundOrder = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id)
    if (!order) return res.status(404).json({ message: 'Bestellung nicht gefunden.' })
    if (!order.stripePaymentIntentId) {
      return res.status(400).json({ message: 'Kein Stripe Payment Intent für diese Bestellung.' })
    }

    // Rückerstattung bei Stripe anlegen
    const refund = await stripe.refunds.create({
      payment_intent: order.stripePaymentIntentId,
      reason: 'requested_by_customer',
    })

    await Order.findByIdAndUpdate(order._id, { status: 'cancelled', cancellationReason: 'Rückerstattung' })

    logger(`Rückerstattung: ${refund.id} für Bestellung ${order._id}`)
    res.json({ message: 'Rückerstattung erfolgreich.', refundId: refund.id })
  } catch (err) {
    if (err.type?.startsWith('Stripe')) {
      return res.status(400).json({ message: `Stripe-Fehler: ${err.message}` })
    }
    next(err)
  }
}

// ── Hilfsfunktionen ───────────────────────────────────────────────────────

/** Normalisiert Stripe-Zahlungsmethoden auf gültige Enum-Werte */
const getPaymentMethodLabel = (type) => {
  if (!type) return 'card'
  const t = type.toLowerCase()
  if (t.includes('paypal')) return 'paypal'
  if (t.includes('sepa')) return 'sepa_debit'
  if (t.includes('apple')) return 'apple_pay'
  if (t.includes('google')) return 'google_pay'
  if (t.includes('cash')) return 'cash'
  return 'card'  // default: Kreditkarte
}

/** HTML-Template für Bestellbestätigung */
const buildOrderConfirmationEmail = (order, userName, restaurantName, paymentMethod) => `
<div style="font-family:sans-serif;max-width:540px;margin:0 auto;background:#1A1108;color:#FFF8F5;padding:32px;border-radius:16px;">
  <h1 style="font-size:28px;margin-bottom:4px;color:#FF5722;">SCHNELL⚡</h1>
  <p style="color:#7A6860;margin-bottom:24px;font-size:14px;">Deine Bestellung wurde bestätigt</p>

  <p style="margin-bottom:8px;">Hallo <strong>${userName}</strong>,</p>
  <p style="color:#C4B5AC;font-size:14px;margin-bottom:20px;">
    Deine Bestellung bei <strong style="color:#FFF8F5;">${restaurantName}</strong> wird jetzt zubereitet.
  </p>

  <div style="background:#231810;border-radius:12px;padding:20px;margin-bottom:20px;">
    <div style="display:flex;justify-content:space-between;margin-bottom:12px;">
      <span style="color:#7A6860;font-size:13px;">Bestellnummer</span>
      <span style="font-weight:bold;">#${order._id.toString().slice(-8).toUpperCase()}</span>
    </div>
    <div style="display:flex;justify-content:space-between;margin-bottom:12px;">
      <span style="color:#7A6860;font-size:13px;">Zahlungsart</span>
      <span>${paymentMethod}</span>
    </div>
    <div style="display:flex;justify-content:space-between;">
      <span style="color:#7A6860;font-size:13px;">Lieferzeit</span>
      <span>ca. ${order.estimatedDelivery} Minuten</span>
    </div>
  </div>

  <div style="background:#231810;border-radius:12px;padding:20px;margin-bottom:20px;">
    ${order.items.map(i => `
      <div style="display:flex;justify-content:space-between;margin-bottom:8px;font-size:14px;">
        <span>${i.emoji || '🍽️'} ${i.name} ×${i.quantity}</span>
        <span>${(i.price * i.quantity).toFixed(2)} €</span>
      </div>
    `).join('')}
    <hr style="border-color:#3a2a20;margin:12px 0;"/>
    <div style="display:flex;justify-content:space-between;font-weight:bold;">
      <span>Gesamt</span>
      <span style="color:#FF5722;">${order.total.toFixed(2)} €</span>
    </div>
  </div>

  <p style="color:#7A6860;font-size:13px;text-align:center;">
    Fragen? support@schnell.de
  </p>
</div>
`
