// restaurantController.js: Restaurant-CRUD, Speisekarten-Verwaltung, Featured, Suche
import Restaurant from '../models/Restaurant.js'
import { logger } from '../utils/logger.js'

// ── Alle Restaurants (mit Filter, Suche, Sortierung) ─────────────────────
export const getRestaurants = async (req, res, next) => {
  try {
    const { category, search, sort = 'rating', filter, page = 1, limit = 20 } = req.query
    const query = { isActive: true, isOpen: true }

    if (category) query.cuisine = { $regex: category, $options: 'i' }
    if (filter === 'new') query.isNew = true
    if (filter === 'deals') query.hasDeals = true
    if (search) query.$text = { $search: search }

    const sortMap = {
      rating: { rating: -1 },
      deliveryTime: { deliveryTime: 1 },
      deliveryFee: { deliveryFee: 1 },
      newest: { createdAt: -1 },
    }

    const [restaurants, total] = await Promise.all([
      Restaurant.find(query, { menu: 0 })    // Ohne Menu für Listenansicht (Performance)
        .sort(sortMap[sort] || { rating: -1 })
        .skip((page - 1) * limit)
        .limit(Number(limit))
        .lean(),
      Restaurant.countDocuments(query),
    ])

    res.json({ restaurants, total, page: Number(page), pages: Math.ceil(total / limit) })
  } catch (err) { next(err) }
}

// ── Featured Restaurants für die Startseite ───────────────────────────────
export const getFeaturedRestaurants = async (req, res, next) => {
  try {
    const restaurants = await Restaurant.find(
      { isActive: true, isFeatured: true },
      { menu: 0 }
    ).sort({ rating: -1 }).limit(6).lean()
    res.json({ restaurants })
  } catch (err) { next(err) }
}

// ── Alle Küchen-Kategorien ────────────────────────────────────────────────
export const getCuisines = async (req, res, next) => {
  try {
    const cuisines = await Restaurant.distinct('cuisine', { isActive: true })
    res.json([...new Set(cuisines.flat())])
  } catch (err) { next(err) }
}

// ── Einzelnes Restaurant mit Speisekarte ──────────────────────────────────
export const getRestaurantById = async (req, res, next) => {
  try {
    const restaurant = await Restaurant.findOne({ _id: req.params.id, isActive: true })
    if (!restaurant) return res.status(404).json({ message: 'Restaurant nicht gefunden.' })
    res.json({ restaurant })
  } catch (err) { next(err) }
}

// ── Restaurant erstellen (Admin) ──────────────────────────────────────────
export const createRestaurant = async (req, res, next) => {
  try {
    const restaurant = await Restaurant.create(req.body)
    logger(`Restaurant erstellt: ${restaurant.name}`)
    res.status(201).json({ restaurant, message: 'Restaurant erstellt.' })
  } catch (err) { next(err) }
}

// ── Restaurant aktualisieren (Admin) ─────────────────────────────────────
export const updateRestaurant = async (req, res, next) => {
  try {
    const restaurant = await Restaurant.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true })
    if (!restaurant) return res.status(404).json({ message: 'Restaurant nicht gefunden.' })
    res.json({ restaurant, message: 'Restaurant aktualisiert.' })
  } catch (err) { next(err) }
}

// ── Restaurant löschen / deaktivieren (Admin) ─────────────────────────────
export const deleteRestaurant = async (req, res, next) => {
  try {
    await Restaurant.findByIdAndUpdate(req.params.id, { isActive: false })
    res.json({ message: 'Restaurant deaktiviert.' })
  } catch (err) { next(err) }
}

// ── Menü-Item hinzufügen (Admin) ──────────────────────────────────────────
export const addMenuItem = async (req, res, next) => {
  try {
    const { category, item } = req.body
    const restaurant = await Restaurant.findById(req.params.id)
    if (!restaurant) return res.status(404).json({ message: 'Restaurant nicht gefunden.' })

    let section = restaurant.menu.find(m => m.category === category)
    if (!section) { restaurant.menu.push({ category, items: [] }); section = restaurant.menu[restaurant.menu.length - 1] }
    section.items.push(item)
    await restaurant.save()
    res.json({ restaurant, message: 'Gericht hinzugefügt.' })
  } catch (err) { next(err) }
}
