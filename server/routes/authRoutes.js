const express = require('express');
const { registerUser, loginUser, getMe } = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

// POST /api/auth/register (Public)
router.post('/register', registerUser);

// POST /api/auth/login (Public)
router.post('/login', loginUser);

// GET /api/auth/me (Private — requires valid JWT)
router.get('/me', protect, getMe);

module.exports = router;
