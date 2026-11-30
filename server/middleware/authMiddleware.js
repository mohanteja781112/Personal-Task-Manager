const jwt = require('jsonwebtoken');
const User = require('../models/User');

/**
 * Auth middleware: verifies the Bearer JWT in the Authorization header
 * and attaches the authenticated user document to req.user.
 */
const protect = async (req, res, next) => {
  const authHeader = req.headers.authorization;

  // 1. Check for "Authorization: Bearer <token>" header
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      message: 'Not authorized: missing or malformed token',
    });
  }

  const token = authHeader.split(' ')[1];

  try {
    // 2. Verify signature and expiration using JWT_SECRET
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // 3. Load user from MongoDB (password is excluded by default via select: false)
    const user = await User.findById(decoded.id);
    if (!user) {
      return res.status(401).json({
        message: 'Not authorized: user no longer exists',
      });
    }

    // 4. Attach user to req so downstream controllers know who is making the request
    req.user = user;
    next();
  } catch (error) {
    return res.status(401).json({
      message: 'Not authorized: token is invalid or expired',
    });
  }
};

module.exports = { protect };
