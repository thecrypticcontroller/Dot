# The Cryptic Controller — Studio Website

**Research Smarter. Automate Better. Build with Confidence.**

Marketing site for The Cryptic Controller, an independent AI Automation & B2B Research Studio. Single-page React app aimed at turning UK/US B2B visitors into qualified conversations and small, clearly scoped paid pilots.

## Sections

1. **Hero**: value proposition, "Explore Our Work" and "Discuss a Pilot" CTAs
2. **Services**: B2B Account Research, RFQ & BidOps Automation, AI Workflow Automation
3. **Sample Work**: five-company research sample with citations, check dates, confidence labels and an explicit *Demonstration — Not Client Work* banner
4. **Technical Proof**: Agentic-OS (flagship) plus other public repositories, each checked against its source
5. **How We Work**: Understand → Scope → Demonstrate → Validate → Deliver
6. **Paid Pilot**: what a pilot includes and what is not promised. No prices, metrics or guarantees.
7. **Contact**: email CTAs (prefilled pilot brief) and a copy-address button

## Stack

React 18 · TypeScript · Vite 5 · Tailwind CSS 3 · Vitest + Testing Library · ESLint 9. All free/open-source. No runtime dependencies beyond React, no external fonts, trackers or analytics.

## Setup

Requires Node.js 18+ (tested on Node 22).

```bash
npm install
cp .env.example .env.local   # then set VITE_CONTACT_EMAIL
npm run dev                  # http://localhost:5173
```

### Environment

| Variable | Required | Purpose |
|---|---|---|
| `VITE_CONTACT_EMAIL` | **Yes, for production builds** | Address used by every email CTA. `npm run build` fails if it is missing, so a site with dead contact buttons can't ship. |
| `VITE_SITE_URL` | No | Public URL once deployed. |

Vite inlines `VITE_*` values into the client bundle at build time, so the address is public on the site, which is intended for a contact email. Never put secrets in `VITE_*` variables.

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Dev server with hot reload |
| `npm run build` | Type-check + production build to `dist/` |
| `npm run preview` | Serve the built `dist/` locally |
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript project check |
| `npm test` | Vitest suite (data integrity + rendering + accessibility behaviour) |

## Content rules (enforced by tests)

- Every non-analyst fact in `src/data/research.ts` must cite a known source. Every company needs at least one uncertainty note.
- Labels separate **verified (primary)**, **verified (official filing via mirror)**, **computed**, and **analyst note** (our interpretation, never a source claim).
- The Paid Pilot section may not contain prices or percentage claims, and example pilots are marked *Proposals — not completed projects*.
- The page may not contain testimonial or client claims.

### Updating the research sample

Edit `src/data/research.ts`. Re-check each figure against its source, update `VERIFIED_ON`, and run `npm test`. Figures were last checked on **2026-11-29**.

### Updating technical proof

Edit `src/data/projects.ts`. Only list public repositories, and only claim what a reviewer can confirm in the repo.

## Deploying

`npm run build` produces a static `dist/` folder that any static host can serve (GitHub Pages, Netlify, Vercel, Cloudflare Pages). Set `VITE_CONTACT_EMAIL` in the host's build environment. No deployment has been made from this repository.

## Disclosure

Independent studio building practical AI and automation solutions. Demonstrations and engineering projects are not presented as paid client engagements. Companies named in the research sample are used for illustration only and imply no relationship.
