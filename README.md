# BehaviorOS

> Personal Behavior Intelligence Platform — discover what drives your habits, understand why routines break, and predict failure before it happens.

![Next.js](https://img.shields.io/badge/Next.js-16-black?style=flat-square)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?style=flat-square)
![Prisma](https://img.shields.io/badge/Prisma-6-2D3748?style=flat-square)
![Clerk](https://img.shields.io/badge/Auth-Clerk-6C47FF?style=flat-square)
![Vitest](https://img.shields.io/badge/Tests-Vitest%20%2B%20Playwright-6E9F18?style=flat-square)

---

## Live Demo & Walkthrough

- **Live App:** https://behavior-os-delta.vercel.app/
- **Interactive 120-Day Showcase:** https://behavior-os-delta.vercel.app/demo — explore 4 months of habit consistency, 365-day heatmap, failure root-cause analysis, time-of-day performance, habit stacks, and weekly reports with zero login required.
- **Walkthrough Video:** [behavioros-demo.webm](https://github.com/user-attachments/assets/d03cf63e-4fe5-408a-8984-bc9328464f9c)

---

## Screenshots

### Landing Page (Scrolltide-Inspired Motion & Live Telemetry)
![BehaviorOS Landing Hero](docs/screenshots/landing-hero.png)

### Interactive Live Behavior Simulator
![BehaviorOS Live Behavior Simulator](docs/screenshots/landing-simulator.png)

### 120-Day Interactive Showcase — Dashboard
![BehaviorOS 120-Day Demo Dashboard](docs/screenshots/demo-dashboard.png)

### 120-Day Interactive Showcase — 4-Month Analytics & Heatmap
![BehaviorOS 4-Month Analytics](docs/screenshots/demo-analytics.png)

---

## Core Features (Active & Zero-Cost Free Forever)

| Area | Features |
|---|---|
| **Intelligence & Analytics** | Pearson $r$ correlation engine ($n \ge 14$, two-tailed $p < 0.05$ filtering), 4-factor daily failure risk scoring, failure root-cause analysis, 365-day activity heatmap, habit-stacking co-occurrence lift, time-of-day performance |
| **Rule-Based Weekly Digest** | Structured Sunday behavioral report with per-habit breakdown, sleep/energy/mood averages, and `#1` priority fix (zero-cost rule-based engine) |
| **Habit & Goal Tracking** | Up to 5 active habits (good/bad), 60-second daily biometric check-ins (mood, energy 1–10, sleep hours), curated habit templates, goal linking, streak recovery ("Comeback Card") |
| **Delivery & Sharing** | Scheduled cron support (nightly compute, push reminders), Web Push notifications, shareable `1200×630` OG report cards |
| **PWA & Privacy** | Installable PWA (`manifest.json` + service worker), one-click JSON data export, soft-delete account flow (`deletedAt`) with immediate API revocation |
| **Zero-Cost Mode** | 100% Free Forever (`PRO_PLAN_ACTIVE = false`, `PAYMENTS_ENABLED = false`, `AI_COACHING_ENABLED = false`, `EMAIL_REPORTS_ENABLED = false`) — all intelligence engines unlocked with zero recurring API/billing cost |

---

## Tech Stack

- **Frontend:** Next.js 16 (App Router, Webpack production build), React 19, TypeScript 5, Tailwind CSS 3.4, Framer Motion, Recharts, SWR
- **Backend:** Next.js API Routes, Prisma ORM 6, Zod validation
- **Database & Cache:** Neon PostgreSQL (serverless), Upstash Redis (rate limiting with in-memory fallback; response caching with no-op fallback when unset)
- **Auth & Security:** Clerk (`src/proxy.ts` with immediate public marketing/demo pass-through), strict Origin/Referer CSRF validation, Upstash rate limiting (`60 req/min/user`), security headers (CSP, HSTS, `X-Frame-Options`, `nosniff`, `Permissions-Policy`)
- **Intelligence Layer:** Pure TypeScript statistical & rule-based engines (Pearson correlation with Student-$t$ $p$-value filtering, failure-pattern aggregation, 4-factor daily risk scoring, rule-based weekly digest)
- **CI/CD & Testing:** Vitest (`@vitest/coverage-v8`), Playwright E2E, GitHub Actions (`.github/workflows/ci.yml`), and `Jenkinsfile`

---

## Architecture

```
Client (Next.js App Router + PWA)
  │
  ├── Clerk Proxy Auth (src/proxy.ts — public / & /demo pass-through)
  ├── Route Handlers: CSRF Origin/Referer + Zod Validation + apiGuard() (Auth & Rate Limit)
  │
  ├── /api/checkins ──► after() background compute ──► Correlation & Risk Engines
  ├── /api/analytics/* ──► Redis Cache / Neon PostgreSQL (Heatmap, Stacks, Time-of-Day, Recovery)
  ├── /api/reports ──► Rule-Based Weekly Digest (cached in Redis + WeeklyReport)
  ├── /api/og/report ──► Edge ImageResponse (1200×630 share card)
  └── /api/cron/* ──► Scheduled compute & Web Push reminders
```

---

## Intelligence Layer (Honest Design)

1. **Statistical Correlation Engine (`src/lib/engines/correlation.ts`)**
   - Computes Pearson $r$ between biometrics (`sleep`, `energy`, `mood_score`) and per-habit completion.
   - Requires at least **14 paired days** (`MIN_PAIRED_DAYS = 14`) and two-tailed **$p < 0.05$** significance via Student's $t$-distribution before persisting results.
   - Replaces records atomically inside `prisma.$transaction`.
2. **Rule-Based Daily Risk Scoring (`src/lib/engines/prediction.ts`)**
   - Pure, explainable 4-factor scoring (today's biometrics, recent 7-day failure count, day-of-week history, 30-day failure rate) producing a `0–100` score and factor breakdown.
   - Intentionally rule-based and explainable rather than black-box ML on small per-user datasets.
3. **Failure Pattern Analysis (`src/lib/engines/failure-analysis.ts`)**
   - Identifies peak failure days, top user-reported reasons, and low-sleep/low-energy failure conditions.
4. **Rule-Based Weekly Digest (`src/lib/ai.ts`)**
   - Generates structured weekly summaries, top insights, and `#1` concrete next action deterministically from user logs with zero external LLM cost.

---

## Environment Variables

See [`.env.example`](.env.example) for the complete template:

| Variable | Required | Purpose |
|---|---|---|
| `DATABASE_URL` | Yes | Neon PostgreSQL connection string (use pooled `-pooler` URL in serverless) |
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`, `CLERK_SECRET_KEY`, `CLERK_WEBHOOK_SECRET` | Yes | Clerk authentication and user sync webhook |
| `CRON_SECRET` | Yes (prod) | Bearer token securing `/api/cron/*` endpoints |
| `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` | Recommended (prod) | Distributed rate limiting and analytics response caching |
| `NEXT_PUBLIC_VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `VAPID_SUBJECT` | Optional | Enables browser Web Push reminders |
| `NEXT_PUBLIC_SENTRY_DSN`, `NEXT_PUBLIC_POSTHOG_KEY` | Optional | Error tracking and product funnel analytics |

---

## Getting Started

```bash
# 1. Install dependencies
npm ci

# 2. Configure environment variables
cp .env.example .env.local
# Fill in DATABASE_URL, Clerk keys, and optional service keys

# 3. Apply database migrations and generate Prisma client
npx prisma migrate deploy
npx prisma generate

# 4. Run development server
npm run dev
```

Production build (Webpack is configured by default for cross-platform stability):

```bash
npm run build
npm start
```

---

## Testing & CI

```bash
# TypeScript & ESLint
npx tsc --noEmit
npm run lint

# Unit tests + v8 coverage (real engine modules, CSRF, plan, timezone, risk, cache)
npm run test:coverage

# Playwright E2E smoke tests (requires running app)
npx playwright test
```

- **GitHub Actions** (`.github/workflows/ci.yml`) runs type-check, lint, `test:coverage`, and production build on PRs and pushes to `main`.
- **Jenkins** (`Jenkinsfile`) mirrors the same stages for local/self-hosted Windows or Linux CI verification.
