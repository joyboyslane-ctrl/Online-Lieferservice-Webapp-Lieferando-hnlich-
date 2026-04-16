// twoFactorService.js: TOTP-2FA via speakeasy – Secret generieren und Code prüfen
import speakeasy from 'speakeasy'
import qrcode from 'qrcode'

export const generate2FASecret = async (userEmail, appName = 'SCHNELL') => {
  const secret = speakeasy.generateSecret({ name: `${appName} (${userEmail})`, length: 20 })
  const qrCodeDataURL = await qrcode.toDataURL(secret.otpauth_url)
  return { secret: secret.base32, qrCodeDataURL, otpauthUrl: secret.otpauth_url }
}

export const verify2FACode = (secret, token) =>
  speakeasy.totp.verify({
    secret, encoding: 'base32',
    token: String(token).replace(/\s/g, ''),
    window: 1,
  })
