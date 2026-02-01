require('dotenv').config()
const express = require('express')
const axios = require('axios')
const cors = require('cors')
const { connectDB } = require('./db')
const apiRoutes = require('./routes/api')
const reminderNotificationService = require('./services/reminderNotificationService')

const app = express()
const PORT = process.env.PORT || 4000

app.use(express.json())
app.use(cors({ origin: true }))

// Initialize database connection
connectDB().then((connection) => {
  if (connection) {
    console.log('✅ Server ready with database connection')

    // Start reminder notification service
    reminderNotificationService.start()
  } else {
    console.warn('⚠️  Server running without database connection')
  }
})

// Simple health
app.get('/', (req, res) => res.send('OAuth backend running'))

// Mount API routes
app.use('/api', apiRoutes)

// Exchange authorization code for tokens (Google OAuth)
app.post('/api/auth/google/exchange', async (req, res) => {
  const { code, redirect_uri } = req.body || {}
  if (!code) return res.status(400).json({ error: 'missing code' })
  if (!process.env.GOOGLE_CLIENT_ID || !process.env.GOOGLE_CLIENT_SECRET) {
    return res.status(500).json({ error: 'server missing client credentials (set env GOOGLE_CLIENT_ID/GOOGLE_CLIENT_SECRET)' })
  }

  try {
    const tokenRes = await axios.post('https://oauth2.googleapis.com/token', new URLSearchParams({
      code,
      client_id: process.env.GOOGLE_CLIENT_ID,
      client_secret: process.env.GOOGLE_CLIENT_SECRET,
      redirect_uri: redirect_uri,
      grant_type: 'authorization_code'
    }).toString(), {
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
    })

    return res.json(tokenRes.data)
  } catch (err) {
    console.error('Token exchange error', err?.response?.data || err.message)
    return res.status(500).json({ error: 'token_exchange_failed', details: err?.response?.data || err.message })
  }
})

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Server error:', err)
  res.status(500).json({
    error: 'Internal server error',
    details: process.env.NODE_ENV === 'development' ? err.message : undefined
  })
})

app.listen(PORT, () => {
  console.log(`OAuth backend listening on http://localhost:${PORT}`)
})
