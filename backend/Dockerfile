
# Build stage
FROM node:22-bookworm-slim AS deps

WORKDIR /app

# Install tools required for native dependencies
RUN apt-get update && apt-get install -y \
    python3 \
    make \
    g++ \
    && rm -rf /var/lib/apt/lists/*

COPY package*.json ./

RUN npm ci --omit=dev

# Production stage
FROM node:22-bookworm-slim AS production

WORKDIR /app

# Create a non-root user
RUN groupadd --system appgroup && \
    useradd --system --gid appgroup appuser

# Copy dependencies and application source
COPY --from=deps /app/node_modules ./node_modules
COPY src ./src

# Create persistent database directory
RUN mkdir -p /app/data && \
    chown -R appuser:appgroup /app

USER appuser

EXPOSE 5000

CMD ["node", "src/index.js"]
