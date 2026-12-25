# Gather — Production-Grade Full-Stack SaaS Platform

> **"Go where interesting things happen."**

**Gather** is a production-grade SaaS platform engineered for discovering and organizing developer conferences, technical meetups, multi-round hackathons, and engineering communities.

---

## 1. Visual Design Identity

Gather's aesthetic is minimalist, modern, editorial, and developer-focused with bold typography, crisp borders, and disciplined contrast.

| Token | Hex / Value | Purpose |
| :--- | :--- | :--- |
| **Primary Background** | `#F7F7F5` (Light) / `#0F100D` (Dark) | Canvas across all public and dashboard views |
| **Surface & Cards** | `#FFFFFF` (Light) / `#191A15` (Dark) | Cards, modals, inputs, and dropdown panels |
| **Primary Text** | `#151515` (Light) / `#F5F5F2` (Dark) | High-contrast editorial typography and primary buttons |
| **Secondary Text** | `#686868` (Light) / `#9E9E98` (Dark) | Descriptions, metadata, and subtitle copy |
| **Muted Text** | `#AAAAAA` (Light) / `#6B6B65` (Dark) | Timestamps and auxiliary labels |
| **Primary Accent** | `#CFFF3F` | Signature Neon Lime for important CTAs, live pills, and metrics |
| **Dark Section** | `#181915` (Light) / `#141511` (Dark) | Technical architecture & platform metrics band |
| **Border** | `#DDDCD7` (Light) / `#2B2C24` (Dark) | Thin, crisp 1px borders on cards and inputs |
| **Theme System** | `Light` / `Dark` / `System` | Zero-flicker theme persistence with interactive selector |
| **Typography** | `Inter` | Tight letter spacing (`-0.04em`), uppercase eyebrow labels |

---

## 2. Core Architecture & Tech Stack

- **Framework**: Next.js 16 (App Router) with TypeScript & React 18
- **Styling**: Vanilla CSS Design Tokens (`globals.css`) with zero unnecessary CSS weight
- **Database & State**: PostgreSQL + Prisma ORM + Redis in the NestJS backend (`backend/`), with an in-memory fallback store (`src/lib/db.ts`) pre-seeded with realistic technical events, hackathons, teams, rubric evaluations, and certificates
- **QR Engine**: Cryptographically tagged QR generation (`qrcode`) and real-time scanner verification
- **APIs**: NestJS REST API (`/api/v1/*`) + Next.js App Router fallback handlers (`/api/events`, `/api/registrations`, `/api/checkin`, `/api/submissions`, `/api/judging`, `/api/auth/*`, `/api/hackathons/*`, `/api/certificates/*`, `/api/notifications/*`, `/api/payments/*`, `/api/admin/*`)
- **Authentication & Role Access Control**: Login portal with role-based dashboard access (`PARTICIPANT`, `ORGANIZER`, `JUDGE`, `ADMIN`), with organizer, admin, and judging tools gated behind authentication.

---

## 3. Professional Monorepo Structure

```text
Gather_full_stack/
├── src/                      # Next.js App Router Frontend & Serverless Fallbacks
│   ├── app/                  # Pages, Route Groups, Layouts & Route Handlers
│   │   ├── (auth)/           # Authentication views (Login, Signup, Onboarding, Forgot Password)
│   │   ├── (marketing)/      # Public informational pages (Help, Legal, Pricing)
│   │   ├── (platform)/       # Core SaaS views (Dashboard, Events, Hackathons, Judging, Admin, Organizer, Checkout)
│   │   ├── api/              # Next.js route handlers (local & fallback REST endpoints)
│   │   ├── oauth/            # OAuth popup & callback routes
│   │   ├── globals.css       # Central design system, tokens & color schemes
│   │   ├── layout.tsx        # Global layout wrapper & navigation
│   │   └── page.tsx          # Landing page
│   ├── components/           # Modular UI Component Library
│   │   ├── auth/             # OAuth account modals
│   │   ├── cards/            # EventCard, HackathonCard presentation cards
│   │   ├── layout/           # Navbar, Footer, ContentProtection & InteractiveBackground
│   │   ├── search/           # Hero & keyword search components
│   │   └── theme/            # ThemeProvider & ThemeToggle (Dark/Light/System)
│   └── lib/                  # Core Business Logic & Shared Utilities
│       ├── api/              # Typed frontend API client services
│       ├── auth.ts           # Client-side session management & role helpers
│       ├── db.ts             # In-memory database & seed data
│       ├── otp-store.ts      # Ephemeral OTP store for fallback auth routes
│       └── types.ts          # Universal TypeScript data contracts & models
├── backend/                  # Production-Ready NestJS API Server
│   ├── prisma/               # Prisma schema & database migration seeds
│   └── src/                  # Enterprise Modular Monolith Architecture
│       ├── common/           # Cross-cutting guards, decorators, filters & interceptors
│       ├── core/             # Infrastructure services (Database, Redis, Mail, Storage, WebSocket)
│       └── modules/          # Domain feature modules
│           ├── admin/        # Administrative platform controls & audit log streams
│           ├── auth/         # JWT, OAuth & passport guards
│           ├── certificates/ # Digital credential generation & verification
│           ├── events/       # Events CRUD, tickets & catalog
│           ├── hackathons/   # Hackathons & track definitions
│           ├── judging/      # Rubric scoring & evaluation pipeline
│           ├── notifications/# Real-time user alert streams
│           ├── organizations/# Organizer guilds & communities
│           ├── payments/     # Razorpay & Stripe webhook reconciliation
│           ├── registrations/# RSVP processing & cryptographic QR issuance
│           ├── submissions/  # Hackathon project submissions
│           ├── teams/        # Team formation & invitations
│           └── users/        # Profile & credential management
├── scripts/                  # Developer & operational scripts (Cloudflare share script)
└── docker-compose.yml        # PostgreSQL & Redis infrastructure container definitions
```

