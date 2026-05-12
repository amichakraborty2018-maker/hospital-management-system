import mongoose from 'mongoose'

const connectDB = async () => {
  const maxRetries = 3
  let retries = 0

  const connect = async () => {
    try {
      const mongoURI = process.env.MONGO_URI

      if (!mongoURI) {
        throw new Error('MONGO_URI environment variable is not set')
      }

      // Connection options with better defaults
      const options = {
        serverSelectionTimeoutMS: 5000,
        socketTimeoutMS: 45000,
        retryWrites: false,
        bufferCommands: false,
        autoCreate: true,
        autoIndex: true
      }

      // Handle SSL/TLS in development - disable for local MongoDB
      if (process.env.NODE_ENV === 'development') {
        options.tls = false
      }

      console.log('🔄 Connecting to MongoDB...')
      const conn = await mongoose.connect(mongoURI, options)
      console.log(`✅ MongoDB Connected: ${conn.connection.host}`)
      return conn
    } catch (error) {
      retries++
      console.error(`❌ MongoDB connection failed (Attempt ${retries}/${maxRetries}):`, error.message)

      if (retries < maxRetries) {
        console.log(`⏳ Retrying in 3 seconds...`)
        await new Promise((resolve) => setTimeout(resolve, 3000))
        return connect()
      } else {
        console.error('❌ Failed to connect to MongoDB after maximum retries')
        console.warn('⚠️  Server will continue running without database connection')
        // Don't exit, let the server continue
        return null
      }
    }
  }

  return connect()
}

// Handle mongoose connection events
mongoose.connection.on('connected', () => {
  console.log('📊 Mongoose connected to MongoDB')
})

mongoose.connection.on('disconnected', () => {
  console.warn('📊 Mongoose disconnected from MongoDB')
})

mongoose.connection.on('error', (err) => {
  console.error('📊 Mongoose connection error:', err.message)
})

export default connectDB
