const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const path = require('path');
const fs = require('fs');
const dotenv = require('dotenv');

// Load environment variables from local or parent directory
const localEnv = path.resolve(__dirname, '../.env');
const rootEnv = path.resolve(__dirname, '../../.env');
if (fs.existsSync(localEnv)) {
  dotenv.config({ path: localEnv });
} else if (fs.existsSync(rootEnv)) {
  dotenv.config({ path: rootEnv });
} else {
  dotenv.config();
}

const User = require('../models/User');

const initAdmin = async () => {
  try {
    const mongoUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/cityfix';
    await mongoose.connect(mongoUri);
    console.log('Connected to MongoDB for initial setup...');

    const adminEmail = process.env.ADMIN_EMAIL || 'admin@cityfix.org';
    const adminPassword = process.env.ADMIN_PASSWORD || 'AdminPass2026!';

    const existingAdmin = await User.findOne({ email: adminEmail.toLowerCase() });
    if (existingAdmin) {
      console.log(`Admin user already exists: ${adminEmail}`);
      process.exit(0);
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(adminPassword, salt);

    await User.create({
      name: 'Municipal Committee Officer',
      email: adminEmail.toLowerCase(),
      password: hashedPassword,
      role: 'committee',
      phone: '+91 00000 00000'
    });

    console.log('Initial Municipal Committee Admin account created successfully!');
    console.log(`Email: ${adminEmail}`);
    process.exit(0);
  } catch (err) {
    console.error('Initial admin setup error:', err);
    process.exit(1);
  }
};

initAdmin();
