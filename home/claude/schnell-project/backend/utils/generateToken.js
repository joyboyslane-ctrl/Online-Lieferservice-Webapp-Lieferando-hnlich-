// generateToken.js: JWT Access-Token (15min) und Refresh-Token (7 Tage) erzeugen
import jwt from 'jsonwebtoken'

export const generateAccessToken = (userId) =>
  jwt.sign({ id: userId }, process.env.JWT_ACCESS_SECRET, { expiresIn: '15m' })

export const generateRefreshToken = (userId) =>
  jwt.sign({ id: userId }, process.env.JWT_REFRESH_SECRET, { expiresIn: '7d' })
