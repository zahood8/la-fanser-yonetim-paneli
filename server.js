const jsonServer = require('json-server')
const server = jsonServer.create()
const router = jsonServer.router('db.json')
const middlewares = jsonServer.defaults()

// Middleware'leri kullan
server.use(middlewares)

// CORS ayarları
server.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*')
  res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization')
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS')
  
  if (req.method === 'OPTIONS') {
    res.sendStatus(200)
  } else {
    next()
  }
})

// Hata yakalama middleware'i
server.use((error, req, res, next) => {
  console.error('Server error:', error)
  res.status(500).json({
    error: 'Sunucu hatası',
    message: error.message,
    timestamp: new Date().toISOString()
  })
})

// Router'ı kullan
server.use('/api', router)

// Ana endpoint'te de router'ı kullan (root path)
server.use('/', router)

// 404 handler
server.use('*', (req, res) => {
  res.status(404).json({
    error: 'Endpoint bulunamadı',
    message: `${req.method} ${req.originalUrl} endpoint'i mevcut değil`,
    timestamp: new Date().toISOString()
  })
})

const port = process.env.PORT || 3001

server.listen(port, () => {
  console.log(`JSON Server is running on port ${port}`)
  console.log(`API available at http://localhost:${port}`)
  console.log(`Database file: db.json`)
})

// Graceful shutdown
process.on('SIGINT', () => {
  console.log('\nShutting down server gracefully...')
  server.close(() => {
    console.log('Server closed')
    process.exit(0)
  })
})

process.on('SIGTERM', () => {
  console.log('\nShutting down server gracefully...')
  server.close(() => {
    console.log('Server closed')
    process.exit(0)
  })
})
