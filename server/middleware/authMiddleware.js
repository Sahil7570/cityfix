const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const User = require('../models/User');
const { getMemoryUserById } = require('../store/memoryStore');

const JWT_SECRET = process.env.JWT_SECRET || 'cityfix_secret_key_2026';

// Helper to find user from MongoDB or in-memory fallback
async function findUserById(id) {
  const isDbConnected = User.db && User.db.readyState === 1;
  if (isDbConnected && mongoose.Types.ObjectId.isValid(id)) {
    return await User.findById(id).select('-password');
  }
  return getMemoryUserById(id);
}

// Middleware to protect private routes
const protect = async (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (authHeader && authHeader.startsWith('Bearer ')) {
    try {
      const token = authHeader.split(' ')[1];
      const decoded = jwt.verify(token, JWT_SECRET);

      req.user = await findUserById(decoded.id);

      if (!req.user) {
        return res.status(401).json({ message: 'User not found or unauthenticated' });
      }

      return next();
    } catch (error) {
      console.error('Auth protect error:', error);
      return res.status(401).json({ message: 'Not authorized, token failed' });
    }
  }

  return res.status(401).json({ message: 'Not authorized, no token' });
};

// Optional user attachment for public routes
const attachUser = async (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) return next();

  try {
    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = await findUserById(decoded.id);
  } catch (error) {
    // Keep route public even if token is invalid
  }

  next();
};

// Role-based access control
const authorizeRoles = (...roles) => {
  return (req, res, next) => {
    const effectiveRoles = roles.includes('committee') && !roles.includes('admin')
      ? [...roles, 'admin']
      : roles;

    if (!req.user || !effectiveRoles.includes(req.user.role)) {
      return res.status(403).json({
        message: `Role (${req.user ? req.user.role : 'none'}) is not authorized to access this resource`
      });
    }
    next();
  };
};

module.exports = { protect, attachUser, authorizeRoles, JWT_SECRET };

