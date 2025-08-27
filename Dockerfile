# 1. Base stage for installing dependencies
FROM node:20-alpine AS base
WORKDIR /app
COPY package.json .

# 2. Dependencies stage
FROM base AS deps
RUN npm install --only=production

# 3. Builder stage
FROM base AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npm run build

# 4. Runner stage (final image)
FROM node:20-alpine AS runner
WORKDIR /app

ENV NODE_ENV=production

COPY --from=builder /app/public ./public
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static

# The Next.js server is now started on port 3000 by default.
# The following line is not strictly necessary as this is the default,
# but it's good practice to document it.
EXPOSE 3000

# This will run the server.js file created by the standalone build output.
CMD ["node", "server.js"]
