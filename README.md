# Gather

> Go where interesting things happen.

**Gather** is a full-stack platform for discovering and organizing developer conferences, technical meetups, multi-round hackathons, and engineering communities.

---

## Design Tokens

| Token | Value | Usage |
| :--- | :--- | :--- |
| **Background** | `#F7F7F5` (Light) / `#0F100D` (Dark) | Primary page canvas |
| **Surface** | `#FFFFFF` (Light) / `#191A15` (Dark) | Cards, modals, inputs, and dropdowns |
| **Primary Text** | `#151515` (Light) / `#F5F5F2` (Dark) | Headings and primary buttons |
| **Secondary Text** | `#686868` (Light) / `#9E9E98` (Dark) | Body copy and metadata |
| **Muted Text** | `#AAAAAA` (Light) / `#6B6B65` (Dark) | Timestamps and labels |
| **Accent** | `#CFFF3F` | Primary CTAs, live indicators, and badges |
| **Dark Band** | `#181915` (Light) / `#141511` (Dark) | Feature and metrics sections |
| **Border** | `#DDDCD7` (Light) / `#2B2C24` (Dark) | Card and input borders |
| **Themes** | `Light` / `Dark` / `System` | Persisted client-side theme switching |
| **Typography** | `Inter` | Tight heading tracking (`-0.04em`), uppercase labels |

---

## Architecture & Stack

- **Frontend**: Next.js 16 (App Router), TypeScript, React 18, vanilla CSS custom properties (`src/app/globals.css`)
- **Backend**: NestJS modular monolith (`backend/`) with Prisma ORM, PostgreSQL, and Redis
- **Fallback API**: Next.js route handlers (`src/app/api/`) backed by an in-memory seed store (`src/lib/db.ts`) when `NEXT_PUBLIC_API_URL` is not configured
- **Ticketing & QR**: QR generation (`qrcode`) and venue check-in verification
- **Access Control**: Role-based views for `PARTICIPANT`, `ORGANIZER`, `JUDGE`, and `ADMIN`

---

## Repository Structure

```text
Gather_full_stack/
├── src/
│   ├── app/
│   │   ├── (auth)/           # Login, signup, onboarding, password reset
│   │   ├── (marketing)/      # Help, legal, pricing pages
│   │   ├── (platform)/       # Dashboard, events, hackathons, judging, admin, organizer, checkout
│   │   ├── api/              # Next.js route handlers (fallback & OAuth exchange)
│   │   ├── oauth/            # OAuth popup and callback routes
│   │   ├── globals.css
│   │   ├── layout.tsx
│   │   └── page.tsx
│   ├── components/
│   │   ├── auth/             # OAuth account selection modals
│   │   ├── cards/            # Event and hackathon cards
│   │   ├── layout/           # Navbar, footer, background, content protection
│   │   ├── search/           # Search bar component
│   │   └── theme/            # Theme provider and toggle
│   └── lib/
│       ├── api/              # Typed API client and resource modules
│       ├── auth.ts           # Client session helpers
│       ├── db.ts             # In-memory store and seed data
│       ├── otp-store.ts      # Ephemeral OTP store for fallback routes
│       └── types.ts          # Shared TypeScript interfaces
├── backend/
│   ├── prisma/               # Prisma schema and seed script
│   └── src/
│       ├── common/           # Guards, decorators, filters, interceptors
│       ├── core/             # Database, Redis, mail, storage, WebSocket gateway
│       └── modules/          # admin, auth, certificates, events, hackathons, judging, notifications, organizations, payments, registrations, submissions, teams, users
├── scripts/
│   └── share.bat             # Local Cloudflare tunnel script
└── docker-compose.yml        # Local PostgreSQL and Redis containers
```

---

## Key Features

### 1. Event Discovery & Digital Tickets
- **Directory (`/events`)**: Filter by format (`In-Person`, `Online`, `Hybrid`), category, and keywords.
- **Event Details (`/events/:eventId`)**: Agenda timeline, speaker roster, venue info, and ticket tier selection.
- **Digital Ticket (`/tickets/:ticketId`)**: Scannable QR ticket, calendar export, and print support.

### 2. 10-Step Event Builder (`/organizer/events/new`)
Step-by-step event creation flow covering basic info, schedule, venue/virtual details, ticketing, custom registration fields, agenda, speakers, rules/FAQ, preview, and publishing.

### 3. Venue QR Check-in (`/organizer/events/:id/checkin`)
Ticket token verification, duplicate check-in prevention, attendance rate tracking, and recent check-in feed.

### 4. Hackathons, Judging & Leaderboards
- **Hackathon Hub (`/hackathons/:id`)**: Tracks, problem statements, judging rubric, and judge roster.
- **Project Submission (`/hackathons/:id/submit`)**: Repository, demo, video, pitch deck, and tech stack submission.
- **Judging Portal (`/judge/evaluations`)**: Weighted rubric sliders (`0-10`), private deliberation notes, and public feedback.
- **Leaderboard (`/hackathons/:id/leaderboard`)**: Ranked project scores and podium breakdown.

### 5. Digital Certificates (`/certificates/:certificateId`)
Public certificate view with recipient details, issuer metadata, and verification QR code.

### 6. Platform Administration (`/admin`)
Service status overview, event directory, and audit log stream.

---

## Local Setup

### 1. Environment Variables
Copy the example files and configure values as needed:
```bash
cp .env.example .env.local
cp backend/.env.example backend/.env
```
Set `NEXT_PUBLIC_API_URL=http://localhost:5000/api/v1` in `.env.local` to route frontend requests directly to the NestJS backend instead of the Next.js `/api/*` fallback handlers.

### 2. Install Dependencies
```bash
npm install
npm --prefix backend install
```

### 3. Database & Redis (Backend)
```bash
docker compose up -d
npm --prefix backend run prisma:generate
npm --prefix backend run prisma:migrate
npm --prefix backend run prisma:seed
```

### 4. Run Development Servers
```bash
# Frontend (http://localhost:3000)
npm run dev

# Backend (http://localhost:5000/api/v1, Swagger at /api/docs)
npm run dev:backend
```

### 5. Typecheck, Build & Test
```bash
npm run lint           # TypeScript type check
npm run build          # Next.js production build
npm run build:backend  # NestJS production build
npm run test:backend   # Backend Jest unit tests
npm start              # Start Next.js production server
```
