// adminController.js: Dashboard-Statistiken, Benutzer- und Restaurantverwaltung
import Order from '../models/Order.js'
import User from '../models/User.js'
import Restaurant from '../models/Restaurant.js'
import { logger } from '../utils/logger.js'

// ── Dashboard-Statistiken ─────────────────────────────────────────────────
export const getDashboardStats = async (req, res, next) => {
  try {
    const now = new Date()
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1)

    const [totalOrders, ordersThisMonth, totalUsers, totalRestaurants, revenueResult, recentOrders, ordersByStatus] = await Promise.all([
      Order.countDocuments(),
      Order.countDocuments({ createdAt: { $gte: startOfMonth } }),
      User.countDocuments({ role: 'user', isActive: true }),
      Restaurant.countDocuments({ isActive: true }),
      Order.aggregate([
        { $match: { status: { $in: ['delivered'] } } },
        { $group: { _id: null, total: { $sum: '$total' } } },
      ]),
      Order.find().populate('user', 'name email').populate('restaurant', 'name').sort({ createdAt: -1 }).limit(5).lean(),
      Order.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
    ])

    res.json({
      stats: { totalOrders, ordersThisMonth, totalUsers, totalRestaurants, revenue: revenueResult[0]?.total || 0 },
      recentOrders,
      ordersByStatus,
    })
  } catch (err) { next(err) }
}

// ── Alle User abrufen (Admin) ─────────────────────────────────────────────
export const getAllUsers = async (req, res, next) => {
  try {
    const { page = 1, limit = 20 } = req.query
    const [users, total] = await Promise.all([
      User.find({ isActive: true }).select('-password').sort({ createdAt: -1 }).skip((page - 1) * limit).limit(Number(limit)).lean(),
      User.countDocuments({ isActive: true }),
    ])
    res.json({ users, total })
  } catch (err) { next(err) }
}

// ── Bestellstatus ändern (Admin) – wird auch in orderController verwendet
export const updateOrderStatus = async (req, res, next) => {
  try {
    const { status } = req.body
    const order = await Order.findByIdAndUpdate(req.params.id, { status }, { new: true }).populate('user', 'name email')
    if (!order) return res.status(404).json({ message: 'Bestellung nicht gefunden.' })
    logger(`Admin Bestellstatus: ${order._id} → ${status}`)
    res.json({ order })
  } catch (err) { next(err) }
}
