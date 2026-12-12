# Changelog

## 1.16.0 - 2026-12-12 (proof over adjectives)
- Hero: "Check before you buy" line with counts computed from the data files (5 listed companies, 25 sourced facts, 8 dated sources, checked 29 Nov 2026, 4 public repos). Links to the sample and the repos.
- Story scene: the invented example card (Head of Growth / New market launch / p.4) is replaced by a real line from the sample: Sage ARR £2,884m (+12%) with its source and date.
- Marquee: slogans replaced by the source types the sample actually uses.
- Services: heading "One offer with a public sample. Three newer ones." Each offer says what you can check today; the three newer ones say there is no finished example yet.
- Tests: proof counts match the data, no invented example text, offers carry a proof line.

## 1.15.0 - 2026-12-12 (founder voice, no AI talk in the sales copy)
- Removed "AI" from the sales copy: descriptor is now "Independent B2B Research Studio"; hero, services, FAQ, footer, page title/meta, sample report header.
- New headline: "We do the account research. You walk into the pitch ready." Hero copy written as a small studio talking to the buyer.
- Brief diagram roles: You / Studio / Person. Caption: "We gather the sources. A person signs off every figure."
- FAQ "What tools do you use?" still says our own tools collect sources and draft notes and a person checks every figure (honest disclosure kept).
- Contact: "You deal with the founder directly, from the first email to delivery."
- Engineering projects and the research sample keep their technical terms (they describe real repos and quoted sources).
- Test: sales sections must not mention AI.

## 1.14.0 - 2026-12-12 (lag fix, smooth motion)
- Measured on the built site (vite build + preview), CPU throttled 4x, software GL. Desktop scroll 9.9 → 19.5 fps, desktop idle (services) 10.3 → 35.4 fps, desktop hero 3.5 → 14.6 fps, phone scroll 31.5 → 48.5 fps (janky frames 28% → 6%), phone idle 35.8 → 60 fps. Main-thread long tasks during scroll 58.6 s → 14 s. Chrome RSS 1006 → 874 MB.
- Removed every backdrop-filter (glass blur). Blur re-rendered the moving 3D under each card every frame; cards now use a solid 86% navy.
- World 3D: pixel ratio capped at 1, lighter core mesh (detail 44/24), 2200/1000 particles, lighter filament shell, 8-bit render target at 0.8x/0.75x, ripple trail loop skipped when no trail is active. Same core, particles, shell and post pass.
- Idle frame cap: world and hero drop to half rate after 1.5 s without input, and the world runs at half rate while the hero is on screen.
- Adaptive quality: 4 steps (render scale, pixel ratio, then fewer particles/filaments) when frames stay slower than 40 fps.
- Hero 3D: no antialias, pixel ratio 1.25 desktop / 1 phone, adaptive drop to 1.
- Film grain static (no animated layer). Flythrough frame cache smaller (peak 60 MB, was 84 MB).
- Scroll motion: hero copy and parallax use eased scrub (0.4 / 0.5) instead of locked scrub.

## 1.13.0 - 2026-12-12 (pilot conversion polish)
- Pilot terms in one place (`pilot` in src/config.ts): £300, 5 accounts, 5 working days once scope is agreed, £150 deposit, plus one extra account researched free (approved 2026-12-12).
- Pilot offer panel at the top of the pilot section: price, terms, "Start the pilot" and "See a sample brief".
- "How each brief is built" diagram: brief → source sweep → fact extraction → human check → delivery, with who does each step (You / AI / Person). HTML + CSS, no WebGL; static with reduced motion.
- Phone-only "£300 pilot · 5 accounts" button once the hero has scrolled away; hidden over the pilot and contact sections.
- Next steps: "Written scope & quote" → "Written scope" (the pilot price is fixed). Offer panel and diagram sit on solid panels so the 3D core never runs through them.

