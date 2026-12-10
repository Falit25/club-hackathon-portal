# Blockchain Club Hackathon Portal

Official web portal for the **Blockchain Club VIT Bhopal 24-Hour Hackathon 2026** (Dec 19–20, 2026). Built to run the full event lifecycle in one lightweight, mobile-responsive Next.js App Router application—covering event discovery, 2–4 member team registration, unified participant onboarding, project submissions, organizer controls, multi-stage judging, and public winner announcements.

---

## 1. Project Overview & Highlights

Organizing a 24-hour campus hackathon typically splits participants across separate Google Forms, spreadsheets, auth portals, and announcement channels. This portal consolidates those workflows onto a single Supabase-backed source of truth with `localStorage` caching for resilience.

- **Visual System:** Deep Space Black (`#040406`) and Bitcoin Orange (`#F7931A`) theme using a single typeface (`Inter`), standardized `Button` and input tokens (`src/components/ui/Button.tsx`), `text-base sm:text-sm` inputs to prevent mobile browser zoom, and `overflow-x-clip` across layouts.
- **Persistent 3D WebGL Scene:** One global fixed `<Canvas>` (`src/components/SpaceBackground3D.tsx`, loaded client-side via `src/components/SpaceSceneWrapper.tsx`) renders a starfield and a metallic orange 3D Bitcoin coin with orbital rings that persists across route changes, glides on scroll, tilts smoothly via `window` `pointermove` events on desktop, and automatically throttles DPR/particles and disables touch tilt on mobile (`pointer: coarse`).
- **Dynamic Status Indicator:** Top navigation live pill reads directly from `process.env.NEXT_PUBLIC_PORTAL_STATUS` (`src/components/Navbar.tsx`) rather than hardcoded strings.

---

## 2. Portal Pages & Navigation Map

| Route | Source File | Purpose |
| --- | --- | --- |
| `/` | `src/app/page.tsx` | Split 3D hero with 3-slide highlight switcher, live kickoff countdown banner (when registrations close), 5-stat impact strip, 3-step How It Works bento, differentiators split section, dual counter-scrolling tech marquee, 6 buildable project blueprints, FAQ accordion, and CTA banner. |
| `/why-join` | `src/app/why-join/page.tsx` | Key hackathon metrics (`24h`, `₹50K+`, `100+`, `5 Tracks`) and 5 participant benefit cards (`WhyJoinBento`). |
| `/tracks` | `src/app/tracks/page.tsx` | Horizontal track marquee plus all 5 problem tracks (`DeFi & Payments`, `ZK & Privacy`, `Web3 Gaming`, `AI x Blockchain`, `Open Innovation`), each linking directly to `/register?track=...` to pre-select that track. |
| `/schedule` | `src/app/schedule/page.tsx` | Scroll-animated vertical milestone timeline (`ScheduleTimeline`) with interactive category filter tabs (`All`, `Day 1`, `Day 2`, `Judging`). |
| `/register` | `src/app/register/page.tsx` | Team registration form (2–4 members, inline validation, optional teammate pre-registration, Supabase + `localStorage` sync), automatic `"Registrations Closed"` countdown card when closed by admins, and the live **Public Registered Teams & Round Results Directory**. |
| `/signup` | `src/app/signup/page.tsx` | Personal builder account creation for solo participants or pre-registered team members activating their account. |
| `/login` | `src/app/login/page.tsx` | Smart email-first gateway (`POST /api/auth/check-email`) that routes pre-registered users into First-Time Password Setup and returning users into password sign-in (supports `?email=` pre-fill). |
| `/dashboard` | `src/app/dashboard/page.tsx` | Authenticated participant and team leader workspace with live roster management, project submission form, visual stage stepper, and qualification/elimination/winner banners. |
| `/admin` | `src/app/admin/page.tsx` | Organizer console gated by server environment variables (`ADMIN_EMAILS`, `ADMIN_PASSWORD`) for registration toggle, countdown configuration, full team inspection, sequential stage locking, and winner declaration. |

---

## 3. Unified Authentication & Registration Flow

Supabase (`portal_settings`, `teams`, and `portal_users` in `supabase/schema.sql`) acts as the single source of truth, paired with `localStorage` caching (`club-hackathon-portal:teams`) in `src/components/PortalWorkspace.tsx` so registered teams appear instantaneously and remain resilient offline.

