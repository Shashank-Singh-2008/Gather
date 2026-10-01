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

- **Framework**: Next.js 14 (App Router) with TypeScript & React 18
- **Styling**: Vanilla CSS Design Tokens (`globals.css`) with zero unnecessary CSS weight
- **Database & State**: In-memory persistent database (`lib/db.ts`) pre-seeded with realistic technical events, hackathons, teams, rubric evaluations, and certificates
- **QR Engine**: Cryptographically tagged QR generation (`qrcode`) and real-time scanner verification
- **APIs**: Full REST route handlers (`/api/events`, `/api/registrations`, `/api/checkin`, `/api/submissions`, `/api/judging`, `/api/auth/role`)
- **Authentication & Role Access Control**: Secure login portal with role-based dashboard access (`PARTICIPANT`, `ORGANIZER`, `JUDGE`, `ADMIN`), with all organizer, admin, and judging tools protected behind authentication.

---

## 3. Key Feature Walkthrough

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

## 4. Getting Started Locally

### Install dependencies
```bash
npm install
```

### Run development server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

### Build production bundle
```bash
npm run build
npm start
```
