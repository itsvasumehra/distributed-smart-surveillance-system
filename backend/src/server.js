/**
 * server.js — Main entry point
 *
 * Bootstraps:
 *  1. Express HTTP server
 *  2. Socket.io for real-time communication
 *  3. MongoDB connection
 *  4. Middleware (CORS, JSON parsing, Socket injection)
 *  5. API routes
 */

require('dotenv').config(); // Load .env variables
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');

const connectDB = require('./config/db');
const eventRoutes = require('./routes/eventRoutes');
const socketInjector = require('./middleware/socketInjector');

// ─── App & Server Setup ────────────────────────────────────────────────────────
const app = express();
const httpServer = http.createServer(app);

// ─── Socket.io Setup ──────────────────────────────────────────────────────────
const io = new Server(httpServer, {
  cors: {
    origin: process.env.CLIENT_ORIGIN || 'http://localhost:3000',
    methods: ['GET', 'POST'],
  },
});

// ─── Socket.io Connection Handler ─────────────────────────────────────────────
io.on('connection', (socket) => {
  console.log(`🔌 Client connected: ${socket.id}`);

  // On disconnect, log it (useful for debugging client drops)
  socket.on('disconnect', (reason) => {
    console.log(`🔌 Client disconnected [${socket.id}]: ${reason}`);
  });
});

// ─── Middleware ────────────────────────────────────────────────────────────────
app.use(cors({ origin: process.env.CLIENT_ORIGIN || 'http://localhost:3000' }));
app.use(express.json()); // Parse JSON request bodies

// Inject Socket.io into every request so controllers can emit events
app.use(socketInjector(io));

// ─── Routes ───────────────────────────────────────────────────────────────────
app.use('/api/events', eventRoutes);

// Health-check endpoint (useful for load balancers / CI checks)
app.get('/health', (_req, res) => {
  res.json({ status: 'OK', uptime: process.uptime(), timestamp: new Date() });
});

// 404 handler for unknown routes
app.use((_req, res) => {
  res.status(404).json({ success: false, message: 'Route not found.' });
});

// ─── Start Server ─────────────────────────────────────────────────────────────
const PORT = process.env.PORT || 5000;

const startServer = async () => {
  await connectDB(); // Wait for DB before accepting requests
  httpServer.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
    console.log(`🌐 WebSocket server ready`);
    console.log(`📋 API base: http://localhost:${PORT}/api`);
  });
};

startServer();