### How `/register`, `/signup`, and `/login` Stay in Sync

1. **Team Registration (`/register` → `POST /api/teams`):**
   - Validates **Team Name**, **Leader Name**, **Leader Email**, **Team Size (2–4)**, **Problem Track**, and up to `teamSize - 1` optional **Teammate Emails**.
   - Rejects registration with HTTP `403` if `portal_settings.registrations_open` is `false`, or HTTP `409` if `leaderEmail` already belongs to a team.
   - Inserts the team into `teams` and automatically provisions `portal_users` rows:
     - **Leader:** Links an existing solo user (preserving their `password_hash` and `password_set`), or creates a new row with `role = 'leader'` and `password_set = false`.
     - **Teammates:** Creates rows with `role = 'member'`, `team_id` linked, `password_hash = null`, and `password_set = false` (or links existing solo users with `team_id = null`).
   - Prompts new leaders right below the form to click **Set Password & Open Dashboard →** (`/login?email=...`), or links logged-in leaders straight to `/dashboard`.

2. **Smart Email-First Login (`/login` → `/api/auth/check-email` → `/dashboard`):**
   - **Step 1 (Email Check):** Looks up the normalized lowercase email in `portal_users` joined with `teams`.
     - If not found: displays inline guidance with direct links to `/register` and `/signup`.
     - If found with `password_set === false` (pre-registered via `/register` or added on `/dashboard`): greets the user with their team name and role and transitions into **First-Time Password Setup** (`POST /api/auth/setup-password`).
     - If found with `password_set === true`: prompts for password (`POST /api/auth/login`).

3. **Personal Sign Up (`/signup` → `POST /api/auth/signup` → `/dashboard`):**
   - Collects **Full Name**, **Email**, **Password**, and **Confirm Password** (no duplicate team form).
   - **Brand-new email:** Creates a solo builder (`role = 'member'`, `team_id = null`, `password_set = true`) and redirects to `/dashboard`.
   - **Pre-registered email (`password_set = false`):** Hashes the password and sets `password_set = true` while **preserving their `team_id` and `role`**.
   - **Existing active account (`password_set = true`):** Blocks with HTTP `409` prompting the user to log in instead.

### Session & Password Security
- Passwords are hashed using `bcryptjs` (salt rounds: `10`).
- Participant sessions (`src/lib/session.ts`) use signed HTTP-only cookies named `hackathon_session` (`httpOnly: true`, `sameSite: 'lax'`, `secure` in production, 7-day expiry) signed via HMAC-SHA256 (`node:crypto`) using `SESSION_SECRET || SUPABASE_SERVICE_ROLE_KEY`.
- Admin sessions (`src/lib/adminAuth.ts`) use a separate signed HTTP-only cookie named `hackathon_admin_session` (24-hour expiry) so organizer privileges are isolated from participant accounts.

---

## 4. Student & Team Leader Features (`/dashboard`)

Authenticated users are hydrated globally via `src/context/AuthContext.tsx` (`GET /api/auth/me`). Unauthenticated visitors to `/dashboard` are redirected to `/login`.

- **Solo User Onboarding (`team === null`):** Displays a clear `"You are not part of a team yet"` state with options to either navigate to `/register` (auto pre-filling their name and email) or share their email with a team leader to be added from the leader's roster.
- **Team Overview & Live Roster:** Shows Team Name, Problem Track pill, personal role badge (`Team Leader` or `Team Member`), filled capacity (`X / Y slots filled`), and every member's live status (`Active` in emerald vs `Pending Password Setup` in amber).
- **Leader Roster Controls (`POST` / `DELETE /api/teams/members`):**
  - **Add Members:** When `user.role === 'leader'` and `roster.length < team.teamSize`, leaders can add teammate emails directly on `/dashboard`, provisioning them for immediate first-time login.
  - **Remove Pending Members:** Leaders can remove pending teammates (`role === 'member'` and `password_set === false`) via the trash button on each pending row.
