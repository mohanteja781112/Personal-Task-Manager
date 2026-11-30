const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');

// Load environment variables from server/.env into process.env
dotenv.config();

const app = express();

// -------------------- Middleware --------------------
// 1. Allow cross-origin requests (so React on port 5173 can talk to Express on port 5000)
app.use(cors());

// 2. Parse incoming JSON request bodies (makes req.body available in routes)
app.use(express.json());

// -------------------- Routes --------------------
// Root route
app.get('/', (req, res) => {
  res.status(200).json({
    message: 'Welcome to the Personal Task Manager API',
  });
});

// Health check route (useful to verify the server is alive)
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'ok',
    message: 'Server is running smoothly',
    timestamp: new Date().toISOString(),
  });
});

// -------------------- Error Handling --------------------
// Catch-all for unknown routes (404 Not Found)
app.use((req, res) => {
  res.status(404).json({
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
});

// Global error-handling middleware (4 parameters tells Express this handles errors)
app.use((err, req, res, next) => {
  console.error('Server Error:', err.stack);
  res.status(err.status || 500).json({
    message: err.message || 'Internal Server Error',
  });
});

// -------------------- Start Server --------------------
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
