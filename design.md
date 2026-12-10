# Design System & Copywriting Guidelines

This document defines the strict visual, typographic, layout, and copywriting rules for the **Blockchain Club Hackathon Portal** (`src/app/**` and `src/components/**`). Every UI change must adhere to these standards.

## 1. Visual Identity & Palette
- **Theme:** Deep Space Black (`#040406`) + Bitcoin Orange (`#F7931A`).
- **3D Background:** Preserve the fixed Three.js WebGL starfield and scroll-driven metallic orange coin (`SpaceBackground3D`) behind content.
- **Surfaces:** Crisp smoked obsidian cards (`bg-[#0B0B0F]/80 border border-white/[0.08] rounded-xl backdrop-blur-md`). Avoid noisy gradients, excessive neon box-shadow blooms, or busy hover animations that distract from readability.

## 2. Eyebrow Headings & Badge Discipline
- **No decorative eyebrow tags:** Never place tiny uppercase micro-headers, pill labels, or category tags above section titles (e.g., no `"EVENT TIMELINE"`, `"WHY PARTICIPATE"`, `"REGISTRATION"` above headings).
- **Single status exception:** Only the dynamic `process.env.NEXT_PUBLIC_PORTAL_STATUS` badge is permitted as a status pill. Render it as a compact, minimal status indicator with a subtle dot and no extra wrapper label.
- Let section headings stand on their own with clean vertical spacing and whitespace.

## 3. Typography & Type Scale
- **Single Typeface:** Use **`Inter`** exclusively across the entire application (`body`, headings, buttons, inputs). Never import or reference secondary/decorative display fonts (`Syne`, `Space Grotesk`, `Orbitron`, etc.).
- **Strict Type Scale (no arbitrary `text-[...]` sizes):**
  - **Hero H1:** `text-4xl sm:text-5xl lg:text-6xl font-semibold tracking-[-0.03em] leading-[1.08]`
  - **Section H2:** `text-2xl sm:text-3xl font-semibold tracking-[-0.025em] leading-tight`
  - **Card H3:** `text-base sm:text-lg font-medium tracking-[-0.01em]`
  - **Body / Subtitle:** `text-sm sm:text-base text-zinc-400 leading-relaxed`
  - **Metadata / Helper / Timestamps:** `text-xs sm:text-sm text-zinc-500`

## 4. Title & Heading Rules
- **Single-line desktop titles:** Every `<h1>`, `<h2>`, and `<h3>` across `/`, `/login`, and `/signup` must be concise (2–4 words) so it fits cleanly on a single line on desktop without orphan-word wrapping. Use `text-balance` where mobile wrapping is unavoidable.
- **Canonical Section Titles:** `Blockchain Club Hackathon` (Hero), `Why Join`, `Schedule`, `Register Your Team`, `Registered Teams`.
- **Card Titles:** Must fit cleanly on 1 line.

## 5. Copywriting & De-Slop Rules
- **Banned AI Buzzwords:** Never use *"unleash"*, *"elevate"*, *"seamless"*, *"cutting-edge"*, *"non-stop shipping"*, *"empowering"*, *"game-changing"*, *"dive into"*, *"ready to build the future?"*, *"curated"*, *"ecosystem"*, *"next-generation"*.
- **Minimal Subtitles:** If a section heading is self-explanatory (`Schedule`, `Register Your Team`, `Registered Teams`), omit the subtitle or keep it to **6–8 plain words** max on 1 short line.
- **Concise Card Copy:** Descriptions inside schedule items, bento cards, and auth forms must be **1 crisp, concrete sentence (max 10–14 words)** stating what actually happens.
- **No Redundant Helper Text:** Do not add obvious helper text beneath self-explanatory form labels (e.g., no `"Enter your team's unique name here"` under `Team Name`).

## 6. Unified Button & Control System
Use the shared `Button` component (`src/components/ui/Button.tsx`) and consistent input classes across all pages:
- **Button Sizes:**
  - `md` (Hero CTA, Form Submit, Auth Submit): `h-10 px-5 rounded-lg text-sm font-medium`
  - `sm` (Navbar Login/Sign Up, Logout, Schedule Filter Tabs): `h-9 px-3.5 rounded-lg text-sm font-medium`
- **Button Variants (3 Only):**
  - `primary`: `bg-[#F7931A] text-[#040406] hover:bg-[#FF9F1C]` (clean, no excessive glow bloom)
  - `secondary`: `bg-white/[0.06] border border-white/10 text-zinc-100 hover:bg-white/[0.1]`
  - `ghost`: `text-zinc-400 hover:text-white hover:bg-white/[0.04]`
- **Consistent Radii:** Use `rounded-lg` across all buttons and inputs (reserve `rounded-full` strictly for status indicator dots/pills).
- **Form Inputs:** Uniform `h-10 px-3.5 rounded-lg text-sm bg-white/[0.04] border border-white/10 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-[#F7931A]` across Registration, Login, and Signup.

## 7. Layout Rhythm & Navbar
- **Container:** Standardize section containers to `max-w-5xl mx-auto px-4 sm:px-6`.
- **Vertical Rhythm:** Use consistent `py-16 sm:py-24` section spacing.
- **Navbar:** Single-row, uncluttered `h-16` sticky glass navbar.

## 8. Functional Guardrails
Never break or remove:
- Dynamic `process.env.NEXT_PUBLIC_PORTAL_STATUS` badge (never hardcoded).
- Interactive schedule filters (`All`, `Day 1`, `Day 2`, `Judging`).
- Team registration form validation (Team Name, Leader Name, Leader Email, Team Size 2–4, Problem Track).
- `localStorage`-persisted Registered Teams Directory (SSR-safe).
- Supabase `/login` and `/signup` authentication & team member pre-provisioning flows.
