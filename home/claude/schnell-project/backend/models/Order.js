// Order.js: Bestell-Model mit Restaurant, Artikeln, Lieferadresse und Echtzeit-Status
import mongoose from 'mongoose'

const orderItemSchema = new mongoose.Schema({
  menuItem: { type: mongoose.Schema.Types.ObjectId },   // Referenz zum Menü-Item
  name: { type: String, required: true },               // Snapshot Name bei Bestellung
  price: { type: Number, required: true },              // Snapshot Preis bei Bestellung
  emoji: { type: String, default: '🍽️' },
  quantity: { type: Number, required: true, min: 1 },
})

const orderSchema = new mongoose.Schema({
  // Besteller
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: false },
  // Restaurant
  restaurant: { type: mongoose.Schema.Types.ObjectId, ref: 'Restaurant', required: true },
  restaurantName: { type: String },                     // Snapshot für Bestellhistorie

  // Bestellte Artikel
  items: { type: [orderItemSchema], required: true },

  // Lieferadresse (Snapshot bei Bestellung)
  deliveryAddress: {
    name: { type: String, required: true },
    street: { type: String, default: '' },
    city: { type: String, required: true },
    zip: { type: String, required: true },
  },

  // Zahlungsmethode
  paymentMethod: {
    type: String,
    enum: ['card', 'paypal', 'cash', 'sepa_debit', 'apple_pay', 'google_pay', 'Kreditkarte', 'PayPal', 'SEPA-Lastschrift', 'Apple Pay', 'Google Pay', 'Online-Zahlung'],
    default: 'card',
  },

  // Preise
  subtotal: { type: Number, required: true },
  deliveryFee: { type: Number, default: 0 },
  total: { type: Number, required: true },

  // Lieferstatus (Echtzeit-Tracking)
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'preparing', 'ontheway', 'delivered', 'cancelled'],
    default: 'pending',
  },

  // Geschätzte Lieferzeit in Minuten
  estimatedDelivery: { type: Number, default: 30 },

  // Stornierungsgrund
  cancellationReason: String,

  // Notiz des Kunden
  customerNote: String,
  // Stripe Payment Intent ID für Rückerstattungen
  stripePaymentIntentId: { type: String, select: false },
}, { timestamps: true })

orderSchema.index({ user: 1, createdAt: -1 })
orderSchema.index({ restaurant: 1, status: 1 })
orderSchema.index({ status: 1 })

export default mongoose.model('Order', orderSchema)
