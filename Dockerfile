# ── Stage 1: Builder ─────────────────────────────────────────────────────────
# Install ALL dependencies (dev + prod) and compile both the frontend and backend.
FROM node:22-alpine AS builder

WORKDIR /app

# Copy package files first so Docker layer cache is reused on dependency installs
COPY package.json package-lock.json ./

# Install all dependencies (including devDeps needed for build)
RUN npm ci

# Copy source
COPY . .

# Build: runs "vite build" (frontend → dist/) then "esbuild server.ts" (backend → dist/server.js)
RUN npm run build


# ── Stage 2: Production runner ───────────────────────────────────────────────
# Lean production image — only what's needed to run the server.
FROM node:22-alpine AS runner

WORKDIR /app

# Copy package files and install ONLY production dependencies
COPY package.json package-lock.json ./
RUN npm ci --omit=dev

# Copy compiled dist output from the builder stage
COPY --from=builder /app/dist ./dist

# Cloud Run injects PORT at runtime; default to 3000 for local testing
ENV PORT=3000
ENV NODE_ENV=production

# Expose the port (documentation only; Cloud Run reads $PORT)
EXPOSE 3000

# Health check — Cloud Run uses this to determine readiness
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget -qO- http://localhost:${PORT}/api/health || exit 1

# Start the compiled ESM server
CMD ["node", "dist/server.js"]
