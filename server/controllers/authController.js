const bcrypt = require('bcrypt');
const User = require('../models/User');
const generateToken = require('../utils/generateToken');

// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public
const registerUser = async (req, res) => {
  const { name, email, password } = req.body || {};

  // 1. Basic input validation
  if (!name || !email || !password) {
    return res.status(400).json({
      message: 'Please provide name, email, and password',
    });
  }

  if (password.length < 6) {
    return res.status(400).json({
      message: 'Password must be at least 6 characters long',
    });
  }

  const normalizedEmail = email.trim().toLowerCase();

  // 2. Check if a user with this email already exists
  const existingUser = await User.findOne({ email: normalizedEmail });
  if (existingUser) {
    return res.status(409).json({
      message: 'An account with this email already exists',
    });
  }

  // 3. Hash the password with bcrypt (salt rounds = 10)
  const salt = await bcrypt.genSalt(10);
  const hashedPassword = await bcrypt.hash(password, salt);

  // 4. Save the new user in MongoDB
  const user = await User.create({
    name: name.trim(),
    email: normalizedEmail,
    password: hashedPassword,
  });

  // 5. Generate a JWT so the user is logged in immediately after registering
  const token = generateToken(user._id);

  return res.status(201).json({
    message: 'User registered successfully',
    token,
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
    },
  });
};

// @desc    Authenticate user & get JWT token
// @route   POST /api/auth/login
// @access  Public
const loginUser = async (req, res) => {
  const { email, password } = req.body || {};

  // 1. Basic input validation
  if (!email || !password) {
    return res.status(400).json({
      message: 'Please provide email and password',
    });
  }

  const normalizedEmail = email.trim().toLowerCase();

  // 2. Find user and explicitly include password (hidden by default via select: false)
  const user = await User.findOne({ email: normalizedEmail }).select('+password');

  // 3. Compare plain password against stored bcrypt hash
  const isPasswordMatch = user
    ? await bcrypt.compare(password, user.password)
    : false;

  // Use the same generic message so attackers cannot guess registered emails
  if (!user || !isPasswordMatch) {
    return res.status(401).json({
      message: 'Invalid email or password',
    });
  }

  // 4. Generate a signed JWT token
  const token = generateToken(user._id);

  return res.status(200).json({
    message: 'Login successful',
    token,
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
    },
  });
};

// @desc    Get the currently logged-in user's profile
// @route   GET /api/auth/me
// @access  Private
const getMe = async (req, res) => {
  return res.status(200).json({
    user: {
      id: req.user._id,
      name: req.user.name,
      email: req.user.email,
    },
  });
};

module.exports = {
  registerUser,
  loginUser,
  getMe,
};
