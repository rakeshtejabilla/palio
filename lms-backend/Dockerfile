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

# Install pg_dump / pg_restore and rclone for automated Google Drive backups & restore.
# pg_dump must be at least the database's version (postgres:16-alpine), and
# Debian's own postgresql-client is older, so take version 16 from the
# PostgreSQL apt repository.
RUN apt-get update && apt-get install -y --no-install-recommends \
    ca-certificates curl gnupg \
  && curl -fsSL https://www.postgresql.org/media/keys/ACCC4CF8.asc \
    | gpg --dearmor -o /usr/share/keyrings/pgdg.gpg \
  && . /etc/os-release \
  && echo "deb [signed-by=/usr/share/keyrings/pgdg.gpg] http://apt.postgresql.org/pub/repos/apt ${VERSION_CODENAME}-pgdg main" \
    > /etc/apt/sources.list.d/pgdg.list \
  && apt-get update && apt-get install -y --no-install-recommends \
    postgresql-client-16 \
    rclone \
  && apt-get purge -y --auto-remove curl gnupg \
  && rm -rf /var/lib/apt/lists/*

COPY package*.json ./
RUN npm ci --omit=dev --legacy-peer-deps

COPY --from=builder /app/dist ./dist

RUN mkdir -p /app/uploads /app/backups

ENV NODE_ENV=production
EXPOSE 3502

CMD ["node", "dist/main.js"]
