const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const { JWT_SECRET } = require('../middleware/authMiddleware');
const memoryStore = require('../store/memoryStore');

const generateToken = (id) => {
  return jwt.sign({ id }, JWT_SECRET, { expiresIn: '30d' });
};

// @desc Register user
// @route POST /api/auth/register
exports.registerUser = async (req, res) => {
  try {
    const { name, email, password, role, phone } = req.body;
    const normalizedEmail = String(email || '').trim().toLowerCase();

    if (!name || !normalizedEmail || !password) {
      return res.status(400).json({ message: 'Please include all required fields' });
    }

    const requestedRole = role || 'citizen';
    const userRole = ['citizen', 'committee', 'worker'].includes(requestedRole) ? requestedRole : 'citizen';

    // DB mode vs Memory mode check
    const isDbConnected = User.db && User.db.readyState === 1;

    if (isDbConnected) {
      const userExists = await User.findOne({ email: normalizedEmail });
      if (userExists) {
        return res.status(400).json({ message: 'User with this email already exists' });
      }

      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(password, salt);

      const user = await User.create({
        name,
        email: normalizedEmail,
        password: hashedPassword,
        role: userRole,
        phone: phone || ''
      });

      return res.status(201).json({
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        phone: user.phone,
        token: generateToken(user._id)
      });
    } else {
      // Memory Store Fallback
      const existing = memoryStore.getMemoryUserByEmail(normalizedEmail);
      if (existing) {
        return res.status(400).json({ message: 'User with this email already exists' });
      }

      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(password, salt);

      const newUser = memoryStore.addMemoryUser({
        name,
        email: normalizedEmail,
        password: hashedPassword,
        role: userRole,
        phone: phone || ''
      });

      return res.status(201).json({
        _id: newUser._id,
        name: newUser.name,
        email: newUser.email,
        role: newUser.role,
        phone: newUser.phone,
        token: generateToken(newUser._id)
      });
    }
  } catch (error) {
    console.error('Register error:', error);
    res.status(500).json({ message: 'Server error during registration', error: error.message });
  }
};

// @desc Login user
// @route POST /api/auth/login
exports.loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;
    const normalizedEmail = String(email || '').trim().toLowerCase();

    if (!normalizedEmail || !password) {
      return res.status(400).json({ message: 'Please provide email and password' });
    }

    const isDbConnected = User.db && User.db.readyState === 1;

    let user;
    if (isDbConnected) {
      user = await User.findOne({ email: normalizedEmail });
    } else {
      user = memoryStore.getMemoryUserByEmail(normalizedEmail);
    }

    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      phone: user.phone,
      token: generateToken(user._id)
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Server error during login', error: error.message });
  }
};

// @desc Get current user profile
// @route GET /api/auth/me
exports.getMe = async (req, res) => {
  res.json({
    _id: req.user._id,
    name: req.user.name,
    email: req.user.email,
    role: req.user.role,
    phone: req.user.phone
  });
};

// @desc Get list of workers (for municipal committee assignment dropdown)
// @route GET /api/auth/workers
exports.getWorkers = async (req, res) => {
  try {
    const isDbConnected = User.db && User.db.readyState === 1;
    if (isDbConnected) {
      const workers = await User.find({ role: 'worker' }).select('_id name email phone');
      return res.json(workers);
    } else {
      const workers = memoryStore.users
        .filter((u) => u.role === 'worker')
        .map((u) => ({ _id: u._id, name: u.name, email: u.email, phone: u.phone }));
      return res.json(workers);
    }
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch workers' });
  }
};
