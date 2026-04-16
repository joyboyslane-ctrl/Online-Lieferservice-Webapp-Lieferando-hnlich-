// adminRoutes.js: Admin-only Endpunkte für Dashboard, Bestellungen und User
import express from 'express'
import { protect, adminOnly } from '../middleware/authMiddleware.js'
import { getDashboardStats, getAllUsers, updateOrderStatus } from '../controllers/adminController.js'
import { getAllOrders } from '../controllers/orderController.js'

const router = express.Router()
router.use(protect, adminOnly)

router.get('/dashboard', getDashboardStats)
router.get('/orders', getAllOrders)
router.put('/orders/:id/status', updateOrderStatus)
router.get('/users', getAllUsers)

export default router
