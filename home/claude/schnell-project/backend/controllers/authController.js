// authController.js: Register, Login, 2FA, Token-Refresh, Logout, Profil, DSGVO
import crypto from 'crypto'
import User from '../models/User.js'
import { generateAccessToken, generateRefreshToken } from '../utils/generateToken.js'
import { generate2FASecret, verify2FACode } from '../utils/twoFactorService.js'
import { sendEmail } from '../utils/emailService.js'
import { logger } from '../utils/logger.js'

const setRefreshCookie = (res, token) =>
  res.cookie('refreshToken', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge: 7 * 24 * 60 * 60 * 1000,
  })

// ── Registrierung ────────────────────────────────────────────────────────
export const register = async (req, res, next) => {
  try {
    const { name, email, password } = req.body
    const existing = await User.findOne({ email })
    if (existing) return res.status(409).json({ message: 'Diese E-Mail ist bereits registriert.' })

    const user = await User.create({ name, email, password, gdprConsent: true, gdprConsentDate: new Date(), gdprConsentVersion: '1.0' })
    const accessToken = generateAccessToken(user._id)
    const refreshToken = generateRefreshToken(user._id)
    user.refreshToken = refreshToken
    await user.save({ validateBeforeSave: false })
    setRefreshCookie(res, refreshToken)
    logger(`Neuer User: ${email}`)
    res.status(201).json({ user, token: accessToken })
  } catch (err) { next(err) }
}

// ── Login ────────────────────────────────────────────────────────────────
export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body
    const user = await User.findOne({ email, isActive: true }).select('+password +twoFASecret')
    if (!user || !(await user.comparePassword(password)))
      return res.status(401).json({ message: 'Ungültige E-Mail oder Passwort.' })

    if (user.twoFAEnabled) return res.json({ requires2FA: true, userId: user._id })

    const accessToken = generateAccessToken(user._id)
    const refreshToken = generateRefreshToken(user._id)
    user.refreshToken = refreshToken
    await user.save({ validateBeforeSave: false })
    setRefreshCookie(res, refreshToken)
    res.json({ user, token: accessToken })
  } catch (err) { next(err) }
}

// ── 2FA Verifikation ─────────────────────────────────────────────────────
export const verify2FA = async (req, res, next) => {
  try {
    const { userId, code } = req.body
    const user = await User.findById(userId).select('+twoFASecret')
    if (!user) return res.status(404).json({ message: 'User nicht gefunden.' })
    if (!verify2FACode(user.twoFASecret, code))
      return res.status(401).json({ message: 'Ungültiger oder abgelaufener 2FA-Code.' })
    const accessToken = generateAccessToken(user._id)
    const refreshToken = generateRefreshToken(user._id)
    user.refreshToken = refreshToken
    await user.save({ validateBeforeSave: false })
    setRefreshCookie(res, refreshToken)
    res.json({ user, token: accessToken })
  } catch (err) { next(err) }
}

// ── 2FA Setup ────────────────────────────────────────────────────────────
export const setup2FA = async (req, res, next) => {
  try {
    const { secret, qrCodeDataURL } = await generate2FASecret(req.user.email, 'SCHNELL')
    req.user.twoFASecret = secret
    await req.user.save({ validateBeforeSave: false })
    res.json({ qrCode: qrCodeDataURL, secret })
  } catch (err) { next(err) }
}

export const enable2FA = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).select('+twoFASecret')
    if (!verify2FACode(user.twoFASecret, req.body.code))
      return res.status(400).json({ message: 'Code ungültig.' })
    user.twoFAEnabled = true
    await user.save({ validateBeforeSave: false })
    res.json({ message: '2FA aktiviert.', twoFAEnabled: true })
  } catch (err) { next(err) }
}

export const disable2FA = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).select('+twoFASecret')
    if (!verify2FACode(user.twoFASecret, req.body.code))
      return res.status(400).json({ message: 'Code ungültig.' })
    user.twoFAEnabled = false; user.twoFASecret = undefined
    await user.save({ validateBeforeSave: false })
    res.json({ message: '2FA deaktiviert.', twoFAEnabled: false })
  } catch (err) { next(err) }
}

// ── Token-Refresh ────────────────────────────────────────────────────────
export const refreshToken = async (req, res, next) => {
  try {
    const token = req.cookies.refreshToken
    if (!token) return res.status(401).json({ message: 'Kein Refresh-Token.' })
    const jwt = await import('jsonwebtoken')
    const decoded = jwt.default.verify(token, process.env.JWT_REFRESH_SECRET)
    const user = await User.findById(decoded.id).select('+refreshToken')
    if (!user || user.refreshToken !== token)
      return res.status(401).json({ message: 'Ungültiger Refresh-Token.' })
    const newAccess = generateAccessToken(user._id)
    const newRefresh = generateRefreshToken(user._id)
    user.refreshToken = newRefresh
    await user.save({ validateBeforeSave: false })
    setRefreshCookie(res, newRefresh)
    res.json({ token: newAccess })
  } catch (err) {
    if (err.name?.includes('Token')) return res.status(401).json({ message: 'Token abgelaufen.' })
    next(err)
  }
}

// ── Logout, Me, Profil, DSGVO, Account löschen ───────────────────────────
export const logout = async (req, res, next) => {
  try {
    if (req.user) await User.findByIdAndUpdate(req.user._id, { $unset: { refreshToken: '' } })
    res.clearCookie('refreshToken')
    res.json({ message: 'Erfolgreich abgemeldet.' })
  } catch (err) { next(err) }
}

export const getMe = async (req, res, next) => {
  try { res.json(await User.findById(req.user._id)) } catch (err) { next(err) }
}

export const updateProfile = async (req, res, next) => {
  try {
    const { name, address } = req.body
    const user = await User.findByIdAndUpdate(req.user._id, { name, address }, { new: true, runValidators: true })
    res.json({ user, message: 'Profil aktualisiert.' })
  } catch (err) { next(err) }
}

export const gdprConsent = async (req, res, next) => {
  try {
    await User.findByIdAndUpdate(req.user._id, { gdprConsent: true, gdprConsentDate: new Date(), gdprConsentVersion: '1.0' })
    res.json({ message: 'Zustimmung gespeichert.' })
  } catch (err) { next(err) }
}

export const deleteAccount = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).select('+password')
    if (!(await user.comparePassword(req.body.password)))
      return res.status(401).json({ message: 'Falsches Passwort.' })
    await User.findByIdAndDelete(user._id)
    res.clearCookie('refreshToken')
    logger(`Account gelöscht (DSGVO Art. 17): ${user.email}`)
    res.json({ message: 'Account und alle Daten gelöscht.' })
  } catch (err) { next(err) }
}
