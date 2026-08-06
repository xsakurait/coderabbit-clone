# Base image
FROM alpine:3.19 AS base
RUN apk update && apk add --no-cache nodejs npm openssl
WORKDIR /app

# Install dependencies
FROM base AS deps
COPY package.json package-lock.json ./
RUN npm ci

# Development
FROM base AS development
COPY --from=deps /app/node_modules ./node_modules
COPY . .
# Start dev server
CMD ["npm", "run", "dev"]

# Build for production
FROM base AS builder
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npx prisma generate
RUN npm run build

# Production
FROM base AS production
ENV NODE_ENV=production
RUN apk update && apk add --no-cache nodejs npm openssl
COPY --from=builder /app/public ./public
# Next.js standalone output
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static
CMD ["node", "server.js"]
