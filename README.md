# UNSULID® Fine Fragrances

Full-stack direct-to-consumer (D2C) luxury fragrance storefront, customer account portal, real-time order tracking system, and admin operations dashboard built as a monorepo with **Next.js 14** (`apps/web`), **NestJS 10** (`apps/api`), and **PostgreSQL + Prisma**.

---

## Architecture & Tech Stack

- **Storefront & Admin UI (`apps/web`):** Next.js 14 (App Router), React 18, TypeScript, Tailwind CSS, Lucide React
- **Backend API (`apps/api`):** NestJS 10, Express (with `trust proxy` support), Passport/JWT, Google Auth Library, Helmet, Throttler, Razorpay SDK
- **Database:** PostgreSQL (Neon Serverless compatible) via Prisma ORM (`@prisma/client` / `prisma` v5)
- **API Proxy:** `apps/web/next.config.mjs` rewrites `/api/:path*` to `INTERNAL_BACKEND_URL || BACKEND_URL || NEXT_PUBLIC_API_URL || http://localhost:3000`

---

## Repository Structure

```text
unsulid/
├── apps/
│   ├── api/                 # NestJS backend API & Prisma schema/migrations
│   │   ├── prisma/
│   │   └── src/modules/     # admin, analytics, auth, cart, categories, collections,
│   │                        # coupons, inventory, notifications, orders, payments,
│   │                        # products, reviews, settings, shipping, tracking, users
│   └── web/                 # Next.js 14 storefront, customer account & admin UI
│       ├── public/images/
│       └── src/
│           ├── app/
│           │   ├── (store)/ # /, /shop, /collections, /product/[slug], /cart,
│           │   │            # /checkout, /track-order, /about, /contact, legal pages
│           │   ├── account/ # /account, /account/profile, /account/orders, /account/addresses
│           │   └── admin/   # /admin dashboard, orders, products, customers,
│           │                # coupons, notifications, audit-logs, settings
│           └── components/
├── docs/
│   └── GOOGLE-OAUTH-SETUP.md
├── scripts/
│   ├── test-google-auth.js
│   └── test-part5-e2e.ps1
├── .env.example
├── package.json
└── render.yaml
```

---

## Core Features

- **Luxury Storefront & Catalog:** Fragrance showcase (`HIGH CLASS`, `BLACK`, and upcoming Vault editions), olfactory architecture breakdown, category filters, search, sorting, wishlist, slide-over `CartDrawer`, and quick `SideBackHomeNav` navigation.
- **Google Sign-In & Customer Profiles:** OAuth 2.0 flow with backend ID token verification (`google-auth-library`), HMAC-signed single-use `state` validation, HTTP-only session + CSRF cookies, cross-origin `session-exchange` handoff, editable profile fields, and saved delivery addresses.
- **Checkout, Payments & Order Tracking:** Razorpay prepaid and Cash on Delivery (COD) checkout, coupon validation, customer order history, and milestone-based order tracking (`/track-order`, `/account/orders/[id]`).
- **Admin Operations & Live Analytics:** Protected admin panel (`/admin`), order status management, 2-step order cancellation, CSV order export, instant SSE order alert stream (`AdminOrderNotifier`) with configurable notification sounds (`/admin/notifications`), and live visitor heartbeat tracking (`VisitorTracker` + `/api/analytics/heartbeat`).

---

## Local Development Setup

### 1. Install Dependencies

Run from the repository root (`e:\unsulid` or project root):

```bash
npm install
```

### 2. Configure Environment Variables

Copy `.env.example` to `.env` (and configure `apps/api/.env` / `apps/web/.env` as needed for your local setup):

- **Database:** `DATABASE_URL` and `DIRECT_URL` (PostgreSQL / Neon)
- **Auth & Security:** `SESSION_SECRET`, `JWT_SECRET`, `JWT_EXPIRES_IN`
- **URLs:** `PORT` (default `3000`), `FRONTEND_URL` (local: `http://localhost:3001`), `BACKEND_URL`
- **Google OAuth:** `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_CALLBACK_URL` — see [docs/GOOGLE-OAUTH-SETUP.md](docs/GOOGLE-OAUTH-SETUP.md) for Google Cloud Console setup
- **Payments & Shipping (optional for test flows):** `RAZORPAY_*`, `SHIPROCKET_*`
- **Initial Admin Seed:** `INITIAL_ADMIN_EMAIL`, `INITIAL_ADMIN_PASSWORD`, `INITIAL_ADMIN_NAME`

> Never commit `.env` files or expose OAuth client secrets, session secrets, or payment secrets in frontend (`NEXT_PUBLIC_*`) variables.

### 3. Generate Prisma Client & Apply Migrations

```bash
npm run prisma:generate
npm run prisma:migrate --workspace=api
```

### 4. Start Development Servers

Run the backend API (`http://localhost:3000/api`) and Next.js storefront (`http://localhost:3001`) in two terminals:

```bash
# Terminal 1 — NestJS API (port 3000)
npm run dev:api

# Terminal 2 — Next.js Web Storefront (port 3001)
npm run dev:web
```

---

## Available Scripts

### Root (`package.json`)

| Script | Description |
| --- | --- |
| `npm run dev:api` | Start NestJS backend in watch mode (`port 3000`) |
| `npm run dev:web` | Start Next.js storefront (`port 3001`) |
| `npm run build` / `npm run build:api` | Build NestJS API (`nest build`) |
| `npm run build:web` | Build Next.js frontend (`next build`) |
| `npm run start` / `npm run start:prod` / `npm run start:api` | Run compiled NestJS API (`node dist/main`) |
| `npm run start:web` | Start built Next.js frontend (`port 3001`) |
| `npm run prisma:generate` | Generate Prisma Client in `apps/api` |

### Verification & Tests

```bash
# Typecheck Next.js app
npx tsc --noEmit --project apps/web/tsconfig.json

# Build NestJS API
npm run build:api

# Run Google Sign-In & Profile E2E suite (requires built API / DB connection)
node scripts/test-google-auth.js
```

---

## Production Deployment

- **Backend (`apps/api` on Render):** Configured in `render.yaml` (`rootDir: apps/api`, build command `npm install && npm run build`, start command `npm run start:prod`). Set `NODE_ENV=production`, `DATABASE_URL`, `JWT_SECRET`, `SESSION_SECRET`, `FRONTEND_URL`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, and `GOOGLE_CALLBACK_URL` in Render environment settings.
- **Frontend (`apps/web` on Vercel):** Set `BACKEND_URL` (and/or `INTERNAL_BACKEND_URL`) to your Render API base URL so `/api/*` rewrites proxy cleanly to NestJS.
- **Database:** Neon Serverless PostgreSQL (`DATABASE_URL` pooled connection string).