- **Project Submission Synced to Admin (`PATCH /api/teams/submission`):**
  - Any authenticated team member can save **Project Title**, **GitHub Repository URL** (`https://`), and **Live Demo URL** (`https://`) from `/dashboard`.
  - Saved links immediately appear inside `/admin` (both in the **All Teams** expandable explorer and alongside each team row inside **Stage Management**) for judges and organizers during evaluation.
- **Visual Stage Progress Stepper & Outcome States (`src/components/dashboard/TeamStageStepper.tsx`):**
  - Renders `Registered -> Stage 1 (Mid-Eval) -> Stage 2 (Code Freeze) -> Stage 3 (Final Pitch) -> Results` strictly reflecting **locked** stages so unpublished admin draft clicks never leak early:
    - **Selected / Advancing:** Qualification banners for Stage 2 (`Mid-Evaluation` cleared) and Stage 3 (`Code Freeze` cleared) with active submission editing and upcoming schedule milestone / countdown.
    - **Completed Stage 3 (Waiting for Winners):** Confirms Final Pitch completion while awaiting winner lock.
    - **Not Selected / Eliminated:** Displays a respectful elimination notice identifying the round, switches the Project Submission card into a **Read-Only Archive** (`PATCH /api/teams/submission` returns `403`), and presents `"What's Next"` links to `/register` and `/schedule`.
    - **Official Winner / Finalist:** Once `winners_locked` is `true`, renders top-3 Official Winner celebration banners (`1st Place Winner`, `2nd Place`, `3rd Place`) or `Official Finalist` recognition.

---

## 5. Admin Console & Evaluation Workflow (`/admin`)

The organizer console lives at `/admin` (accessible via URL or the footer `Admin Console` link without cluttering the main top navbar).

- **Environment-Based Access Control:**
  - `ADMIN_EMAILS`: Comma-separated list of authorized organizer emails (trimmed and lowercased on parse).
  - `ADMIN_PASSWORD`: Single shared organizer password verified server-side via SHA-256 + `crypto.timingSafeEqual`. There is no client-side admin check and no UI to change the admin password.
  - Every `/api/admin/*` endpoint verifies `hackathon_admin_session` on the server (`requireAdminSession()`) before running queries or mutations.
- **All Teams Explorer (`src/components/admin/AdminTeamsExplorer.tsx`):**
  - Search teams by team name, leader, member email, or project title, and filter by problem track.
  - Expand any team card to inspect its joined roster (`Active` vs `Pending Password`), submission links (`Project Title`, `GitHub Repo`, `Live Demo`), and stage status.
- **Registration Toggle & Live Kickoff Countdown (`PATCH /api/admin/settings`):**
  - Toggle `registrations_open` (`Open Registrations` / `Close Registrations`) and edit `hackathon_start_at`.
  - Closing registrations immediately causes `POST /api/teams` to return HTTP `403`, swaps the `/register` form into a `"Registrations Closed"` countdown card (`src/components/HackathonCountdown.tsx`), and reveals `HomeCountdownStrip` on `/`.
- **Sequential, Irreversible Multi-Stage Evaluation (`src/components/admin/AdminStageManager.tsx`):**
  1. **Stage 1 — Mid-Evaluation:** Lists all registered teams with `Pass` / `Fail` controls.
  2. **Stage 2 — Code Freeze & Shortlisting:** Hidden behind a locked placeholder (`Lock Stage 1 to unlock Stage 2`) until `stage1_locked === true`; displays only `stage1_status === 'passed'` teams.
  3. **Stage 3 — Final Pitch & Judging:** Hidden until `stage2_locked === true`; displays only `stage2_status === 'passed'` teams.
  4. **Declare Winners:** Hidden until `stage3_locked === true`; restricts `1st Place`, `2nd Place`, and `3rd Place` selectors strictly to Stage 3 `passed` qualifiers.
  - **Irreversible Locking Guards:** Locking a stage (`POST /api/admin/stages/lock`) fails with HTTP `400` if any eligible team is still `pending`, opens a permanent-lock confirmation modal in the UI, sets `stage{N}_locked = true` permanently, blocks any future `PATCH /api/admin/stages` mutations (`403`), and unlocks the next stage.
