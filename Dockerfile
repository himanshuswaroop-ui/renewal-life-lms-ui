# ---------- Stage 1: Build ----------
FROM node:22.23.4-alpine AS builder

WORKDIR /app

# Install deps
COPY package*.json ./
RUN npm install --frozen-lockfile

# Copy source code
COPY . .

# Build production bundle
RUN npm run build


# ---------- Stage 2: Serve with Nginx ----------
FROM nginx:stable-alpine

# Remove default Nginx static files
RUN rm -rf /usr/share/nginx/html/*

# Copy built app from builder
COPY --from=builder /app/dist /usr/share/nginx/html

# Copy custom Nginx config
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Expose port
EXPOSE 80

# Start Nginx
CMD ["nginx", "-g", "daemon off;"]
