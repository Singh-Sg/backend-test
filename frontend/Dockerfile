# Stage 1: Install dependencies and build
FROM node:20-alpine AS builder
WORKDIR /app

# Copy package.json and install dependencies
COPY frontend/package.json frontend/yarn.lock* ./
RUN yarn install --frozen-lockfile

# Copy the rest of the app and build
COPY frontend/ .
RUN yarn build

# Stage 2: Production image
FROM node:20-alpine AS runner
WORKDIR /app

# Copy necessary files from the builder stage
COPY --from=builder /app/package.json ./package.json
COPY --from=builder /app/.next ./.next
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/public ./public

# Set the Next.js production environment
ENV NODE_ENV production
# Host for Next.js to listen on inside the container
ENV NEXT_PUBLIC_BACKEND_URL http://backend:8000

# Expose Next.js default port
EXPOSE 3000

# Run the application
CMD ["yarn", "start"]