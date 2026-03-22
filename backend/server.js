const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const http = require('http');
const socketIo = require('socket.io');
require('dotenv').config();

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST']
  }
});

app.use(cors());
app.use(express.json());

// Kết nối MongoDB Atlas
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('✅ Connected to MongoDB Atlas'))
  .catch(err => console.error('❌ MongoDB connection error:', err));

// Import routes
const userRoutes = require('./routes/users');
const productRoutes = require('./routes/products');
const cartRoutes = require('./routes/carts');
const deliveryRoutes = require('./routes/deliveries');
const messageRoutes = require('./routes/messages');

// Sử dụng routes
app.use('/users', userRoutes);
app.use('/products', productRoutes);
app.use('/carts', cartRoutes);
app.use('/deliveries', deliveryRoutes);
app.use('/messages', messageRoutes(io));

// Socket.io connection handler
io.on('connection', (socket) => {
  console.log('✅ User connected:', socket.id);

  socket.on('disconnect', () => {
    console.log('❌ User disconnected:', socket.id);
  });

  socket.on('join', (conversationId) => {
    socket.join(conversationId);
    console.log(`✅ Socket ${socket.id} joined room: ${conversationId}`);
  });
});

// Khởi chạy server
const PORT = process.env.PORT || 3000;
server.listen(PORT, () => console.log(`🚀 API running at http://localhost:${PORT}`));