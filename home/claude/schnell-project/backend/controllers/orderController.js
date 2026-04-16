// orderController.js: Bestellung aufgeben, verfolgen und verwalten
import Order from '../models/Order.js'
import Restaurant from '../models/Restaurant.js'
import { sendEmail } from '../utils/emailService.js'
import { logger } from '../utils/logger.js'

// ── Neue Bestellung aufgeben ──────────────────────────────────────────────
export const createOrder = async (req, res, next) => {
  try {
    const { restaurant: restaurantId, items, deliveryAddress, paymentMethod, customerNote } = req.body

    const restaurant = await Restaurant.findOne({ _id: restaurantId, isActive: true, isOpen: true })
    if (!restaurant) return res.status(404).json({ message: 'Restaurant nicht gefunden oder geschlossen.' })

    // Preise aus DB verifizieren (verhindert Preismanipulation)
    let subtotal = 0
    const verifiedItems = []

    for (const orderItem of items) {
      let found = null
      for (const section of restaurant.menu) {
        found = section.items.find(i => i._id.toString() === orderItem.menuItem)
        if (found) break
      }
      if (!found || !found.isAvailable) {
        return res.status(400).json({ message: `Gericht nicht verfügbar: ${orderItem.name}` })
      }
      subtotal += found.price * orderItem.quantity
      verifiedItems.push({
        menuItem: found._id,
        name: found.name,
        price: found.price,
        emoji: found.emoji || '🍽️',
        quantity: orderItem.quantity,
      })
    }

    // Mindestbestellwert prüfen
    if (subtotal < restaurant.minOrder) {
      return res.status(400).json({ message: `Mindestbestellwert von ${restaurant.minOrder.toFixed(2)} € nicht erreicht.` })
    }

    const deliveryFee = restaurant.deliveryFee || 0
    const total = subtotal + deliveryFee

    const order = await Order.create({
      user: req.user._id,
      restaurant: restaurant._id,
      restaurantName: restaurant.name,
      items: verifiedItems,
      deliveryAddress,
      paymentMethod: paymentMethod || 'card',
      subtotal: Math.round(subtotal * 100) / 100,
      deliveryFee,
      total: Math.round(total * 100) / 100,
      estimatedDelivery: restaurant.deliveryTime,
      customerNote,
    })

    // Bestellbestätigung per E-Mail
    await sendEmail({
      to: req.user.email,
      subject: `SCHNELL – Bestellung #${order._id.toString().slice(-8).toUpperCase()} bestätigt`,
      html: `
        <div style="font-family:sans-serif;max-width:500px;margin:0 auto;background:#1A1108;color:#FFF8F5;padding:32px;border-radius:12px;">
          <h1 style="font-size:24px;margin-bottom:4px;">SCHNELL⚡</h1>
          <p style="color:#7A6860;margin-bottom:24px;">Deine Bestellung wurde bestätigt!</p>
          <p>Hallo ${req.user.name}, wir haben deine Bestellung bei <strong>${restaurant.name}</strong> erhalten.</p>
          <div style="background:#231810;border-radius:8px;padding:16px;margin:16px 0;">
            ${verifiedItems.map(i => `<div style="display:flex;justify-content:space-between;margin-bottom:6px;"><span>${i.emoji} ${i.name} ×${i.quantity}</span><span>${(i.price * i.quantity).toFixed(2)} €</span></div>`).join('')}
            <hr style="border-color:#333;margin:12px 0;"/>
            <div style="display:flex;justify-content:space-between;font-weight:bold;"><span>Gesamt</span><span style="color:#FF5722;">${total.toFixed(2)} €</span></div>
          </div>
          <p style="color:#7A6860;font-size:13px;">Geschätzte Lieferzeit: ${restaurant.deliveryTime} Minuten</p>
        </div>
      `,
    }).catch(err => logger(`E-Mail-Fehler: ${err.message}`, 'warn'))

    logger(`Neue Bestellung: ${order._id} – ${restaurant.name} – ${total.toFixed(2)}€`)
    res.status(201).json({ order })
  } catch (err) { next(err) }
}

// ── Eigene Bestellungen abrufen ───────────────────────────────────────────
export const getMyOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({ user: req.user._id })
      .populate('restaurant', 'name image')
      .sort({ createdAt: -1 })
    res.json({ orders })
  } catch (err) { next(err) }
}

// ── Einzelne Bestellung per ID ────────────────────────────────────────────
export const getOrderById = async (req, res, next) => {
  try {
    const order = await Order.findOne({ _id: req.params.id, user: req.user._id })
      .populate('restaurant', 'name image deliveryTime')
    if (!order) return res.status(404).json({ message: 'Bestellung nicht gefunden.' })
    res.json({ order })
  } catch (err) { next(err) }
}

// ── Alle Bestellungen (Admin) ─────────────────────────────────────────────
export const getAllOrders = async (req, res, next) => {
  try {
    const { status, page = 1, limit = 20 } = req.query
    const query = status ? { status } : {}
    const [orders, total] = await Promise.all([
      Order.find(query)
        .populate('user', 'name email')
        .populate('restaurant', 'name')
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(Number(limit))
        .lean(),
      Order.countDocuments(query),
    ])
    res.json({ orders, total, page: Number(page), pages: Math.ceil(total / limit) })
  } catch (err) { next(err) }
}

// ── Bestellstatus ändern (Admin) ──────────────────────────────────────────
export const updateOrderStatus = async (req, res, next) => {
  try {
    const { status } = req.body
    const validStatuses = ['pending', 'confirmed', 'preparing', 'ontheway', 'delivered', 'cancelled']
    if (!validStatuses.includes(status))
      return res.status(400).json({ message: 'Ungültiger Status.' })

    const order = await Order.findByIdAndUpdate(req.params.id, { status }, { new: true })
      .populate('user', 'name email')
    if (!order) return res.status(404).json({ message: 'Bestellung nicht gefunden.' })

    logger(`Bestellstatus: ${order._id} → ${status}`)
    res.json({ order, message: `Status: ${status}` })
  } catch (err) { next(err) }
}
