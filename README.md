# The Cryptic Controller — Studio Website

**Research Smarter. Automate Better. Build with Confidence.**

Marketing site for The Cryptic Controller, an independent AI Automation & B2B Research Studio. Single-page React app aimed at turning UK/US B2B visitors into qualified conversations and small, clearly scoped paid pilots.

## Sections

1. **Hero**: brand tagline and the headline "Turn Hours of B2B Research Into Actionable, Source-Backed Insights", with "Request a Research Pilot" (prefilled email) and "View Sample Work" CTAs
2. **Services**: B2B Account Research as the lead service; RFQ & BidOps Automation and AI Workflow Automation as secondary. Each lists its deliverables and who it suits.
3. **Sample Work**: five-company research sample with citations, check dates, confidence labels, uncertainty notes and an explicit *Demonstration — Not Client Work* banner, plus PDF / CSV / HTML downloads
4. **Paid Pilot**: the Five-Account Research Pilot, covering scope, deliverables, human review, next steps and what is not promised. No prices, deadlines, metrics or guarantees.
5. **Technical Proof**: Agentic-OS (flagship) plus other public repositories, each checked against its source
6. **How We Work**: Understand → Scope → Demonstrate → Validate → Deliver
7. **Contact**: "Request a Research Pilot" prefilled email, a general enquiry email, and a copy-email button that falls back to selecting the address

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
| `VITE_CONTACT_EMAIL` | **Yes, for production builds** | Address used by every email CTA. `npm run build` fails if it is missing or not a valid address, so a site with dead contact buttons can't ship. |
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
| `npm test` | Vitest suite (data integrity, download sync, rendering, accessibility behaviour) |
| `npm run samples` | Regenerate the sample downloads in `public/downloads/` from `src/data/research.ts` (PDF needs Playwright + Chromium installed) |

## Content rules (enforced by tests)

- Every non-analyst fact in `src/data/research.ts` must cite a known source. Every company needs at least one uncertainty note.
- Labels separate **verified (primary)**, **verified (official filing via mirror)**, **computed**, and **analyst note** (our interpretation, never a source claim).
- The Paid Pilot section may not contain prices or percentage claims, and example pilots are marked *Proposals — not completed projects*.
- The page may not contain testimonial or client claims.

### Updating the research sample

Edit `src/data/research.ts`. Re-check each figure against its source, update `VERIFIED_ON`, then run `npm run samples` and `npm test`. The tests fail if the CSV or HTML downloads drift from the data. Figures were last checked on **2026-11-29**.

### Sample downloads

`public/downloads/` holds the generated report (PDF and HTML) and spreadsheet (CSV, UTF-8 with BOM for Excel). Every file carries the *Demonstration — Not Client Work* label and lists every source.

### Updating technical proof

Edit `src/data/projects.ts`. Only list public repositories, and only claim what a reviewer can confirm in the repo.

## Deploying

`npm run build` produces a static `dist/` folder that any static host can serve (GitHub Pages, Netlify, Vercel, Cloudflare Pages). No deployment has been made from this repository.

### Deployment checklist

- [ ] `VITE_CONTACT_EMAIL` set in the host's build environment (the build fails without it)
- [ ] `npm run lint && npm run typecheck && npm test && npm run build` all pass
- [ ] Research figures re-checked if `VERIFIED_ON` is more than a few months old, then `npm run samples` re-run
- [ ] On the deployed page, click each email CTA, the copy button and the three downloads
- [ ] Spot-check a few source links and the four GitHub repository links
- [ ] Set `VITE_SITE_URL` and, once the domain is known, add canonical/`og:url` tags and an `og:image`
- [ ] Optional: add privacy-friendly analytics *only* if you want it, and disclose it (none is included)

## Disclosure

Independent studio building practical AI and automation solutions. Demonstrations and engineering projects are not presented as paid client engagements. Companies named in the research sample are used for illustration only and imply no relationship.
