# =============================================================================
# Stage 1: Build Vite React application
# =============================================================================
FROM node:20-slim AS builder

WORKDIR /app

COPY package*.json ./
RUN npm ci --legacy-peer-deps

COPY . .

# Vite bakes VITE_* env vars at build time
ARG VITE_LLM_BACKEND_BASE_URL=http://localhost:3502/graphql
ARG VITE_LLM_CLOUD_BACKEND_BASE_URL=http://localhost:3502/graphql
ARG VITE_LLM_BACKEND_BASE_URL_REST=http://localhost:3502
ARG VITE_LLM_BACKEND_FETCH_BASE_URL=http://localhost:3502
# Empty = same origin (Nginx proxies /content, /videos, /upload... to video-server)
ARG VITE_LLM_BACKEND_BASE_URL_NODE=
ARG VITE_API_URL=http://localhost:3502

ENV VITE_LLM_BACKEND_BASE_URL=$VITE_LLM_BACKEND_BASE_URL
ENV VITE_LLM_CLOUD_BACKEND_BASE_URL=$VITE_LLM_CLOUD_BACKEND_BASE_URL
ENV VITE_LLM_BACKEND_BASE_URL_REST=$VITE_LLM_BACKEND_BASE_URL_REST
ENV VITE_LLM_BACKEND_FETCH_BASE_URL=$VITE_LLM_BACKEND_FETCH_BASE_URL
ENV VITE_LLM_BACKEND_BASE_URL_NODE=$VITE_LLM_BACKEND_BASE_URL_NODE
ENV VITE_API_URL=$VITE_API_URL

RUN npm run build

# =============================================================================
# Stage 2: Serve static bundle with Nginx
# =============================================================================
FROM nginx:alpine

COPY --from=builder /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
