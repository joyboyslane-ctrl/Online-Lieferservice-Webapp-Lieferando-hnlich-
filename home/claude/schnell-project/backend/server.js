// server.js: Express-Server Einstiegspunkt mit Middleware, Routen und Sicherheit
import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import cookieParser from 'cookie-parser'
import morgan from 'morgan'
import dotenv from 'dotenv'
import { rateLimit } from 'express-rate-limit'
import { connectDB } from './utils/db.js'
import authRoutes from './routes/authRoutes.js'
import restaurantRoutes from './routes/restaurantRoutes.js'
import orderRoutes from './routes/orderRoutes.js'
import adminRoutes from './routes/adminRoutes.js'
import paymentRoutes from './routes/paymentRoutes.js'
import { errorHandler, notFound } from './middleware/errorMiddleware.js'

// .env laden - mehrere mögliche Pfade prüfen
import { fileURLToPath } from 'url'
import { dirname, join } from 'path'
const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)
dotenv.config({ path: join(__dirname, '../.env') })

const app = express()
const PORT = process.env.PORT || 7000

// ── Datenbank ────────────────────────────────────────────────────────────
connectDB()

// ── Sicherheit ───────────────────────────────────────────────────────────
app.use(helmet())
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:5173',
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
}))
app.use(rateLimit({ windowMs: 15 * 60 * 1000, max: 300, standardHeaders: true }))

// ── Stripe Webhook braucht Raw Body (MUSS vor express.json kommen!)
app.use("/api/payment/webhook", express.raw({ type: "application/json" }))

// ── Body & Cookies ───────────────────────────────────────────────────────
app.use(express.json({ limit: '5mb' }))
app.use(express.urlencoded({ extended: true }))
app.use(cookieParser())

// ── Logging (nur Development) ────────────────────────────────────────────
if (process.env.NODE_ENV !== 'production') app.use(morgan('dev'))

// ── Health Check ─────────────────────────────────────────────────────────
app.get('/api/health', (req, res) =>
  res.json({ status: 'ok', app: 'SCHNELL Delivery API', env: process.env.NODE_ENV, timestamp: new Date().toISOString() })
)

// ── API Routen ───────────────────────────────────────────────────────────
app.use('/api/auth', authRoutes)
app.use('/api/restaurants', restaurantRoutes)
app.use('/api/orders', orderRoutes)
app.use('/api/admin', adminRoutes)
app.use('/api/payment', paymentRoutes)

// ── Fehlerbehandlung ─────────────────────────────────────────────────────
app.use(notFound)
app.use(errorHandler)

// ── Start ────────────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`\n⚡ SCHNELL Delivery API`)
  console.log(`   Port:    ${PORT}`)
  console.log(`   Env:     ${process.env.NODE_ENV || 'development'}`)
  console.log(`   Stripe:  ${process.env.STRIPE_SECRET_KEY ? '✅ Konfiguriert' : '⚠️  Nicht konfiguriert'}`)
  console.log(`   URL:     http://localhost:${PORT}\n`)
})

export default app
