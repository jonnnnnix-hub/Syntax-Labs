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

# Production stage — copy node_modules from builder to preserve locked versions
# Previous attempts to re-resolve deps in production (npm prune, yarn workspaces focus)
# broke either NestJS module loading or Prisma CLI version pinning
FROM node:20-alpine

# Install runtime dependencies
RUN apk add --no-cache dumb-init

WORKDIR /app

# Copy package.json for metadata
COPY package.json ./

# Copy node_modules from builder — preserves exact yarn.lock versions
# This includes Prisma CLI 6.7.0 needed by the release_command (prisma migrate deploy)
COPY --from=builder /app/node_modules ./node_modules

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
