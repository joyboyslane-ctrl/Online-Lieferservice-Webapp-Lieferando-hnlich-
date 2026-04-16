// Restaurant.js: Restaurant-Model mit eingebetteter Speisekarte (Menu-Items pro Kategorie)
import mongoose from 'mongoose'

// Einzelnes Gericht in der Speisekarte
const menuItemSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  description: { type: String, default: '' },
  price: { type: Number, required: true, min: 0 },
  emoji: { type: String, default: '🍽️' },
  isVegan: { type: Boolean, default: false },
  isSpicy: { type: Boolean, default: false },
  isPopular: { type: Boolean, default: false },
  isAvailable: { type: Boolean, default: true },
  allergens: [String],
})

// Menü-Kategorie (z.B. "Pizzen", "Vorspeisen", "Getränke")
const menuCategorySchema = new mongoose.Schema({
  category: { type: String, required: true },
  items: [menuItemSchema],
})

const restaurantSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  description: { type: String, default: '' },
  // Küchen-Typen (z.B. ['Pizza', 'Pasta', 'Italienisch'])
  cuisine: { type: [String], required: true },
  // Bild-URL
  image: { type: String, default: '' },
  // Bewertung und Reviews
  rating: { type: Number, default: 4.0, min: 0, max: 5 },
  reviewCount: { type: Number, default: 0 },
  // Lieferinfo
  deliveryTime: { type: Number, default: 30 },     // in Minuten
  deliveryFee: { type: Number, default: 0 },        // in Euro
  minOrder: { type: Number, default: 10 },          // Mindestbestellwert
  // Status
  isOpen: { type: Boolean, default: true },
  isNew: { type: Boolean, default: false },
  hasDeals: { type: Boolean, default: false },
  isFeatured: { type: Boolean, default: false },
  isActive: { type: Boolean, default: true },
  // Tags (z.B. ['Halal', 'Bio', 'Vegan'])
  tags: [String],
  // Adresse des Restaurants
  address: { street: String, city: String, zip: String },
  // Vollständige Speisekarte
  menu: [menuCategorySchema],
}, { timestamps: true, suppressReservedKeysWarning: true })

restaurantSchema.index({ name: 'text', cuisine: 'text', tags: 'text' })
restaurantSchema.index({ isFeatured: 1, isActive: 1 })
restaurantSchema.index({ cuisine: 1 })

export default mongoose.model('Restaurant', restaurantSchema)