- **Public Transparency (`src/components/RegisteredTeamsDirectory.tsx` & `src/lib/portalState.ts`):**
  - `mapPublicTeamRow()` masks `stage1Status`, `stage2Status`, `stage3Status`, and `winnerRank` until their respective lock flags (`stage1_locked`, `stage2_locked`, `stage3_locked`, `winners_locked`) are `true`.
  - Once locked, `/register` automatically reveals the **Winners Podium**, **Stage Summary Counters** (`Round 1 Cleared`, `Round 2 Cleared`, `Finalists`), **Progressive Filter Tabs**, and per-card public status badges.

---

## 6. Tech Stack & API Endpoints

### Stack (`package.json`)

| Layer | Technology | Version / Package |
| --- | --- | --- |
| Framework | Next.js (App Router, Turbopack) | `next@16.5.1` |
| Language | TypeScript & React | `typescript@^5`, `react@19.3.1` |
| Styling & Icons | Tailwind CSS v4, Lucide Icons | `tailwindcss@4.3.3`, `@tailwindcss/turbopack@4.3.3`, `lucide-react@^1.89.0` |
| Motion & 3D | Framer Motion, Three.js, React Three Fiber, Drei | `framer-motion@^15.0.2`, `three@^0.187.0`, `@react-three/fiber@^9.8.2`, `@react-three/drei@^10.7.9` |
| Database | Supabase PostgreSQL Admin SDK | `@supabase/supabase-js@^2.120.0` |
| Security | Password Hashing & HMAC Cookies | `bcryptjs@^3.0.3`, Node `node:crypto` |

### Repository Structure

```text
├── supabase/schema.sql              # Idempotent tables: portal_settings, teams, portal_users
├── vercel.json                      # Vercel Next.js framework configuration
├── .env.example                     # Safe environment variable template
└── src/
    ├── app/                         # App Router pages (/, /why-join, /tracks, /schedule, /register, /signup, /login, /dashboard, /admin)
    │   └── api/                     # Route handlers (/api/teams/*, /api/auth/*, /api/admin/*, /api/portal/state)
    ├── components/                  # UI components (Navbar, SpaceBackground3D, HackathonCountdown, admin/*, dashboard/*, home/*, ui/*)
    ├── context/AuthContext.tsx      # Global participant session & portalSettings provider
    ├── data/schedule.ts             # Shared 24-hour milestone schedule data
    ├── lib/                         # Server-only Supabase client, session cookies, admin auth, and public state masking
    └── types/team.ts                # Problem tracks, portal settings, and team registration types
```

### API Endpoints Overview