## 1.12.0 - 2026-12-10 (anime universe hardening, 8-phase spec)
- One canonical episode config (src/episodes.ts): id, title, sections, sky, particle and shell colour pairs, rim, haze + atmosphere strength, core shape, core brightness, desktop and mobile camera/core stations. Section eyebrows, index, hero tag and intro label are built from it.
- ChapterNav is the only episode controller: one IntersectionObserver over every section, multi-section episodes, instant initial/deep-link episode, 140 ms settle against flicker, tcc:episode {id, title, index} sent only on a real change, deep links (/#pilot) and hashchange jump correctly, full cleanup.
- WebGL world follows the episode, not the raw scroll fraction: it eases along the camera path to the active episode's station (separate phone path), morphs the core between neighbouring shapes, and blends sky, particles, shell, rim and atmosphere. A new event just retargets, so transitions never overlap or go stale. No new geometry or textures.
- EpisodeTitleCard: 1.1 s, cyan flash, newest card replaces the one on screen, nothing queued.
- Opening: 3400 ms + 450 ms fade = 3850 ms; 2D canvas backing store freed on exit.
- Tests: 73 (config, controller forward/back/multi-section/gaps/fast-scroll/cleanup/deep link, title card, opening skip triggers, session, reduced motion, no audio, cleanup).

## 1.11.0 - 2026-12-10 (anime cinematic universe)
- Seven episodes: EP01 The awakening → EP07 The next chapter. Episode index, section eyebrows, hero tag and links use narrative labels; service finder is "Choose your storyline" with the same clear service names, deliverables and price rules.
- Opening (3.4 s + 0.45 s fade, skip any time, no scroll lock, no audio): black, one particle, swarm assembles into the core, energy wave + flash, EP01 tag + TCC title + mascot, camera pushes in.
- Each episode has its own environment in the existing WebGL world (sky, particle and shell colours, core rim light, horizon haze), blended over ~1 s, with an impact flash on each cut. Uniform changes only: no new geometry, textures or passes.
- Episode title card (letterbox + flash + "EP0N · title") once per episode per visit; decorative, never blocks input, off for reduced motion.
- Phones get their own camera path and core positions (top band, alternating sides).
- Optional sound: a short sweep on episode cuts, only when sound is on.
- Technical proof now comes before the pilot so episodes run in order.

## 1.10.0 - 2026-12-10 (review fixes)
- Intro: removed the 2.6 s loading screen; brand title now 1.5 s + 0.45 s fade, skip button from the first frame, never locks scrolling, any key/click/scroll/touch skips it. WebGL scenes start after the intro so shader compiles cannot stall it.
- Sound: pending suspend timer is cancelled when sound is re-enabled; unmount clears the timer and closes the context; UI stays off if Web Audio is missing. 5 new tests incl. rapid on/off/on.
- Flythrough: frames kept as compressed bytes; only a small window of decoded ImageBitmaps (desktop 23, mobile 11) instead of up to ~440 MB decoded; requestAnimationFrame only runs while the section is near and still catching up to scroll.
- No-WebGL: real context probe shared by hero and world; no console errors when WebGL is disabled.
- Wording: "P1", "Press start", "Mission" removed; percentage skill bars removed; "Explore services", "Request this service", "Find the right service".
- Pricing: only approved prices ship. Unapproved prices are compiled out of production builds; review builds (VITE_SHOW_PROPOSED_PRICES=true) show them labelled "Proposed · pending approval".

## 1.9.0 - 2026-12-10
- From the ChatGPT plan: seven named chapters (eyebrows + fixed chapter index), particle "intelligence core" shell that assembles on load and leans toward the cursor, adaptive quality (drops pixel ratio, then halves the shell when frames run slow), opt-in synthesised ambient sound with a visible toggle (off by default, never autoplays).

## 1.8.0 - 2026-12-10
- Scroll-scrubbed cinematic flythrough after the hero: 120 pre-rendered frames (90 portrait on phones) of our own 3D signal city, sources beaming into the core, core opening into five brief cards. Four masked text beats and a progress bar.
- Cursor sparks and click fireworks (fine pointers only, off for reduced motion).

## 1.7.0 - 2026-12-10
- Kota-style particle logo in Contact: morphs TCC word, logo mark and dot; scatters from the cursor; click to morph.
- Hyperflow-style clarity: "Find your mission" picker, "Start here" pilot, compare-at-a-glance table, 8-question FAQ (nav link added).
- WebGL core shrinks away at the end so the particle logo takes over.

## 1.6.0 (2026-12-10): full-page WebGL world

- **WebGL world** behind every section (lazy chunk, 3.7 kB gzip + shared three.js): an iridescent shader core (simplex-noise displacement, thin-film fresnel colour) that morphs sphere → impact burst → cube → diamond → blob as the camera travels a scroll-locked spline, one station per section. It moves aside and dims where there is dense copy, and parks top-right on phones.
- **Cursor-reactive particle field** (3,200 points desktop, 1,400 phone) that parts around the pointer.
- **Fluid ripple + RGB split** screen pass that trails the cursor and strengthens with scroll speed.
- **Custom cursor** with magnetic buttons (mouse devices only).
- Perf: pixel ratio 1 on phones, 1.5 desktop; no antialias on the world (post pass instead); pauses in hidden tabs. Reduced motion or no WebGL: the SVG morph backdrop instead.

## 1.5.0 (2026-12-10): game-trailer layer

- **Loading screen** before the anime opening: three tilted comic panels of the mascot poses, studio name, rotating tips and a loading bar (2.6 s, skippable with the intro).
- **Title-screen hero**: P1 player tag, skill bars, spinning radar, blinking "Press start" that jumps to the explainer.
- **Cutscene explainer**: letterbox bars, chapter titles, game dialogue box with a "Controller" name tag, typewriter text, continue arrow, RGB-split flash on pose changes.
- **Mission select offers**: Mission 01–04 labels, time chip, "Start mission" button that opens a prefilled email for that offer.
- **Cinematic grade**: film grain and vignette over the whole site (grain off under reduced motion).
- Display face: Anton (OFL, self-hosted via @fontsource). All art is the studio's own mascot; no game brand assets used.

## 1.4.0 (2026-12-09): scroll motion graphics

- **GSAP ScrollTrigger + Lenis** smooth scroll (wheel only; touch stays native). Loaded as a separate chunk (~66 kB gzip), never in tests.
- **Morphing backdrop**: one fixed shape morphs circle → hexagon → anime impact burst → TCC chevron → diamond as you scroll the page (MorphSVG), turning and shifting colour, with a dashed orbit ring.
- **Kinetic type**: hero headline words rise in, then fly apart as you scroll away; every section title rises in character by character from a mask (SplitText).
- **Velocity marquees**: two outlined/solid type bands that speed up and skew with scroll speed.
- **Glassmorphism** cards: blurred glass, gradient hairline border, a light sheen that sweeps as they pass.
- **Counters**: offer prices count up when they enter.
- **Pinned horizontal rail** for the four offers on wide screens, cards swinging in from 3D.
- **Parallax** hero grid; explainer speed lines spin with progress; pose changes open with a circular iris.
- **Fix**: section reveals never fired on phones (Chrome clips intersection by the element's own clip-path). Now observes the parent.
- Reduced motion: none of the above runs.

## 1.3.0 (2026-12-09): explainer site and anime opening

- **Anime opening**: 3.9 s title sequence on first visit (speed lines, impact flashes, colour slash bars, mascot close-up, stamped title card "EP.01"), then a shutter cut into the site. Skip button, click or any key skips. Plays once per session; never under reduced motion.
- **Explainer story**: new section after the hero that plays the 30 s explainer script as a scroll story: five pinned scenes, pose changes with anime impact frames, subtitles with progress bar, and an end CTA. "Watch the 30-second video" opens the original explainer (720p, 2 MB). Reduced motion gets a static five-card storyboard.
- **Prices** checked against public market rates (see project research note): Company Brain Sprint £500 → £750, Regulatory Change Watch £300 → £400/month. Pilot (£300, five accounts) and API Change Watch (£150/month) unchanged.
- **Fix**: no horizontal overflow on phones while sections animate in.
- **Tests**: 33 → 34.

## 1.2.0 (2026-12-09): 3D hero and offers

- **3D hero**: the TCC mascot from the brand videos, rendered in three.js as an inflated, rim-lit figure with glowing eyes and trims, a scan-line build-in, holo panels for each offer, a moving grid floor and dust. Follows the pointer and turns as you scroll.
- **Performance**: three.js is lazy-loaded (separate chunk, ~120 kB gzip), pixel ratio capped (1.25 on phones), lighter meshes on small screens, no post-processing, rendering pauses off-screen and in hidden tabs.
- **Fallbacks**: still mascot image without WebGL; a single still 3D frame with prefers-reduced-motion.
- **Offers** replace Services: Account Research Pilot £300, Company Brain Sprint £500, Regulatory Change Watch £300/month, API Change Watch £150/month. Introductory prices, proposals not yet tested with buyers. Cards tilt in 3D on hover (desktop only).
- **Brand**: TCC logo in header and footer, apple-touch icon, © notice.
- **Anime pass**: cel-banded toon shading, a flickering power-up aura around the mascot, screen-space speed lines on the intro and on impacts, tap/click shockwave ring with a white impact flash, pose swap to the "presenting a brief" pose on scroll with a pixel-glitch build, and slash wipes with a light streak as each section arrives. All off under reduced motion.
- **Tests**: 31 → 33.

## 1.1.0 (2026-11-29): conversion round

- **Hero**: new benefit headline "Turn Hours of B2B Research Into Actionable, Source-Backed Insights"; the brand tagline is kept above it. CTAs are "Request a Research Pilot" (prefilled email) and "View Sample Work".
- **Services**: B2B Account Research is now the full-width lead service, listing what you receive and who it is for. RFQ & BidOps and AI Workflow Automation are secondary cards, each with "Ideal for".
- **Sample Work**: adds downloadable report (PDF + web page) and spreadsheet (CSV). These are generated from the same verified data by `npm run samples`, carry the demonstration label and list every source. Tests fail if the downloads drift from the data. All citations, dates, labels and uncertainty notes are kept.
- **Pilot**: new *Five-Account Research Pilot* with scope, deliverables, human review, five next steps and a "what we will not promise" list. No prices, deadlines, metrics or guarantees. The other pilot shapes stay labelled as proposals.
- **Contact**: headline and primary CTA "Request a Research Pilot", plus a general-enquiry email. The copy-email button falls back to selecting the address when the clipboard is blocked.
- **Build guard**: `VITE_CONTACT_EMAIL` must now be a valid address, not just contain "@". The check is shared by the app and `vite.config.ts`.
- **Design / a11y**: Pilot now sits right after Sample Work. The nav highlights the current section, the header goes solid on scroll, Escape closes the mobile menu, and the mobile menu has a full-width CTA. Section rhythm is tighter, headings use balanced wrapping, citation targets are larger, and the 360px horizontal overflow is fixed.
- **Tests**: 16 → 31. Tests changed only where the spec changed (headline, CTA names, proposal label wording).

## 1.0.0 (2026-11-29)

- Initial single-page site.
