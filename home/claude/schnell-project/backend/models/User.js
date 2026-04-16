// User.js: User-Model mit Name, Email, Passwort, Rolle, 2FA und DSGVO-Zustimmung
import mongoose from 'mongoose'
import bcrypt from 'bcrypt'

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, minlength: 2 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, minlength: 8, select: false },
  role: { type: String, enum: ['user', 'admin'], default: 'user' },
  twoFASecret: { type: String, select: false },
  twoFAEnabled: { type: Boolean, default: false },
  gdprConsent: { type: Boolean, default: false },
  gdprConsentDate: Date,
  address: { street: String, city: String, zip: String },
  googleId: { type: String, sparse: true },
  refreshToken: { type: String, select: false },
  passwordResetToken: { type: String, select: false },
  passwordResetExpires: { type: Date, select: false },
  isActive: { type: Boolean, default: true },
}, {
  timestamps: true,
  toJSON: {
    transform(doc, ret) {
      delete ret.password; delete ret.twoFASecret
      delete ret.refreshToken; delete ret.passwordResetToken
      return ret
    }
  }
})

userSchema.pre('save', async function(next) {
  if (!this.isModified('password') || !this.password) return next()
  this.password = await bcrypt.hash(this.password, 12)
  next()
})

userSchema.methods.comparePassword = async function(candidate) {
  return bcrypt.compare(candidate, this.password)
}

export default mongoose.model('User', userSchema)
