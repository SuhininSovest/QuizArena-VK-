# ─── Client Dockerfile ──────────────────────────────────────
FROM node:20-alpine AS base

WORKDIR /app

# Install dependencies
COPY package.json package-lock.json* ./
RUN npm install

# Copy source code
COPY . .

# Build Next.js
ENV NEXT_PUBLIC_API_URL=http://localhost:4000/api
ENV NEXT_PUBLIC_SOCKET_URL=http://localhost:4000
RUN npm run build

# Production
ENV NODE_ENV=production
CMD ["npm", "start"]

EXPOSE 3000
