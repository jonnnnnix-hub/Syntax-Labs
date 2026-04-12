# Multi-stage build for NestJS + Prisma production image
FROM node:20-alpine AS builder

# Install build dependencies
RUN apk add --no-cache python3 make g++ && corepack enable

WORKDIR /app

# Copy package files and yarn config
COPY package.json yarn.lock .yarnrc.yml ./

# Install ALL dependencies (locked versions from yarn.lock)
RUN yarn install --immutable

# Copy source code
COPY . .

# Generate Prisma Client
RUN npx prisma generate

# Build the application
RUN yarn build

# Production dependencies stage
FROM node:20-alpine AS prod-deps

RUN corepack enable

WORKDIR /app

COPY package.json yarn.lock .yarnrc.yml ./

# Strip devDependencies from package.json, then install only production deps
# --no-immutable is required because we intentionally modified package.json
RUN node -e "const p=require('./package.json'); delete p.devDependencies; require('fs').writeFileSync('package.json', JSON.stringify(p, null, 2));" && \
    yarn install --no-immutable

# Generate Prisma Client into production node_modules
COPY prisma ./prisma
RUN npx prisma generate

# Production stage
FROM node:20-alpine

# Install runtime dependencies
RUN apk add --no-cache dumb-init

WORKDIR /app

# Copy package.json for metadata
COPY package.json ./

# Copy production-only node_modules (includes Prisma Client + CLI)
COPY --from=prod-deps /app/node_modules ./node_modules

# Copy Prisma schema for migrations
COPY prisma ./prisma

# Copy built application from builder stage
COPY --from=builder /app/dist ./dist

# Create non-root user
RUN addgroup -g 1001 -S nodejs && \
    adduser -S nodejs -u 1001

# Change ownership
RUN chown -R nodejs:nodejs /app

# Switch to non-root user
USER nodejs

# Expose port
EXPOSE 3000

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD node -e "require('http').get('http://localhost:3000/health', (r) => {process.exit(r.statusCode === 200 ? 0 : 1)})"

# Start the application with dumb-init
CMD ["dumb-init", "node", "dist/src/main.js"]
