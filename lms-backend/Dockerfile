# =============================================================================
# Stage 1: Build NestJS application
# =============================================================================
FROM node:20-slim AS builder

WORKDIR /app

COPY package*.json ./
RUN npm ci --legacy-peer-deps

COPY . .
RUN npm run build

# =============================================================================
# Stage 2: Production runtime (includes postgresql-client + rclone for backups)
# =============================================================================
FROM node:20-slim AS production

WORKDIR /app

# Install pg_dump / pg_restore and rclone for automated Google Drive backups & restore
RUN apt-get update && apt-get install -y --no-install-recommends \
    postgresql-client \
    rclone \
    ca-certificates \
  && rm -rf /var/lib/apt/lists/*

COPY package*.json ./
RUN npm ci --omit=dev --legacy-peer-deps

COPY --from=builder /app/dist ./dist

RUN mkdir -p /app/uploads /app/backups

ENV NODE_ENV=production
EXPOSE 3502

CMD ["node", "dist/main.js"]
