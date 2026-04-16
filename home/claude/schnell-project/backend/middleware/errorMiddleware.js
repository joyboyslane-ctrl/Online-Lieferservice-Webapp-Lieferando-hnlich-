// errorMiddleware.js: Globaler Error-Handler und 404-Catcher
import { logger } from '../utils/logger.js'

export const notFound = (req, res, next) => {
  const error = new Error(`Route nicht gefunden: ${req.method} ${req.originalUrl}`)
  error.statusCode = 404
  next(error)
}

export const errorHandler = (err, req, res, next) => {
  let statusCode = err.statusCode || err.status || 500
  let message = err.message || 'Interner Serverfehler'

  if (err.name === 'ValidationError') {
    statusCode = 400
    message = Object.values(err.errors).map(e => e.message).join(', ')
  }
  if (err.code === 11000) {
    statusCode = 409
    const field = Object.keys(err.keyValue)[0]
    message = field === 'email' ? 'Diese E-Mail ist bereits registriert.' : `${field} existiert bereits.`
  }
  if (err.name === 'CastError') { statusCode = 400; message = 'Ungültige ID.' }
  if (process.env.NODE_ENV === 'production' && statusCode >= 500) logger(`SERVER ERROR: ${err.stack}`, 'error')

  res.status(statusCode).json({
    message,
    ...(process.env.NODE_ENV !== 'production' && { stack: err.stack }),
  })
}
