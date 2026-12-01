const path = require('path');
const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const authRoutes = require('./routes/authRoutes');
const taskRoutes = require('./routes/taskRoutes');

// Load environment variables from server/.env regardless of where node is run from
dotenv.config({ path: path.join(__dirname, '.env') });

const app = express();

// -------------------- Middleware --------------------
// 1. Allow cross-origin requests (React -> Express)
app.use(cors());

// 2. Parse incoming JSON request bodies (populates req.body)
app.use(express.json());

// -------------------- Routes --------------------
// Root route
app.get('/', (req, res) => {
  res.status(200).json({
    message: 'Welcome to the Personal Task Manager API',
  });
});

// Health check route (reports both API and MongoDB status)
app.get('/api/health', (req, res) => {
  const isDbConnected = mongoose.connection.readyState === 1;

  res.status(isDbConnected ? 200 : 503).json({
    status: isDbConnected ? 'ok' : 'degraded',
    database: isDbConnected ? 'connected' : 'disconnected',
    timestamp: new Date().toISOString(),
  });
});

// Authentication routes (Register, Login & Current User)
app.use('/api/auth', authRoutes);

// Task CRUD routes (all protected by JWT middleware)
app.use('/api/tasks', taskRoutes);

// -------------------- Error Handling --------------------
// Catch-all for unknown routes (404 Not Found)
app.use((req, res) => {
  res.status(404).json({
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
});

// Global error-handling middleware
app.use((err, req, res, next) => {
  console.error('Server Error:', err.stack);

  // Mongoose schema validation error
  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({ message: messages.join(', ') });
  }

  // Mongoose invalid ObjectId error
  if (err.name === 'CastError') {
    return res.status(400).json({ message: 'Invalid resource ID format' });
  }

  // MongoDB duplicate key error (e.g., duplicate unique email)
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue || err.keyPattern || {})[0];
    const message = field
      ? `An account or record with that ${field} already exists`
      : 'Duplicate field value entered';
    return res.status(409).json({ message });
  }

  res.status(err.status || 500).json({
    message: err.message || 'Internal Server Error',
  });
});

// -------------------- Start Server --------------------
const PORT = process.env.PORT || 5000;

const startServer = async () => {
  // Connect to MongoDB Atlas first, then start accepting HTTP requests
  await connectDB();

  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
};

startServer();
