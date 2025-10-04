const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const http = require("http");
const socketIo = require("socket.io");
require("dotenv").config();

// Route imports
const priceRoutes = require("./routes/prices");
const aiRoutes = require("./routes/aiAnalysis");
const chatRoutes = require("./routes/chat");

const app = express();
const server = http.createServer(app);

// Socket.io setup for real-time chat
const io = socketIo(server, {
  cors: {
    origin: process.env.FRONTEND_URL || "http://localhost:5173",
    methods: ["GET", "POST"]
  }
});

// Middleware
app.use(cors({
  origin: process.env.FRONTEND_URL || "http://localhost:5173",
  credentials: true
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Security headers
app.use((req, res, next) => {
  res.header('X-Content-Type-Options', 'nosniff');
  res.header('X-Frame-Options', 'DENY');
  res.header('X-XSS-Protection', '1; mode=block');
  next();
});

// MongoDB connection (optional - graceful fallback if not configured)
if (process.env.MONGODB_URI) {
  mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log('✅ MongoDB connected successfully'))
  .catch(err => console.warn('⚠️  MongoDB connection failed, using memory-only mode:', err.message));
} else {
  console.log('ℹ️  No MongoDB URI provided, running in memory-only mode (conversations won\'t persist)');
}

// Routes
app.use("/api/prices", priceRoutes);
app.use("/api/ai", aiRoutes);
app.use("/api/chat", chatRoutes);

// Health check endpoint
app.get("/api/health", (req, res) => {
  res.json({
    status: "healthy",
    timestamp: new Date().toISOString(),
    services: {
      api: true,
      mongodb: mongoose.connection.readyState === 1,
      chat: true
    }
  });
});

// Socket.io connection handling for real-time chat
io.on('connection', (socket) => {
  console.log('User connected:', socket.id);

  // Join user to their session room
  socket.on('join_session', (sessionId) => {
    socket.join(sessionId);
    console.log(`User ${socket.id} joined session: ${sessionId}`);
  });

  // Handle real-time chat messages
  socket.on('send_message', async (data) => {
    try {
      const { sessionId, message, userType, context } = data;
      
      // Broadcast message to session room
      io.to(sessionId).emit('message_received', {
        role: 'user',
        content: message,
        timestamp: new Date().toISOString(),
        sessionId
      });

      // Here you could integrate with the chat service for real-time responses
      // For now, we'll rely on the REST API for processing
      
    } catch (error) {
      console.error('Socket message error:', error);
      socket.emit('error', { message: 'Failed to process message' });
    }
  });

  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Server Error:', err);
  res.status(500).json({
    error: 'Internal server error',
    message: process.env.NODE_ENV === 'development' ? err.message : 'Something went wrong'
  });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    error: 'Route not found',
    path: req.originalUrl
  });
});

const PORT = process.env.PORT || 5001;
server.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`🌐 API Health: http://localhost:${PORT}/api/health`);
  console.log(`💬 Chat API: http://localhost:${PORT}/api/chat`);
});