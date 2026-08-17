const rateLimit = require('express-rate-limit');

// Rate limiter for authentication routes (login, register)
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 20, // 20 attempts per 15 minutes
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    message: 'Too many authentication attempts from this IP address. Please try again after 15 minutes.'
  }
});

// Rate limiter for AI Vision photo analysis endpoint
const aiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 40, // 40 AI analysis requests per 15 minutes
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    message: 'AI Vision analysis rate limit reached. Please wait a few minutes before analyzing more photos.'
  }
});

// General API rate limiter for standard endpoints
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 400, // 400 requests per 15 minutes per IP
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    message: 'Too many API requests from this IP address. Please slow down.'
  }
});

module.exports = {
  authLimiter,
  aiLimiter,
  apiLimiter
};
