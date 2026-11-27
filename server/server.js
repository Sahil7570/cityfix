const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const dotenv = require('dotenv');

// Load environment variables from local or parent directory
const localEnv = path.resolve(__dirname, '.env');
const rootEnv = path.resolve(__dirname, '../.env');
if (fs.existsSync(localEnv)) {
  dotenv.config({ path: localEnv });
} else if (fs.existsSync(rootEnv)) {
  dotenv.config({ path: rootEnv });
} else {
  dotenv.config();
}

const connectDB = require('./config/db');

const app = express();

// Initialize Database Connection
connectDB();

// CORS Settings
app.use(cors({
  origin: process.env.CLIENT_URL || '*',
  credentials: true
}));

// Request Body Parsing
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Static directory for uploaded complaint photos
const uploadsPath = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsPath)) {
  fs.mkdirSync(uploadsPath, { recursive: true });
}
app.use('/uploads', express.static(uploadsPath));

// Rate Limiter Middleware
const { authLimiter } = require('./middleware/rateLimiter');

// API Routes
app.use('/api/auth', authLimiter, require('./routes/authRoutes'));
app.use('/api/complaints', require('./routes/complaintRoutes'));
app.use('/api/notifications', require('./routes/notificationRoutes'));

// Server Health Check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'CityFix Backend API',
    environment: process.env.NODE_ENV || 'development',
    timestamp: new Date()
  });
});

// Serve frontend build in production
const clientDistPath = path.join(__dirname, '../client/dist');
if (fs.existsSync(clientDistPath)) {
  app.use(express.static(clientDistPath));

  app.get('*', (req, res) => {
    res.sendFile(path.join(clientDistPath, 'index.html'));
  });
}

// Global Error Handler
app.use((err, req, res, next) => {
  console.error('Server error:', err);
  const statusCode = res.statusCode === 200 ? 500 : res.statusCode;
  res.status(statusCode).json({
    message: err.message || 'Internal Server Error',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`CityFix server running on port ${PORT}`);
});

