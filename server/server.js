import dotenv from 'dotenv'
dotenv.config()

import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import morgan from 'morgan'
import rateLimit from 'express-rate-limit'
import http from 'http'
import { Server } from 'socket.io'
import connectDB from './config/db.js'
import errorHandler from './middleware/errorHandler.js'
import authRoutes from './routes/authRoutes.js'
import patientRoutes from './routes/patientRoutes.js'
import bedRoutes from './routes/bedRoutes.js'
import { initBedSocket } from './sockets/bedSocket.js'

const app = express()
const server = http.createServer(app)

// Connect to MongoDB
await connectDB()

// =====================
// MIDDLEWARE SETUP
// =====================

// Helmet for security headers
app.use(helmet())

// CORS configuration
const allowedOrigins = [
  'http://localhost:5173',
  'http://localhost:5175',
  'http://192.168.1.5:5173',
  'http://192.168.1.5:5175'
]

app.use(cors({
  origin: allowedOrigins,
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
  allowedHeaders: ['Content-Type', 'Authorization']
}))

// Initialize Socket.io with CORS
const io = new Server(server, {
  cors: {
    origin: allowedOrigins,
    credentials: true,
    methods: ['GET', 'POST']
  },
  transports: ['websocket', 'polling']
})

// Initialize bed socket
initBedSocket(io)

// Store io instance in app for access in controllers
app.set('io', io)

// Add Socket.io engine middleware to express
app.use((req, res, next) => {
  if (req.url.startsWith('/socket.io')) {
    io.engine.generateId = () => Math.random().toString(36).substr(2, 9)
  }
  next()
})

// Morgan for HTTP request logging (dev mode)
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'))
}

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP, please try again later.',
  standardHeaders: true,
  legacyHeaders: false,
})

app.use(limiter)

// Body parsing middleware
app.use(express.json({ limit: '10mb' }))
app.use(express.urlencoded({ limit: '10mb', extended: true }))

// =====================
// ROUTES
// =====================

// Auth routes
app.use('/api/auth', authRoutes)

// Patient routes
app.use('/api/patients', patientRoutes)

// Bed routes
app.use('/api/beds', bedRoutes)

// Health check route
app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Hospital API is running',
    timestamp: new Date()
  })
})

// Root route
app.get('/', (req, res) => {
  res.status(200).json({
    message: 'Hospital Management System API',
    version: '1.0.0',
    endpoints: {
      health: '/api/health',
      auth: '/api/auth'
    }
  })
})

// =====================
// ERROR HANDLING
// =====================

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found'
  })
})

// Global error handler
app.use(errorHandler)

// =====================
// SERVER START
// =====================

const PORT = process.env.PORT || 5000

server.listen(PORT, () => {
  console.log(`✅ Server running on port ${PORT}`)
  console.log(`🔗 Client URL: ${process.env.CLIENT_URL || 'http://localhost:5173'}`)
  console.log(`📡 Environment: ${process.env.NODE_ENV}`)
  console.log(`🔌 Socket.io initialized`)
})

export default app

