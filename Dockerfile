FROM node:20-alpine AS base
WORKDIR /app

# Install dependencies
FROM base AS deps
COPY package.json package-lock.json* ./
# Install all dependencies (including dev) first to handle scripts
RUN npm ci --frozen-lockfile

FROM base AS builder
COPY --from=deps /app/node_modules ./node_modules
COPY . .

# Build arguments for environment variables
ARG NODE_ENV=production
ARG BACKEND_URL
ARG AUTH_SECURE_COOKIES=true
ARG NEXT_PUBLIC_APP_NAME="EV Charge Admin"
ARG NEXT_PUBLIC_ENABLE_MSW=false

# Set environment variables for build
ENV NODE_ENV=${NODE_ENV}
ENV BACKEND_URL=${BACKEND_URL}
ENV AUTH_SECURE_COOKIES=${AUTH_SECURE_COOKIES}
ENV NEXT_PUBLIC_APP_NAME=${NEXT_PUBLIC_APP_NAME}
ENV NEXT_PUBLIC_ENABLE_MSW=${NEXT_PUBLIC_ENABLE_MSW}

# Build the application
RUN npm run build

FROM base AS runner
WORKDIR /app

ENV NODE_ENV=production

# Copy built application
COPY --from=builder /app/.next ./.next
COPY --from=builder /app/public ./public
COPY --from=builder /app/package.json ./package.json
COPY --from=builder /app/node_modules ./node_modules

EXPOSE 3000

CMD ["npm", "start"]

