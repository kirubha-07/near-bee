# ==============================================================================
# Multi-stage Dockerfile for Near-Bee Hyperlocal Platform (TanStack Start + Vite)
# Stage 1: Build stage with Bun for ultra-fast dependency resolution and build
# Stage 2: Minimal hardened slim runtime stage
# ==============================================================================

# ----------------- Stage 1: Builder -----------------
FROM oven/bun:1-slim AS builder

WORKDIR /app

# Set build-time environment
ENV NODE_ENV=production
ENV NITRO_PRESET=node-server

# Build-time arguments for client-side baked environment variables
ARG VITE_SUPABASE_URL
ARG VITE_SUPABASE_PUBLISHABLE_KEY
ARG VITE_SUPABASE_PROJECT_ID
ARG VITE_LOOKER_EMBED_URL

ENV VITE_SUPABASE_URL=$VITE_SUPABASE_URL
ENV VITE_SUPABASE_PUBLISHABLE_KEY=$VITE_SUPABASE_PUBLISHABLE_KEY
ENV VITE_SUPABASE_PROJECT_ID=$VITE_SUPABASE_PROJECT_ID
ENV VITE_LOOKER_EMBED_URL=$VITE_LOOKER_EMBED_URL

# Install build dependencies
COPY package.json bun.lock* bunfig.toml* ./
RUN --mount=type=cache,target=/root/.bun/install/cache bun install --frozen-lockfile

# Copy application source code
COPY . .

# Build production assets (Vite client bundle & TanStack Start SSR output)
RUN bun run build

# ----------------- Stage 2: Production Runtime -----------------
FROM oven/bun:1-slim AS runner

WORKDIR /app

ENV NODE_ENV=production
ENV PORT=3000
ENV HOST=0.0.0.0

# Create non-root system user for security
RUN groupadd -g 1001 nearbee && \
    useradd -u 1001 -g nearbee -m -s /bin/bash nearbee

# Copy build artifacts and package metadata from builder
COPY --from=builder --chown=nearbee:nearbee /app/package.json ./package.json
COPY --from=builder --chown=nearbee:nearbee /app/.output ./.output

# Expose web server port
EXPOSE 3000

USER nearbee

# Start web application
CMD ["node", ".output/server/index.mjs"]
