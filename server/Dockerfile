# ─── Server Dockerfile ──────────────────────────────────────
FROM node:20-alpine AS base

WORKDIR /app

# Install dependencies
COPY package.json package-lock.json* ./
RUN npm install

# Copy prisma schema and generate client
COPY prisma ./prisma
RUN npx prisma generate

# Copy source code
COPY . .

# Build TypeScript
RUN npm run build

# Run migrations, seed, and start
CMD ["sh", "-c", "npx prisma migrate deploy && npm run db:seed && npm start"]

EXPOSE 4000
