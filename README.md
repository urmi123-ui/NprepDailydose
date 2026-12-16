# NPrep Daily Dose (`Play & Learn` Prototype)

A mobile-first, interactive React + Vite prototype for **NPrep** designed to re-engage dormant free nursing exam aspirants (NORCET/AIIMS, RRB, ESIC, DSSSB, CHO) through quick, low-effort daily learning games.

---

## Key Features

- **NPrep Home Screen Entry:** Opens on the NPrep Home experience with a dedicated **NPrep Daily Dose ⚡** entry card and top-bar pill.
- **Level Selection & Progression:**
  - Prompts students on opening **NPrep Daily Dose** to select **Beginner**, **Intermediate**, or **Advanced** (without assuming Beginner by default).
  - Each level maps to its own difficulty-tagged nursing exam question pool (`easy`, `medium`, `hard`) and tracks accuracy separately.
  - Suggests moving to the next level at **80%+ accuracy across the last 3 completed challenges** (user chooses whether to accept) and suggests revisiting explanations below **50% accuracy**. *(Initial prototype rules, not validated learning benchmarks.)*
- **Three Nursing Exam Game Modes:**
  1. **Fastest Finger First** (`10 Questions`) — Simulated 1v1 speed + accuracy duel with countdowns, speed-bonus scoring, and answer explanations.
  2. **Rapid Fire** (`1 min • 20 Questions`) — Fast solo sprint with instant feedback, streak tracking, and personal best comparison.
  3. **Head-to-Head Showdown** (`10 Questions`) — Strategic 1v1 match featuring a single-use **Double Points** power-up.
- **7-Day Engagement Journey & Anonymous Identity:** Contextual Day 1–7 nudges, push notification preview, and auto-generated anonymous player IDs (zero PII, zero monetization/paid-unlock mechanics).
- **Mobile-First & Offline-Resilient:** Compact iPhone/Android responsive shell (`100dvh`, safe-area insets, `≥44×44px` tap targets), mid-game exit guard, and `localStorage` persistence with in-memory fallback.

---

## Local Development

```powershell
# Install dependencies
npm install

# Start dev server (http://localhost:5173)
npm run dev

# Build for production (outputs to dist/)
npm run build
```

---

## Deployment (Vercel)

This repository includes `vercel.json` pre-configured for **Vite** (`npm run build` → `dist/`).
See [deployment.md](./deployment.md) for step-by-step GitHub + Vercel Dashboard and Vercel CLI instructions.

---

## Project Documentation

- [problemstatement.txt](./problemstatement.txt) — Product context, target cohort, problem statement, and constraints
- [architexture.md](./architexture.md) — Information architecture, screen flows, state schema, and analytics events
- [edgecase.md](./edgecase.md) — Connectivity, timer, matchmaking, and progression edge cases
- [implemnetaationplan.md](./implemnetaationplan.md) — Phased build plan and Android/iPhone specifications
- [deployment.md](./deployment.md) — Vercel deployment guide
