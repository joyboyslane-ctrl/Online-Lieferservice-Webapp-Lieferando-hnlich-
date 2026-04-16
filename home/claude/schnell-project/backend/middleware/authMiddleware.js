// authMiddleware.js: JWT prüfen, User laden, Admin-Rolle prüfen
import jwt from 'jsonwebtoken'
import User from '../models/User.js'

export const protect = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization
    if (!authHeader?.startsWith('Bearer '))
      return res.status(401).json({ message: 'Nicht autorisiert – kein Token.' })
    const decoded = jwt.verify(authHeader.split(' ')[1], process.env.JWT_ACCESS_SECRET)
    const user = await User.findById(decoded.id).select('-password')
    if (!user || !user.isActive)
      return res.status(401).json({ message: 'User nicht gefunden.' })
    req.user = user
    next()
  } catch (err) {
    if (err.name === 'TokenExpiredError') return res.status(401).json({ message: 'Token abgelaufen.' })
    if (err.name === 'JsonWebTokenError') return res.status(401).json({ message: 'Ungültiger Token.' })
    next(err)
  }
}

export const adminOnly = (req, res, next) => {
  if (req.user?.role !== 'admin')
    return res.status(403).json({ message: 'Zugriff verweigert – nur für Admins.' })
  next()
}

export const optionalAuth = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization
    if (authHeader?.startsWith('Bearer ')) {
      const decoded = jwt.verify(authHeader.split(' ')[1], process.env.JWT_ACCESS_SECRET)
      const user = await User.findById(decoded.id).select('-password')
      if (user?.isActive) req.user = user
    }
  } catch { /* ignore */ }
  next()
}
