# Multi-stage Dockerfile for CityFix MERN Application
FROM node:18-alpine AS builder

WORKDIR /app

# Copy root and package definitions
COPY package*.json ./
COPY client/package*.json ./client/
COPY server/package*.json ./server/

# Install client dependencies & build production assets
RUN cd client && npm ci
COPY client/ ./client/
RUN npm run build

# Install server production dependencies
RUN cd server && npm ci --only=production
COPY server/ ./server/

# Production Runner Stage
FROM node:18-alpine AS runner

WORKDIR /app
ENV NODE_ENV=production

COPY package*.json ./
COPY --from=builder /app/server ./server
COPY --from=builder /app/client/dist ./client/dist

EXPOSE 5000

CMD ["node", "server/server.js"]
