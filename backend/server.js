require('dotenv').config();
console.log('Loaded JWT_SECRET_KEY:', process.env.JWT_SECRET_KEY);

const mongoose = require('mongoose');
const app = require('./app'); // Your Express app

const http = require('http');
const { Server } = require('socket.io');

const PORT = process.env.PORT || 5000;
const mongoURI = 'mongodb://127.0.0.1:27017/hospitalDB';

// Create HTTP server from Express app
const server = http.createServer(app);

// Create Socket.IO server
const io = new Server(server, {
  cors: {
    origin: '*', // Adjust origin for production or specific frontend URL
  },
});

// Socket.IO connection handling
io.on('connection', (socket) => {
  console.log('User connected:', socket.id);

  // Example: Send a test notification every 30 seconds
  const interval = setInterval(() => {
    socket.emit('notification', 'This is a real-time notification!');
  }, 30000);

  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
    clearInterval(interval);
  });
});

// Connect to MongoDB and start server
mongoose
  .connect(mongoURI)
  .then(() => {
    console.log('MongoDB connected');
    // Start the HTTP (Express + Socket.IO) server here
    server.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error('Error connecting to MongoDB:', err);
    process.exit(1);
  });
