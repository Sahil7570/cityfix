const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const ensureDefaultAdmin = async () => {
  try {
    const User = require('../models/User');
    const adminEmail = (process.env.ADMIN_EMAIL || 'admin@cityfix.org').toLowerCase().trim();
    const adminPassword = process.env.ADMIN_PASSWORD || 'AdminPass2026!';

    let admin = await User.findOne({ email: adminEmail });
    if (!admin) {
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(adminPassword, salt);
      await User.create({
        name: 'Municipal Committee Officer',
        email: adminEmail,
        password: hashedPassword,
        role: 'committee',
        phone: '+91 98765 43210'
      });
      console.log(`[Seed] Municipal Committee Officer (${adminEmail}) automatically created in MongoDB.`);
    }
  } catch (err) {
    console.warn(`[Seed Warning] Could not auto-seed admin user: ${err.message}`);
  }
};

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/cityfix', {
      serverSelectionTimeoutMS: 5000
    });
    console.log(`MongoDB Connected: ${conn.connection.host}`);
    await ensureDefaultAdmin();
  } catch (error) {
    console.warn(`MongoDB Connection Warning: ${error.message}. App will continue operating with fallback/mock database capabilities where needed.`);
  }
};

module.exports = connectDB;
