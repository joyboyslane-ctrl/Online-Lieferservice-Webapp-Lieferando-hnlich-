// authRoutes.js: Alle Auth-Endpunkte mit Rate-Limiting und Validierung
import express from 'express'
import { body } from 'express-validator'
import { rateLimit } from 'express-rate-limit'
import { protect } from '../middleware/authMiddleware.js'
import { register, login, verify2FA, setup2FA, enable2FA, disable2FA, refreshToken, logout, getMe, updateProfile, gdprConsent, deleteAccount } from '../controllers/authController.js'

const router = express.Router()
const authLimiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 10, message: { message: 'Zu viele Versuche. Bitte 15 Minuten warten.' } })

router.post('/register', authLimiter, [body('name').trim().isLength({ min: 2 }), body('email').isEmail().normalizeEmail(), body('password').isLength({ min: 8 })], register)
router.post('/login', authLimiter, login)
router.post('/2fa/verify', authLimiter, verify2FA)
router.post('/refresh', refreshToken)

router.use(protect)
router.get('/me', getMe)
router.put('/profile', updateProfile)
router.post('/logout', logout)
router.post('/gdpr-consent', gdprConsent)
router.delete('/account', deleteAccount)
router.post('/2fa/setup', setup2FA)
router.post('/2fa/enable', enable2FA)
router.post('/2fa/disable', disable2FA)

export default router
