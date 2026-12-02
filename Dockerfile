# syntax=docker/dockerfile:1

FROM oven/bun:1
WORKDIR /app

# Install ALL deps (the TypeScript compiler is a devDependency).
COPY package.json bun.lock* ./
RUN --mount=type=cache,target=/root/.bun/install/cache \
    bun install --frozen-lockfile --ignore-scripts

# Copy source (includes drizzle/ migrations)
COPY . .

RUN bun run build

ENV NODE_ENV=production

# SQLite database file. Mount a volume over /app/data to persist it.
ENV DATABASE_PATH=/app/data/boostify.db

# Give the non-root user ownership of the app and the database directory
RUN mkdir -p /app/data && chown -R bun:bun /app
USER bun

# Pending Drizzle migrations are applied automatically when the db module is
# imported, so there is no separate schema-push step.
CMD ["bun", "run", "start"]
