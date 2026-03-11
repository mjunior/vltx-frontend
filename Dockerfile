# syntax=docker/dockerfile:1

FROM node:20-alpine AS build
WORKDIR /app

# Install dependencies first for better layer caching
COPY package*.json ./
RUN npm ci

# Build Angular SSR app
COPY . .
RUN npm run build

FROM node:20-alpine AS runtime
ENV NODE_ENV=production
WORKDIR /app

# Create non-root user
RUN addgroup -S nodejs && adduser -S angular -G nodejs

# Install only production dependencies
COPY package*.json ./
RUN npm ci --omit=dev && npm cache clean --force

# Copy SSR build artifacts
COPY --from=build --chown=angular:nodejs /app/dist ./dist

USER angular
EXPOSE 8080

# Railway injects PORT automatically; app already reads process.env.PORT
CMD ["node", "dist/marketplace-frontend/server/server.mjs"]
