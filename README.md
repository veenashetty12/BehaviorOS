
# BehaviorOS

> Personal Behavior Intelligence Platform — discover what drives your habits, understand why routines break, and get data-backed weekly coaching.

![Next.js](https://img.shields.io/badge/Next.js-16-black?style=flat-square)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?style=flat-square)
![Prisma](https://img.shields.io/badge/Prisma-6-2D3748?style=flat-square)
![Clerk](https://img.shields.io/badge/Auth-Clerk-6C47FF?style=flat-square)
![Vitest](https://img.shields.io/badge/Tests-Vitest%20%2B%20Playwright-6E9F18?style=flat-square)

---

## Live Demo

- **Interactive 120-Day Showcase:** Visit `/demo` to explore 4 months of habit consistency, 365-day heatmap, failure root-cause analysis, time-of-day performance, habit stacks, and weekly reports with zero login required.
- **Walkthrough Video:** [behavioros-demo.webm](https://github.com/user-attachments/assets/d03cf63e-4fe5-408a-8984-bc9328464f9c)

---

## Core Features

| Area | Features |
|---|---|
| **Intelligence & Analytics** | Pearson $r$ correlation engine ($n \ge 14$, two-tailed $p < 0.05$ filtering), 4-factor daily risk scoring, failure root-cause analysis, calendar-year activity heatmap, habit-stacking co-occurrence Lift, time-of-day performance |
| **LLM Coaching** | Weekly coaching narrative powered by OpenAI `gpt-4o-mini` (cached weekly in Redis & PostgreSQL) |
| **Habit & Goal Tracking** | Good/bad habits, daily biometric check-ins (mood, energy 1–10, sleep hours), curated science-backed habit templates, goal linking, streak recovery ("Comeback Card") |
| **Delivery & Sharing** | Scheduled Vercel Cron jobs (nightly compute, Sunday email digest via Resend + React Email, daily Web Push reminders), shareable `1200×630` OG report cards |
| **PWA & Privacy** | Installable PWA (`manifest.json` + service worker), JSON data export (habits, check-ins, goals, correlations, predictions), soft-delete account flow (`deletedAt`) |
| **Billing (Scaffolded)** | Free plan active; Pro plan marked **Coming Soon** with Razorpay checkout/webhooks isolated behind `NEXT_PUBLIC_ENABLE_PAYMENTS` |

---

## Tech Stack

- **Frontend:** Next.js 16 (App Router, Webpack build), React 19, TypeScript 5, Tailwind CSS, Framer Motion, Recharts, SWR
- **Backend:** Next.js API Routes, Prisma ORM 6, Zod validation
- **Database & Cache:** Neon PostgreSQL (serverless), Upstash Redis (rate limiting with in-memory fallback; response caching with no-op fallback when unset)
- **Auth & Security:** Clerk (`src/proxy.ts`), strict Origin/Referer CSRF validation, Upstash rate limiting (`60 req/min/user`), security headers (CSP, `X-Frame-Options`, `nosniff`)
- **Intelligence Layer:** Rule-based and statistical engines (Pearson correlation with Student-$t$ $p$-value filtering, failure-pattern aggregation, weighted daily risk scoring), plus an OpenAI `gpt-4o-mini` LLM layer for weekly coaching text
- **Notifications & Observability:** Resend + React Email, `web-push` (VAPID), Sentry, PostHog
- **CI/CD & Testing:** Vitest (`@vitest/coverage-v8`), Playwright E2E, GitHub Actions (`.github/workflows/ci.yml`), and `Jenkinsfile` (included for local/self-hosted Windows & Linux Jenkins verification alongside GitHub Actions)

---

## Architecture

```
Client (Next.js App Router + PWA)
  │
  ├── Clerk Proxy Auth (src/proxy.ts)
  ├── Route Handlers: CSRF Origin/Referer + Zod Validation + apiGuard() (Auth & Rate Limit)
  │
  ├── /api/checkins ──► after() background compute ──► Correlation & Risk Engines
  ├── /api/analytics/* ──► Redis Cache / Neon PostgreSQL (Heatmap, Stacks, Time-of-Day, Recovery)
  ├── /api/reports ──► Weekly Stats + OpenAI gpt-4o-mini Coach (cached in Redis + WeeklyReport)
  ├── /api/og/report ──► Edge ImageResponse (1200×630 share card)
  └── /api/cron/* ──► Vercel Cron (nightly compute, Sunday email digest, push reminders)
```

---

## Intelligence Layer (Honest Design)

1. **Statistical Correlation Engine ([correlation.ts](src/lib/engines/correlation.ts))**
   - Computes Pearson $r$ between biometrics (`sleep`, `energy`, `mood_score`) and per-habit completion.
   - Requires at least **14 paired days** (`MIN_PAIRED_DAYS = 14`) and two-tailed **$p < 0.05$** significance via Student's $t$-distribution before persisting results.
   - Replaces records atomically inside `prisma.$transaction`.
2. **Rule-Based Daily Risk Scoring ([prediction.ts](src/lib/engines/prediction.ts))**
   - Pure, explainable 4-factor scoring (today's biometrics, recent 7-day failure count, day-of-week history, 30-day failure rate) producing a `0–100` score and factor breakdown.
   - Intentionally rule-based and explainable rather than black-box ML on small per-user datasets.
3. **Failure Pattern Analysis ([failure-analysis.ts](src/lib/engines/failure-analysis.ts))**
   - Identifies peak failure days, top user-reported reasons, and low-sleep/low-energy failure conditions.
4. **LLM Coaching Narrative ([ai.ts](src/lib/ai.ts))**
   - Sends weekly metrics and stored correlations to `gpt-4o-mini` for one root-cause insight and one concrete experiment.

---

## Environment Variables

See [`.env.example`](.env.example) for the complete template:

| Variable | Required | Purpose |
|---|---|---|
| `DATABASE_URL` | Yes | Neon PostgreSQL connection string (use pooled `-pooler` URL in serverless) |
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`, `CLERK_SECRET_KEY`, `CLERK_WEBHOOK_SECRET` | Yes | Clerk authentication and user sync webhook |
| `CRON_SECRET` | Yes (prod) | Bearer token securing `/api/cron/*` endpoints |
| `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` | Recommended (prod) | Distributed rate limiting and analytics/AI response caching |
| `OPENAI_API_KEY` | Optional | Enables `gpt-4o-mini` weekly coaching narratives |
| `RESEND_API_KEY` | Optional | Enables Sunday email digest delivery |
| `NEXT_PUBLIC_VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `VAPID_SUBJECT` | Optional | Enables browser Web Push reminders |
| `NEXT_PUBLIC_SENTRY_DSN`, `NEXT_PUBLIC_POSTHOG_KEY` | Optional | Error tracking and product funnel analytics |
| `NEXT_PUBLIC_ENABLE_PAYMENTS` | Optional (`false`) | Keep `false` while Pro is Coming Soon; enables Razorpay checkout when `true` |
| `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `NEXT_PUBLIC_RAZORPAY_KEY_ID`, `RAZORPAY_WEBHOOK_SECRET` | Optional | Razorpay checkout & fail-closed webhook verification |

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

---

## Known Limitations & Roadmap

- **Payments:** Pro subscriptions and Razorpay flows are disabled (`NEXT_PUBLIC_ENABLE_PAYMENTS` off) until launch; Pro currently displays a Coming Soon modal.
- **PWA Icons:** Placeholder icons in `public/icons/` should be replaced with final branded 192×192 and 512×512 artwork before public launch.
- **Future ML Evolution:** Once users accumulate 60+ days of paired logs, rule-based risk weights can be benchmarked against lightweight per-user logistic regression using current rules as the baseline.
