const bcrypt = require('bcryptjs');

// In-memory fallback repository: activates only if MongoDB is unreachable
let users = [
  {
    _id: 'usr_admin_default',
    name: 'Municipal Committee Officer',
    email: 'admin@cityfix.org',
    password: bcrypt.hashSync('AdminPass2026!', 10),
    role: 'committee',
    phone: '+91 98765 43210',
    createdAt: new Date()
  }
];
let complaints = [];
let notifications = [];

// Helper calculation for distance between GPS coordinates in meters (Haversine formula)
function getDistanceMeters(lat1, lon1, lat2, lon2) {
  const R = 6371e3; // metres
  const φ1 = (lat1 * Math.PI) / 180;
  const φ2 = (lat2 * Math.PI) / 180;
  const Δφ = ((lat2 - lat1) * Math.PI) / 180;
  const Δλ = ((lon2 - lon1) * Math.PI) / 180;

  const a =
    Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
    Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return R * c; // in metres
}

module.exports = {
  users,
  complaints,
  notifications,
  getDistanceMeters,
  getMemoryUserByEmail: (email) => users.find((u) => u.email && u.email.toLowerCase() === email.toLowerCase()),
  getMemoryUserById: (id) => users.find((u) => u._id.toString() === id.toString()),
  addMemoryUser: (userData) => {
    const newUser = {
      _id: 'usr_' + Date.now() + '_' + Math.random().toString(36).substr(2, 5),
      ...userData,
      createdAt: new Date()
    };
    users.push(newUser);
    return newUser;
  },
  findNearbyComplaint: (lat, lng, radiusMeters = 30) => {
    return complaints.find(c => {
      if (c.status === 'Closed') return false;
      const dist = getDistanceMeters(lat, lng, c.latitude, c.longitude);
      return dist <= radiusMeters;
    });
  }
};
