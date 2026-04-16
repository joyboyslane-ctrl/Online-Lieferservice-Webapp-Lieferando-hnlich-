// restaurantRoutes.js: Restaurant-CRUD – öffentliches Lesen, Admin-Schreiben
import express from 'express'
import { protect, adminOnly } from '../middleware/authMiddleware.js'
import { getRestaurants, getFeaturedRestaurants, getCuisines, getRestaurantById, createRestaurant, updateRestaurant, deleteRestaurant, addMenuItem } from '../controllers/restaurantController.js'

const router = express.Router()

router.get('/', getRestaurants)
router.get('/featured', getFeaturedRestaurants)
router.get('/cuisines', getCuisines)
router.get('/:id', getRestaurantById)
router.post('/', protect, adminOnly, createRestaurant)
router.put('/:id', protect, adminOnly, updateRestaurant)
router.delete('/:id', protect, adminOnly, deleteRestaurant)
router.post('/:id/menu', protect, adminOnly, addMenuItem)

export default router
