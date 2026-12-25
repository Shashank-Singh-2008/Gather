# Gather

A full-stack platform for running developer meetups, conferences, and hackathons—from ticketing and QR check-in to project submissions, weighted judging, and certificates.

## Why I Built This

Whenever I attended or helped organize developer meetups and hackathons, the workflow was always scattered across four or five tools: one site for RSVPs and tickets, a Google Form for project submissions, spreadsheets for judge scoring, and manual scripts or Canva exports for certificates.

I built **Gather** as a side project to unify that entire lifecycle in one codebase and to challenge myself architecturally:
- **End-to-end event + hackathon engine**: Connect ticket tiers, QR pass generation, check-in desks, team submissions, rubric judging, live leaderboards, and certificate verification in a single flow.
- **Full-stack TypeScript monorepo**: Pair a Next.js App Router frontend with a structured NestJS API backed by PostgreSQL (Prisma), Redis, and Socket.IO.
- **Zero-friction demo mode**: Keep Next.js route handlers and an in-memory store as a fallback so the frontend can still be previewed or deployed standalone even when Postgres and Redis aren't running.

---

## Features

- **Events & Digital Tickets**: Searchable directory (`/events`), event pages with schedules and speakers, free RSVP and paid checkout flows, and scannable QR passes (`/tickets/:ticketId`).
- **Organizer Console**: 10-step event builder (`/organizer/events/new`), dashboard metrics (`/organizer/dashboard`), and a live QR check-in desk (`/organizer/events/:id/checkin`) with duplicate-scan protection.
- **Hackathons & Judging**: Track and problem-statement hub (`/hackathons/:id`), team project submission form (`/hackathons/:id/submit`), weighted `0–10` rubric scoring workspace for judges (`/judge/evaluations`), and live leaderboards (`/hackathons/:id/leaderboard`).
- **Certificates & Admin**: Public certificate verification pages (`/certificates/:certificateId`) and an admin view (`/admin`) for service health and audit logs.
- **Theme Support**: Light, dark, and system theme switching persisted on the client.

---

## Stack

- **Frontend**: Next.js 16 (App Router), React 18, TypeScript, custom CSS variables (`src/app/globals.css`), `qrcode`, `lucide-react`
- **Backend**: NestJS (`backend/`), Prisma ORM, PostgreSQL, Redis (`ioredis`), Socket.IO, JWT + Passport, Swagger (`/api/docs`)
- **Infra**: Docker Compose for local Postgres & Redis, multi-stage `backend/Dockerfile` for container deploys

---

## Project Layout

```text
Gather_full_stack/
├── src/
│   ├── app/
│   │   ├── (auth)/             # login, signup, onboarding, forgot-password
│   │   ├── (marketing)/        # help, legal, pricing
│   │   ├── (platform)/         # admin, certificates, checkout, dashboard, events, hackathons, judge, notifications, organizer, payment, search, tickets
│   │   ├── api/                # Next.js fallback & OAuth route handlers + /api/health
│   │   └── oauth/              # OAuth popup and callback handling
│   ├── components/             # UI cards, layout, search, auth modals, theme toggle
│   └── lib/                    # API client, session helpers, types, fallback store
├── backend/
│   ├── prisma/                 # schema.prisma and seed.ts
│   ├── src/
│   │   ├── common/             # guards, decorators, filters, interceptors
│   │   ├── core/               # database (Prisma), redis, mail, storage, websocket
│   │   ├── modules/            # admin, auth, certificates, events, hackathons, judging, notifications, organizations, payments, registrations, submissions, teams, users
│   │   └── health.controller.ts
│   └── Dockerfile
├── scripts/
│   └── share.bat               # Cloudflare quick-tunnel helper (port 3000)
└── docker-compose.yml          # Local PostgreSQL 16 + Redis 7
```

---

## Running Locally

### 1. Environment files

Copy the templates and update values for your environment:

```bash
cp .env.example .env.local
cp backend/.env.example backend/.env
```

By default, the frontend calls `/api/*` Next.js fallback routes so you can test the UI immediately. To connect it to the NestJS backend instead, uncomment `NEXT_PUBLIC_API_URL=http://localhost:5000/api/v1` in `.env.local`.

### 2. Install dependencies

```bash
npm install
npm --prefix backend install
```

### 3. Start PostgreSQL & Redis (for the NestJS backend)

```bash
docker compose up -d
npm --prefix backend run prisma:generate
npm --prefix backend run prisma:migrate
npm --prefix backend run prisma:seed
```

### 4. Start dev servers

```bash
# Frontend — http://localhost:3000
npm run dev

# Backend — http://localhost:5000/api/v1 (Swagger docs at /api/docs)
npm run dev:backend
```

### 5. Checks, Builds & Tests

```bash
npm run lint           # TypeScript type check
npm run build          # Next.js production build
npm run build:backend  # NestJS build
npm run test:backend   # Backend Jest unit tests
```

---

## Deployment

- **Frontend (Vercel)**: Deploy the root directory (`.`) as a standard Next.js app. Set `NEXT_PUBLIC_APP_URL`, `AUTH_SECRET`, and (for full-stack mode) `NEXT_PUBLIC_API_URL`.
- **Backend + DB + Redis (Railway / Render / Docker)**: Deploy `backend/` using `backend/Dockerfile` alongside PostgreSQL and Redis, set `NODE_ENV=production`, `DATABASE_URL`, `REDIS_URL`, `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`, and `FRONTEND_URL`, and point the health check to `/api/v1/health`.
