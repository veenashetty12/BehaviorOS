# BehaviorOS

> Intelligence-first behavior tracking platform. Not just another habit tracker — BehaviorOS predicts failure, discovers correlations, and tells you *why* you fail.

![Next.js](https://img.shields.io/badge/Next.js-16-black?style=flat-square)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?style=flat-square)
![Prisma](https://img.shields.io/badge/Prisma-ORM-2D3748?style=flat-square)
![Clerk](https://img.shields.io/badge/Auth-Clerk-6C47FF?style=flat-square)

## What Makes This Different

Every habit tracker lets you check boxes. **BehaviorOS analyzes your behavior patterns:**

| Feature | What It Does |
|---|---|
| **Correlation Engine** | Discovers that "when you sleep <6h, gym fails 80% of the time" |
| **Failure Analysis** | Finds peak failure days, reasons, and biometric conditions |
| **Prediction Engine** | Predicts today's failure risk per habit (0-100%) with factors |
| **Risk Gauge** | Visual risk score hero on dashboard — intelligence-first UI |
| **Weekly Reports** | Auto-generated behavior insights with actionable recommendations |

## Tech Stack

- **Frontend:** Next.js 16 (App Router, Turbopack), React, TypeScript, Tailwind CSS, Framer Motion, Recharts
- **Backend:** Next.js API Routes, Prisma ORM
- **Database:** Neon PostgreSQL (serverless)
- **Auth:** Clerk (Email/Password, Google OAuth)
- **Intelligence:** Custom rule-based engines (Pearson correlation, failure analysis, risk prediction)

## Architecture

```
src/
├── app/
│   ├── dashboard/       # Intelligence-first dashboard with risk gauge
│   ├── analytics/       # Recharts-powered behavior analytics
│   ├── reports/         # AI-generated weekly behavior reports
│   ├── habits/          # Habit creation & management
│   ├── settings/        # User preferences
│   └── api/
│       ├── dashboard/   # Aggregated dashboard data
│       ├── habits/      # CRUD + logging + edit + archive
│       ├── checkins/    # Daily biometric check-ins
│       ├── analytics/   # Charts data + correlations + predictions + failure analysis
│       ├── reports/     # Weekly report generation
│       ├── settings/    # User preferences
│       ├── compute/     # Trigger all engines
│       └── webhooks/    # Clerk webhook handler
├── components/
│   ├── dashboard/       # RiskGauge, PredictionCard, CorrelationCard, HabitRow, etc.
│   └── analytics/       # Recharts chart components
└── lib/
    ├── engines/
    │   ├── correlation.ts    # Pearson correlation engine
    │   ├── failure-analysis.ts  # Failure pattern analysis
    │   └── prediction.ts    # Daily risk prediction
    ├── api-guard.ts     # Auth + rate limiting middleware
    ├── csrf.ts          # CSRF protection
    ├── risk.ts          # Risk score utilities
    ├── timezone.ts      # Timezone-aware date handling
    ├── use-api.ts       # SWR-based cached API hook
    └── db.ts            # Prisma client singleton
```

## Intelligence Engines

### Correlation Engine
- Computes Pearson correlation between biometrics (sleep, energy, mood) and per-habit success rates
- Requires 7+ days of data, only stores moderate/strong correlations
- Stored in `correlations` table for instant reads

### Failure Analysis Engine
- Identifies peak failure days (e.g., "You fail meditation 80% on Mondays")
- Top failure reasons with frequency
- Biometric conditions that predict failure (low sleep → X% failure rate)
- Generates actionable recommendations

### Prediction Engine
- 4-factor risk scoring: today's biometrics, recent failure streak, day-of-week history, 30-day failure rate
- Per-habit risk score 0-100 with contributing factors
- Generates specific recommendations for high-risk habits

## Security

- Clerk authentication with webhook-synced users
- CSRF protection (Origin validation) on all mutating routes
- Rate limiting (60 req/min/user)
- User-scoped database queries (every query filters by userId)
- CSP, X-Frame-Options, X-Content-Type-Options, Referrer-Policy headers
- Zod input validation on all POST/PUT routes
- Sanitized error logging (no stack traces in responses)

## Getting Started

```bash
# Install dependencies
npm install

# Set up environment variables
cp .env.example .env.local
# Fill in: DATABASE_URL, CLERK keys, CLERK_WEBHOOK_SECRET

# Push schema to database
npx prisma db push

# Generate Prisma client
npx prisma generate

# Run development server
npm run dev
```

## Database Schema

| Model | Purpose |
|---|---|
| User | Clerk-synced user with timezone, plan, preferences |
| Habit | Trackable habits (good/bad type, category, frequency) |
| HabitLog | Daily completion records (status, failure reason) |
| DailyCheckin | Mood, energy (1-10), sleep hours per day |
| Goal | Long-term goals linked to habits |
| Correlation | Computed behavior correlations cache |
| WeeklyReport | Generated weekly insight reports |
| Prediction | Daily risk predictions per habit |

## Performance

- **SWR caching**: Pages load instantly from cache, revalidate in background
- **Lazy-loaded charts**: Recharts only downloads when user visits analytics
- **Server-side engines**: All computation runs server-side (safe for low-end mobile)
- **Lightweight API responses**: < 5KB per response
- **Dynamic Three.js import**: Landing page 3D scene loaded with `next/dynamic`

## License

MIT