| Endpoint | Methods | Access | Purpose |
| --- | --- | --- | --- |
| `/api/portal/state` | `GET` | Public | Returns `portal_settings` and masked team round outcomes (`DEFAULT_PORTAL_SETTINGS` fallback if offline). |
| `/api/teams` | `GET`, `POST` | Public | Fetches teams with public stage status; registers new 2–4 member team (`403` when closed) and pre-provisions `portal_users`. |
| `/api/teams/members` | `POST`, `DELETE` | Leader | Adds a teammate within `team_size` or removes an unactivated pending member (`password_set === false`). |
| `/api/teams/submission` | `PATCH` | Team Member | Saves `projectTitle`, `githubUrl`, and `demoUrl` (`403` if eliminated or Stage 3 locked). |
| `/api/auth/status` | `GET` | Public | Server-side check reporting whether `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, and `SUPABASE_SERVICE_ROLE_KEY` are valid. |
| `/api/auth/signup` | `POST` | Public | Creates a solo builder account or activates a pre-registered `password_set = false` account preserving `team_id` and `role`. |
| `/api/auth/check-email` | `POST` | Public | Returns `{ exists, passwordSet, fullName, role, teamName }` for the email-first login flow. |
| `/api/auth/setup-password` | `POST` | Pre-registered | Sets name & hashed password for `password_set === false` users and issues `hackathon_session`. |
| `/api/auth/login` | `POST` | Public | Verifies password via `bcryptjs` and sets signed `hackathon_session` cookie. |
| `/api/auth/me` | `GET` | Session | Returns authenticated `user`, masked `team`, `roster`, `portalSettings`, and `supabaseConfigured`. |
| `/api/auth/logout` | `POST` | Session | Clears `hackathon_session`. |
| `/api/admin/login`, `me`, `logout` | `POST`, `GET` | Public / Admin | Authenticates against `ADMIN_EMAILS` & `ADMIN_PASSWORD` and manages `hackathon_admin_session`. |
| `/api/admin/overview` | `GET` | Admin | Returns `portal_settings`, all teams with rosters/submissions/drafts, and aggregate stats. |
| `/api/admin/settings` | `PATCH` | Admin | Toggles `registrations_open` and updates `hackathon_start_at`. |
| `/api/admin/stages` | `PATCH` | Admin | Marks an eligible team `passed` or `failed` inside an unlocked stage. |
| `/api/admin/stages/lock` | `POST` | Admin | Permanently locks Stage 1, 2, or 3 once 0 eligible teams remain `pending`. |
| `/api/admin/winners` | `POST` | Admin | Saves or permanently locks 1st, 2nd, and 3rd Place from Stage 3 qualifiers. |

---

## 7. Local Setup, Database & Deployment Guide

### Prerequisites
- **Node.js** `20+` and `npm`
- A **Supabase** project (free tier works cleanly)

### Step 1: Clone & Install Dependencies

```bash
git clone <your-repo-url>
cd club-hackathon-portal
npm install
```

### Step 2: Configure Environment Variables

Create `.env.local` in the project root (already ignored in `.gitignore`—never commit it):

| Variable | Scope | Example / Source | Purpose |
| --- | --- | --- | --- |
| `NEXT_PUBLIC_PORTAL_STATUS` | Public | `"Registrations Open"` | Dynamic live status badge text in the top navbar. |
| `NEXT_PUBLIC_SUPABASE_URL` | Public / Server | `https://<project-ref>.supabase.co` | Supabase Project URL (**Settings → API**). *(If a `db.<ref>.supabase.co` Postgres URI is entered by mistake, `src/lib/supabaseAdmin.ts` automatically resolves the HTTPS origin, though using the HTTPS Project URL directly is recommended.)* |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Public / Server | `eyJ...` or `sb_publishable_...` | Supabase anon/publishable key (**Settings → API**). |
| `SUPABASE_SERVICE_ROLE_KEY` | Server Only | `eyJ...` or `sb_secret_...` | Supabase service role secret key (**Settings → API**). Never expose with `NEXT_PUBLIC_`. |
| `ADMIN_EMAILS` | Server Only | `admin1@example.com,admin2@example.com` | Comma-separated organizer email addresses allowed to log into `/admin`. |
| `ADMIN_PASSWORD` | Server Only | `change-me-strong-admin-password` | Shared fixed password valid for every email in `ADMIN_EMAILS`. |
| `SESSION_SECRET` *(optional)* | Server Only | Random 32+ char string | Optional explicit HMAC signing secret for `hackathon_session` and `hackathon_admin_session` cookies (falls back to `SUPABASE_SERVICE_ROLE_KEY` / `ADMIN_PASSWORD`). |

### Step 3: Initialize the Supabase Database

1. Open your Supabase project dashboard and go to **SQL Editor**.
2. Copy the entire contents of [`supabase/schema.sql`](supabase/schema.sql) and execute it.
   - Creates `portal_settings` (with default row `id = 1`), `teams`, and `portal_users` idempotently.
   - Safe to re-run if upgrading from an earlier schema revision (`CREATE TABLE IF NOT EXISTS` and `ALTER TABLE ... ADD COLUMN IF NOT EXISTS`).

### Step 4: Run Locally & Verify Build

```bash
# Start local development server at http://localhost:3000
npm run dev

# Verify TypeScript, Next.js production build, and ESLint
npm run build
npm run lint
```

### Step 5: Deploy on Vercel

This repository includes [`vercel.json`](vercel.json) (`{ "framework": "nextjs" }`) to ensure App Router pages and API routes deploy properly.

1. Import the repository into Vercel and confirm **Framework Preset** is **Next.js** and **Root Directory** is the project root (`.`).
2. Add all variables from Step 2 (`NEXT_PUBLIC_PORTAL_STATUS`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `ADMIN_EMAILS`, `ADMIN_PASSWORD`, and optional `SESSION_SECRET`) in **Project Settings → Environment Variables** for both **Production** and **Preview**.
3. Trigger a deployment. Visit `/` to browse the portal, `/register` to submit a team, and `/admin` to manage registrations and evaluation stages.
