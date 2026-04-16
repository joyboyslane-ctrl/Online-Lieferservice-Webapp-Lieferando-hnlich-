// paymentRoutes.js: Stripe-Zahlungsrouten – Payment Intent, Bestätigung, Webhook, Refund
import express from 'express'
import { protect, adminOnly, optionalAuth } from '../middleware/authMiddleware.js'
import {
  createPaymentIntent,
  confirmPaymentAndCreateOrder,
  handleStripeWebhook,
  refundOrder,
} from '../controllers/paymentController.js'

const router = express.Router()

// Stripe Webhook – braucht raw body (MUSS vor express.json() kommen → in server.js registriert)
// Diese Route ist ÖFFENTLICH (Stripe sendet Webhook-Requests ohne Token)
router.post('/webhook', express.raw({ type: 'application/json' }), handleStripeWebhook)

// Payment Intent erstellen (eingeloggt)
router.post('/create-intent', optionalAuth, createPaymentIntent)

// Bestellung nach erfolgreicher Zahlung anlegen (eingeloggt)
router.post('/confirm', optionalAuth, confirmPaymentAndCreateOrder)

// Rückerstattung (Admin only)
router.post('/refund/:id', protect, adminOnly, refundOrder)

export default router
