// emailService.js: E-Mail-Versand via Nodemailer für Bestellbestätigungen und 2FA
import nodemailer from 'nodemailer'
import { logger } from './logger.js'

const createTransporter = () => nodemailer.createTransport({
  host: process.env.EMAIL_HOST || 'smtp.gmail.com',
  port: Number(process.env.EMAIL_PORT) || 587,
  secure: false,
  auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS },
})

export const sendEmail = async ({ to, subject, html, text }) => {
  if (process.env.NODE_ENV === 'development' && !process.env.EMAIL_USER) {
    logger(`[DEV E-MAIL] An: ${to} | Betreff: ${subject}`)
    return
  }
  const transporter = createTransporter()
  const info = await transporter.sendMail({
    from: `"SCHNELL Delivery" <${process.env.EMAIL_USER}>`,
    to, subject,
    text: text || subject,
    html: html || `<p>${text}</p>`,
  })
  logger(`E-Mail gesendet: ${info.messageId} → ${to}`)
}
