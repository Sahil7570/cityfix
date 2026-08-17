# 🏙️ CityFix - Smart City Civic Issue Reporting & Management System

CityFix is a production-grade full-stack MERN (MongoDB, Express, React, Node.js) web application designed for civic issue tracking. It empowers citizens to report infrastructure problems (potholes, streetlamp outages, garbage dumps, water leaks) via GPS pin location and photo uploads, while providing municipal officers and field workers with specialized dashboards for task dispatch and completion verification.

---

## 🌟 Key Features

- 📍 **GPS Geo-Pinning & Map Search**: Automatic device GPS location detection with OpenStreetMap reverse geocoding and Leaflet interactive map rendering.
- ⚡ **Smart 30m Duplicate Detection**: Prevents map clutter by alerting citizens to existing reports within 30 meters, allowing one-click petition support.
- 👥 **Role-Based Portals**:
  - **Citizen**: Submit issues, track repair status, upvote community reports.
  - **Municipal Committee**: Control panel to review complaints, dispatch workers, and close verified issues.
  - **Repair Worker**: Field portal to manage assigned tasks, update status, and upload photo proof of completion.
- 🔔 **In-App Notifications**: Real-time updates when complaints are assigned, updated, or closed.
- 🛡️ **Hybrid Database Resilience**: Native MongoDB Atlas integration with zero-crash in-memory fallback capabilities.

---

## 🚀 Quick Start (Development)

1. **Install Dependencies**:
   ```bash
   # Install server dependencies
   cd server && npm install

   # Install client dependencies
   cd ../client && npm install
   cd ..
   ```

2. **Configure Environment**:
   Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```

3. **Run Development Mode**:
   ```bash
   npm run dev
   ```
   - **Frontend App**: `http://127.0.0.1:5173`
   - **Backend API**: `http://127.0.0.1:5000/api/health`

---

## 🏭 Production Deployment Guide

### Option 1: Render / Railway / Heroku (Single-Service Full Stack)

1. **Build Step**:
   Set build command to:
   ```bash
   npm run build
   ```
2. **Start Command**:
   Set start command to:
   ```bash
   npm start
   ```
3. **Environment Variables**:
   Set environment variables on your host platform dashboard:
   - `NODE_ENV` = `production`
   - `PORT` = `5000` (or host provided port)
   - `MONGO_URI` = `mongodb+srv://<username>:<password>@cluster.mongodb.net/cityfix`
   - `JWT_SECRET` = `<your-secure-random-secret-key>`
   - `CLIENT_URL` = `https://your-domain.onrender.com`

---

### Option 2: Docker Container Deployment

1. **Build Container Image**:
   ```bash
   docker build -t cityfix-app .
   ```

2. **Run Docker Container**:
   ```bash
   docker run -d -p 5000:5000 \
     -e NODE_ENV=production \
     -e MONGO_URI="mongodb+srv://user:pass@cluster.mongodb.net/cityfix" \
     -e JWT_SECRET="your-secret-key" \
     --name cityfix \
     cityfix-app
   ```

---

### Option 3: Initializing Municipal Admin Account

To seed an initial Municipal Committee Admin user in your production database:
```bash
npm run seed:admin
```
*(Optionally set `ADMIN_EMAIL` and `ADMIN_PASSWORD` in your `.env` beforehand)*

---

## 📂 Project Structure

```
cityfix/
├── client/                 # React 18 + Vite + Leaflet + Tailwind CSS
│   ├── src/
│   │   ├── components/     # InteractiveMap, Navbar, LocationSearchInput
│   │   ├── context/        # AuthContext for session management
│   │   ├── pages/          # LandingPage, Dashboards, ComplaintDetails
│   │   └── services/       # Axios API client & geolocation utilities
│   └── vite.config.js
├── server/                 # Express REST API + Mongoose + JWT
│   ├── config/             # DB & Multer upload config
│   ├── controllers/        # Auth, Complaint, Notification logic
│   ├── middleware/         # JWT Protection & Role Authorization
│   ├── models/             # User, Complaint, Notification schemas
│   ├── routes/             # API routes
│   └── server.js
├── Dockerfile              # Multi-stage production container
├── vercel.json             # Vercel deployment manifest
└── package.json            # Unified production build & start scripts
```

---

## 🔐 Security & Production Hardening

- **JWT Auth**: Password hashing using `bcryptjs` (salt factor 10) with 30-day JWT tokens.
- **Route Authorization**: Strict role checking middleware for `citizen`, `committee`, and `worker` actions.
- **Sanitized Errors**: Global Express error handler suppresses internal server stack traces when `NODE_ENV === 'production'`.
- **CORS Restricted**: Controlled origin whitelist support via `CLIENT_URL`.
