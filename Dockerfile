# ──────────────────────────────────────────────────────────────────
#  SnippetForge – Dockerfile
#  Multi-stage build for minimal production image
# ──────────────────────────────────────────────────────────────────

# ── Stage 1: Dependencies ──────────────────────────────────────────
FROM node:20-alpine AS deps
RUN apk add --no-cache libc6-compat python3 make g++
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci --only=production

# ── Stage 2: Builder ───────────────────────────────────────────────
FROM node:20-alpine AS builder
RUN apk add --no-cache libc6-compat python3 make g++
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY . .

# Build the Next.js app
RUN npm run build

# ── Stage 3: Runner ────────────────────────────────────────────────
FROM node:20-alpine AS runner
RUN apk add --no-cache libc6-compat
WORKDIR /app

ENV NODE_ENV=production
ENV PORT=3000
ENV HOSTNAME="0.0.0.0"

# Create a non-root user for security
RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

# Copy built output
COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

# Create the persistent data directory
RUN mkdir -p /var/data && chown nextjs:nodejs /var/data

USER nextjs

EXPOSE 3000

# DATABASE_PATH points to the persistent volume mount
ENV DATABASE_PATH=/var/data/database.db

CMD ["node", "server.js"]
