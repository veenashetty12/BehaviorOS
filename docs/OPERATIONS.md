# BehaviorOS Operations, Backup, Migration & Rollback Runbook

## 1. Health & Uptime Monitoring
- **Health endpoint:** `GET /api/health` (unauthenticated, IP rate-limited).
  - Returns `200 { status: "ok", db: "connected", latencyMs, timestamp }` when PostgreSQL is reachable.
  - Returns `503 { status: "degraded", db: "unreachable" }` if the database fails `SELECT 1`.
- **Error & performance monitoring:** Sentry (`@sentry/nextjs`) captures client (`tracesSampleRate: 0.1`) and server (`tracesSampleRate: 0.05`) errors with `authorization` and `cookie` headers stripped.
- **Structured logs:** `src/lib/logger.ts` emits single-line JSON (`ts`, `level`, `event`, `route`, `userId`, `status`, `durationMs`) for Vercel Log Drains / Axiom / Datadog.

## 2. Backup & Recovery (PostgreSQL / Neon)
- **Automated backups:** Neon provides continuous Point-in-Time Recovery (PITR) snapshots.
  - **Target RPO:** ≤ 5 minutes (PITR WAL stream).
  - **Target RTO:** ≤ 30 minutes (branch/restore from timestamp).
- **Logical backup / verification (monthly or before major migrations):**
  ```bash
  pg_dump "$DATABASE_URL" --format=custom --no-owner --file="backup-$(date +%Y%m%d).dump"
  ```
- **User-level data portability (GDPR Art. 15 / 17):**
  - `POST /api/account/export` exports all user data as JSON.
  - `DELETE /api/account` soft-deletes (`deletedAt`), revokes API access immediately via `markUserDeleted()`, archives habits, and deletes the Clerk user.

## 3. Database Migration Policy (Zero-Downtime)
- All schema changes must be committed under `prisma/migrations/` via `npx prisma migrate dev`.
- Production deployments must apply migrations with:
  ```bash
  npx prisma migrate deploy
  ```
- **Expand-and-Contract rule:** Never drop/rename a column or table in the same release that removes its code references.
  1. **Expand:** Add new nullable columns/tables and deploy dual-write code.
  2. **Backfill:** Populate new columns in batches.
  3. **Contract:** Drop old columns only after the previous app version is no longer serving traffic.

## 4. Rollback Strategy
- **Application rollback (Instant, < 2 min):**
  - In Vercel: **Deployments → Previous Green Deployment → Promote to Production**.
  - Verify `/api/health` returns `200` and `/` + `/dashboard` respond normally.
- **Database rollback:**
  - Because `prisma migrate deploy` is forward-only, prefer **app rollback** when migrations follow Expand-and-Contract.
  - For catastrophic data corruption, restore a Neon PITR branch to the timestamp immediately preceding the incident, verify `SELECT count(*)`, and swap `DATABASE_URL` in Vercel.