---

## 4. Key Feature Walkthrough

### 🎟️ 1. Event Discovery & Digital Tickets
- **Directory (`/events`)**: Multi-facet filters for format (`In-Person`, `Online`, `Hybrid`), category (`AI`, `Rust`, `Frontend`), and keywords.
- **Event Details (`/events/:eventId`)**: Rich agenda timeline, speaker roster, venue details, and instant RSVP tier selection.
- **Digital Ticket (`/tickets/:ticketId`)**: Clean ticket card with scannable QR code token, calendar export (`.ics`), and PDF print trigger.

### 📋 2. 10-Step Event Builder Wizard (`/organizer/events/new`)
A step-by-step progress stepper that preserves entered data:
1. `01 Basic Info`
2. `02 Date & Time`
3. `03 Venue / Virtual`
4. `04 Ticketing & Capacity`
5. `05 Custom Registration Form`
6. `06 Agenda Builder`
7. `07 Speakers`
8. `08 Rules & FAQ`
9. `09 Preview`
10. `10 Publish`

### 📱 3. Venue QR Check-in Station (`/organizer/events/:id/checkin`)
- Real camera scan stream simulator + manual registration ID lookup.
- Real-time attendance counters, duplicate check-in prevention, and live feed.

### 🏆 4. Hackathon Engine, Judging & Leaderboard
- **Hackathon Hub (`/hackathons/:id`)**: Tracks, problem statements, prizes, and submission guidelines.
- **Project Submission (`/hackathons/:id/submit`)**: GitHub repository, live demo, video pitch, pitch deck, and tech stack tags.
- **Judging Portal (`/judge/evaluations`)**: Assigned submissions workspace with interactive 0–10 criterion sliders, weighted calculations, private notes, and constructive feedback.
- **Live Leaderboard (`/hackathons/:id/leaderboard`)**: Real-time score recalculation and podium rankings.

### 🎓 5. Public Digital Certificate Verification (`/certificates/:certificateId`)
- Cryptographic certificate plaque with recipient info, issuer signature, award category, and verification QR seal.

### 🛡️ 6. Platform Administration (`/admin`)
- Operational health monitor (uptime 99.98%, API latency, database health), user management, event moderation queue, and system audit logs.

---

## 5. Getting Started Locally

### 1. Environment Setup
Copy the template environment files and customize them for your environment:
```bash
cp .env.example .env.local
cp backend/.env.example backend/.env
```
> Set `NEXT_PUBLIC_API_URL=http://localhost:5000/api/v1` in `.env.local` if you want the frontend to talk directly to the NestJS backend instead of the built-in Next.js `/api/*` fallback handlers.

### 2. Install Dependencies
```bash
npm install
npm --prefix backend install
```

### 3. Start PostgreSQL & Redis (Optional for Backend Persistence)
```bash
docker compose up -d
npm --prefix backend run prisma:generate
npm --prefix backend run prisma:migrate
npm --prefix backend run prisma:seed
```

### 4. Run Development Servers
```bash
# Terminal 1: Next.js Frontend (http://localhost:3000)
npm run dev

# Terminal 2: NestJS Backend (http://localhost:5000/api/v1, Swagger at /api/docs)
npm run dev:backend
```

### 5. Verify, Test & Build
```bash
npm run lint           # TypeScript type check
npm run build          # Next.js production build
npm run build:backend  # NestJS production build
npm run test:backend   # Backend Jest unit tests
npm start              # Start Next.js production server
```
