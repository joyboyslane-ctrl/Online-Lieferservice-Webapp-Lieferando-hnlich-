// db.js: MongoDB-Verbindung mit Mongoose
import mongoose from 'mongoose'
import { logger } from './logger.js'

export const connectDB = async () => {
  try {
    const uri = process.env.MONGO_URI || 'mongodb://localhost:27017/schnell-delivery'
    await mongoose.connect(uri)
    logger(`MongoDB verbunden: ${mongoose.connection.host}`)
  } catch (err) {
    console.error('MongoDB Verbindungsfehler:', err.message)
    process.exit(1)
  }
}
