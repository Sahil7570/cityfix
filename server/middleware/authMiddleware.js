const jwt = require('jsonwebtoken');
const User = require('../models/User');

const JWT_SECRET = process.env.JWT_SECRET || 'cityfix_secret_key_2026';

const protect = async (req, res, next) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      token = req.headers.authorization.split(' ')[1];
      const decoded = jwt.verify(token, JWT_SECRET);

      // Check if DB is connected and id is valid ObjectId
      const mongoose = require('mongoose');
      const isDbConnected = User.db && User.db.readyState === 1;

      if (isDbConnected && mongoose.Types.ObjectId.isValid(decoded.id)) {
        req.user = await User.findById(decoded.id).select('-password');
      } else {
        // Fallback user from memory store if DB is offline or ID is memory-based
        const { getMemoryUserById } = require('../store/memoryStore');
        req.user = getMemoryUserById(decoded.id);
      }

      if (!req.user) {
        return res.status(401).json({ message: 'User not found or unauthenticated' });
      }

      return next();
    } catch (error) {
      console.error('Auth protect error:', error);
      return res.status(401).json({ message: 'Not authorized, token failed' });
    }
  }

  if (!token) {
    return res.status(401).json({ message: 'Not authorized, no token' });
  }
};

// Public endpoints can use this to personalize results when a valid token is present
// without blocking guests from viewing the public complaint feed.
const attachUser = async (req, res, next) => {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) return next();

  try {
    const decoded = jwt.verify(header.split(' ')[1], JWT_SECRET);
    const mongoose = require('mongoose');
    const isDbConnected = User.db && User.db.readyState === 1;

    if (isDbConnected && mongoose.Types.ObjectId.isValid(decoded.id)) {
      req.user = await User.findById(decoded.id).select('-password');
    } else {
      const { getMemoryUserById } = require('../store/memoryStore');
      req.user = getMemoryUserById(decoded.id);
    }
  } catch (error) {
    // The feed remains public; protected routes still enforce authentication via protect.
  }

  next();
};

const authorizeRoles = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({
        message: `Role (${req.user ? req.user.role : 'none'}) is not authorized to access this resource`
      });
    }
    next();
  };
};

module.exports = { protect, attachUser, authorizeRoles, JWT_SECRET };
