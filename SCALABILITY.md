# Scalability Notes

## Current Design

- **Monolithic API** with versioned routes (`/api/v1/...`) and a clear split: `routes` → `controllers` → `validators`, shared `middleware` and `lib`.
- **Single PostgreSQL** database; Prisma for schema and migrations.
- **Stateless JWT** auth: no server-side session store, so any instance can serve any request.

## Horizontal Scaling

1. **Run multiple API instances** behind a load balancer (e.g. Nginx, AWS ALB, Cloud Run). No code change needed; JWT is stateless.
2. **Database:** Use connection pooling (e.g. PgBouncer) and ensure `DATABASE_URL` supports it. Prisma’s default pool size is fine for moderate load; tune as needed.
3. **Health check:** Use `GET /health` for LB health checks.

## Caching (Optional)

- **Redis** for:
  - Rate-limit state (e.g. `express-rate-limit` with Redis store) across instances.
  - Caching frequently read, rarely changed data (e.g. user profile by id) with short TTL to reduce DB load.
- Add `REDIS_URL` and a small Redis client wrapper; keep cache invalidation simple (e.g. TTL only) to avoid complexity.

## Logging & Observability

- Add a logging library (e.g. Pino) and log request id, method, path, status, duration, and errors.
- In production: send logs to a central system (e.g. Cloud Logging, Datadog) and add minimal metrics (request count, latency, error rate) for alerts and scaling decisions.

## Microservices (If You Split Later)

- Extract domains (e.g. “auth”, “tasks”) into separate services with their own DB or schema.
- Keep JWT as the contract: auth service issues tokens; other services validate JWT and use `userId`/`role` only (no shared DB for sessions).
- Use message queues (e.g. RabbitMQ, SQS) for async workflows if needed; avoid distributed transactions where possible.

## Summary

| Concern | Recommendation |
|--------|-----------------|
| More traffic | Multiple API instances + load balancer; connection pooling for DB. |
| Rate limiting across instances | Redis-backed rate limiter. |
| Less DB load | Optional Redis cache for hot read paths. |
| Observability | Structured logging + metrics + health endpoint. |
| Future split | Stateless JWT and module boundaries make it easier to extract services later. |

The current structure (versioned API, clear layers, validation, and auth middleware) is ready for these steps without a full rewrite.
