const express = require('express');
const cors = require('cors');
const http = require('http');
const socketIo = require('socket.io');
require('dotenv').config();

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: process.env.FRONTEND_URL || 'http://localhost:3000',
    methods: ['GET', 'POST']
  }
});

// Middleware
app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

// Routes
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/users', require('./routes/userRoutes'));
app.use('/api/products', require('./routes/productRoutes'));
app.use('/api/reels', require('./routes/reelRoutes'));
app.use('/api/kapoints', require('./routes/kapointRoutes'));
app.use('/api/orders', require('./routes/orderRoutes'));
app.use('/api/payments', require('./routes/paymentRoutes'));
app.use('/api/location', require('./routes/locationRoutes'));
app.use('/api/search', require('./routes/searchRoutes'));

// Health check
app.get('/health', (req, res) => {
  res.json({ status: '✅ Server is running', timestamp: new Date() });
});

// Socket.io events for real-time updates
io.on('connection', (socket) => {
  console.log(`📱 New client connected: ${socket.id}`);

  // Location updates
  socket.on('location_update', (data) => {
    io.emit('location_updated', { ...data, socketId: socket.id });
  });

  // Reel comments (talks)
  socket.on('reel_comment', (data) => {
    io.emit('new_comment', data);
  });

  // Reel likes
  socket.on('reel_like', (data) => {
    io.emit('reel_liked', data);
  });

  // Order tracking updates
  socket.on('order_tracking_update', (data) => {
    io.emit('order_status_updated', data);
  });

  socket.on('disconnect', () => {
    console.log(`🔌 Client disconnected: ${socket.id}`);
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('❌ Error:', err.stack);
  res.status(500).json({ error: 'Internal server error', message: err.message });
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`
🚀 KAKITU Backend Server Running!`);
  console.log(`📍 Server: http://localhost:${PORT}`);
  console.log(`🏥 Health: http://localhost:${PORT}/health`);
  console.log(`🔌 WebSocket: Ready for real-time updates`);
  console.log(`\n✨ Features Active:`);
  console.log(`   ✅ Authentication`);
  console.log(`   ✅ Real-time Location`);
  console.log(`   ✅ Products & Reels`);
  console.log(`   ✅ Kapoints System`);
  console.log(`   ✅ Payment Processing`);
  console.log(`   ✅ Order Tracking\n`);
});

module.exports = { app, io };
