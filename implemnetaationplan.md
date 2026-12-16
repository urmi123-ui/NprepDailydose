# NPrep Play & Learn — Implementation Plan (`implemnetaationplan.md`)

This implementation plan breaks down the end-to-end build of the **Play & Learn** interactive prototype based on [problemstatement.txt](file:///c:/Users/Urmi%20Maheshwari/Desktop/Nprep/problemstatement.txt) and [architexture.md](file:///c:/Users/Urmi%20Maheshwari/Desktop/Nprep/architexture.md) (with resilience states detailed in [edgecase.md](file:///c:/Users/Urmi%20Maheshwari/Desktop/Nprep/edgecase.md)).

---

## 1. Prototype Scope & Technical Approach

- **Target Deliverable:** A functional, clickable, mobile-first web prototype demonstrating the **Play & Learn** Games Hub, all four game modes, anonymous player identities, session persistence, and edge-case handling—specifically tuned for **Android phones** (Chrome / Android WebView) and **iPhones** (iOS Safari / WebKit).
- **Recommended Stack:** React + Vite + CSS/Tailwind (lightweight, fast-loading, zero heavy animation libraries, ideal for simulating patchy 2G/4G performance on budget Android and iOS devices).
- **Zero-Backend Architecture:** All matchmaking, opponent behavior, scoring, and state persistence run client-side via `localStorage` (with in-memory fallback).

---

## 2. Proposed Project Structure

```text
src/
├── main.jsx
├── App.jsx                         # Top-level routing & state provider
├── styles/
│   └── tokens.css                  # NPrep colors, typography, card radii, ≥44px tap targets
├── data/
│   ├── nursingMcqs.js              # Realistic NORCET/AIIMS/RRB/ESIC/DSSSB/CHO MCQs + explanations
│   └── conceptPuzzles.js           # Datasets for all 4 Concept Detective puzzle types
├── services/
│   ├── identityService.js          # Anonymous playerId generator & persistence
│   ├── storageService.js           # localStorage wrapper (best scores, daily status, interruptedSession)
│   ├── matchmakingService.js       # Simulated opponent generator, response timing & disconnect/timeout hooks
│   └── analyticsService.js         # Client-side event logger (hub views, starts, completions, replays)
├── components/
│   ├── common/
│   │   ├── Header.jsx              # App bar with anonymous playerId badge
│   │   ├── ConfirmExitModal.jsx    # Mid-game exit guard
│   │   ├── ErrorRetryCard.jsx      # Question load failure / network drop recovery
│   │   └── NotificationPreview.jsx # Optional contextual push notification entry preview
│   ├── hub/
│   │   ├── GamesHub.jsx            # Play & Learn central screen + 4 game cards
│   │   ├── SevenDayBanner.jsx      # Contextual Day 1–7 journey surface
│   │   └── PerformanceSnapshot.jsx # Rapid Fire best & recent activity summary
│   └── games/
│       ├── FastestFingerFirst.jsx  # Matchmaking → Countdown → Live Q → Reveal → Winner
│       ├── RapidFire.jsx           # Rules → 5-min timer → Instant feedback → Personal Best
│       ├── HeadToHeadShowdown.jsx  # Vs screen → 10-Q match + Double Points → Scoreboard → Rematch
│       └── ConceptDetective.jsx    # Daily select → 4 puzzle views → Explanation → Summary
```

---

## 3. Phased Implementation Plan

### Phase 1: Foundation, Design System & Client State
1. **Scaffold App & Mobile-First Shell (Android + iPhone):**
   - Initialize Vite + React project with a centered mobile viewport container (`max-width: 430px` on desktop, full-bleed on mobile) using `100dvh` (with `100vh` fallback) to avoid iOS Safari address-bar clipping.
   - Configure `<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />` and CSS `env(safe-area-inset-*)` padding for iPhone notch/Dynamic Island and Home Indicator clearance.
   - Define clean, modern NPrep design tokens (rounded cards, subtle shadows, high-contrast timers, distinct accent colors per game mode, minimum `44×44px` tap targets, `touch-action: manipulation` to prevent iOS double-tap zoom).
   - Intercept browser/Android hardware `Back` navigation (`popstate`) during active matches so it opens `ConfirmExitModal` instead of exiting unexpectedly.
2. **Anonymous Identity & Storage Services:**
   - Implement `identityService.js` to generate and persist an anonymous `playerId` (e.g., `8472qx9pkl`) with zero PII.
   - Implement `storageService.js` for `selectedLevel`, `hasSelectedInitialLevel`, per-level `levelPerformance` accuracy history, `rapidFireBestScore`, `dailyPuzzleStatus`, `journeyDay`, `recentResults`, and `interruptedSession` (with in-memory fallback if `localStorage` is unavailable).
   - Level selection & progression rules (initial prototype rules, not validated benchmarks): prompt for level on first visit (never assume Beginner), allow starting/switching to any level, suggest next level at ≥80% accuracy across the last 3 completed challenges (user chooses whether to accept), and suggest revisiting explanations below 50% accuracy.
3. **Analytics Event Logger:**
   - Implement `analyticsService.js` to record `games_hub_viewed`, `game_selected`, `game_started`, `game_completed`, `questions_attempted`, `explanations_viewed`, `replay_started`, and `return_to_games_hub`.

### Phase 2: Nursing Content & Matchmaking Simulation
1. **Nursing Exam MCQ Bank (`nursingMcqs.js`):**
   - Author realistic, factually accurate nursing questions (Medical-Surgical, Pharmacology, Anatomy & Physiology, OBG, Community Health) with concise explanations.
2. **Concept Detective Puzzle Bank (`conceptPuzzles.js`):**
   - Author at least 1–2 complete puzzles for each of the four mechanics:
     - *Find the Clue* (3–4 progressive clues → concept selection)
     - *Match the Concept* (tap-to-match pairs)
     - *Spot the Mistake* (clickable sentence segments → identify error)
     - *Complete the Sequence* (clinical/logical sequence with missing step)
3. **Simulated Matchmaking & Opponent Engine (`matchmakingService.js`):**
   - Generate anonymous opponent IDs (e.g., `2323mmdhdhd`, `5621ztr8mn`).
   - Simulate realistic search delay (1.5–3s), opponent answer timing, and probabilistic accuracy.
   - Expose optional simulation triggers (for demoing *no opponent found* and *opponent disconnected*).

### Phase 3: Play & Learn Games Hub & 7-Day Context
1. **Games Hub Screen (`GamesHub.jsx`):**
   - Friendly heading and supporting message.
   - Four visually distinct game cards with exact taglines, estimated durations, and `Play Now` CTAs:
     1. *Fastest Finger First* — "Beat the clock. Beat your opponent."
     2. *Rapid Fire* — "How many can you answer in five minutes?"
     3. *Head-to-Head Showdown* — "Compete, strategise and win."
     4. *Concept Detective* — "Solve clues. Crack concepts."
   - Daily Challenge highlight & Personal Performance Snapshot (showing Rapid Fire personal best or first-attempt prompt).
2. **7-Day Journey & Interrupted Session Banner:**
   - Contextual Day 1–7 card (with a subtle day-selector for demoing the 7-day progression to reviewers).
   - Resume banner if `interruptedSession` is detected on load.
   - Optional notification preview modal/drawer showing contextual push notification copy.

### Phase 4: Implement All Four Game Modes
1. **Game 1 — Fastest Finger First:**
   - Screens: `Matchmaking` → `Match Found` → `Countdown (3-2-1)` → `Live Question` → `Answer Submitted / Waiting for Opponent` → `Answer Reveal & Explanation` → `Final Winner Screen` → `Replay / Hub`.
   - Scoring: Speed + accuracy bonus for faster correct answer; fewer points for slower correct; `0` for incorrect.
2. **Game 2 — Rapid Fire:**
   - Screens: `Rules & Scoring` → `Ready` → `Active Gameplay (5:00 timer)` → `Correct/Incorrect Instant Feedback` → `Timer Warning (< 30s)` → `Time-Up` → `Performance Summary & Personal Best Comparison`.
   - Persist and compare `rapidFireBestScore`.
3. **Game 3 — Head-to-Head Showdown:**
   - Screens: `Opponent Matchmaking` → `Match Found` → `Player vs Opponent` → `10-Question Gameplay` → `Double Points` toggle (single-use per match) → `Opponent Progress & Scoreboard` → `Final Winner Announcement` → `Rematch / Hub`.
4. **Game 4 — Concept Detective:**
   - Screens: `Daily Puzzle Selection` → `Puzzle Instructions` → Interactive Puzzle View (`Find the Clue`, `Match the Concept`, `Spot the Mistake`, `Complete the Sequence`) → `Feedback & Concept Explanation` → `Daily Completion Summary` → `Practice Another / Hub`.

### Phase 5: Edge Cases, Resilience & Guardrails
1. **Gameplay Guards:**
   - Synchronous `isAnswerLocked` to prevent double submissions.
   - Auto-lock & advance on `00:00` timer expiration.
   - Single-use enforcement for `Double Points` in Head-to-Head Showdown.
   - Mid-game exit confirmation modal.
2. **Failure & Empty States:**
   - No opponent found → `Retry` or `Try Solo Mode`.
   - Opponent disconnected → reassuring banner & fair completion.
   - Network drop / question load failure → non-punitive pause & `Tap to Reload`.
   - Zero score, tie match, no prior Rapid Fire score, and already-completed daily puzzle states.

### Phase 6: Verification & Demo Polish
1. Walk through every screen flow on both **Android** (`360×800` / `412×915` Chrome & WebView) and **iPhone** (`375×812` / `390×844` iOS Safari) viewports.
2. Verify platform-specific behaviors:
   - **iPhone (iOS Safari):** Safe-area insets around notch/Dynamic Island and Home Indicator, `100dvh` full-height layout, no double-tap zoom on rapid MCQ taps, smooth *Concept Detective* interactions without accidental pull-to-refresh or overscroll bounce.
   - **Android (Chrome / WebView):** Hardware/gesture `Back` button triggers `ConfirmExitModal` mid-game, clean rendering at `360px` width and system font scaling, smooth 60fps performance without heavy GPU blur/animations.
3. Verify all items in the [edgecase.md](file:///c:/Users/Urmi%20Maheshwari/Desktop/Nprep/edgecase.md) verification checklist.
4. Confirm zero PII, zero paid-content unlock prompts, and zero extra power-ups or virtual currencies.

---

## 4. Android & iPhone Platform Specifications

| Aspect | Android Phone (Chrome / WebView) | iPhone (iOS Safari / WebKit) |
| :--- | :--- | :--- |
| **Target Viewports** | `360×800` (budget/mid-range baseline), `412×915` | `375×812`, `390×844`, `430×932` |
| **Viewport & Safe Areas** | Standard status/nav bar clearance; avoid fixed elements overlapping Android gesture bar | `viewport-fit=cover` + `env(safe-area-inset-top)` / `env(safe-area-inset-bottom)` for notch & Home Indicator |
| **Dynamic Height** | `100dvh` with `100vh` fallback for older Android WebViews | `100dvh` so Safari's collapsing URL bar never hides bottom CTAs |
| **Touch & Tap Response** | `touch-action: manipulation`, ≥44×44px tap targets | `touch-action: manipulation`, `-webkit-tap-highlight-color: transparent`, `font-size ≥ 16px` on inputs to prevent auto-zoom |
| **Back Navigation** | Intercept `popstate` so Android hardware/gesture Back opens `ConfirmExitModal` mid-game | Support swipe-back gracefully and guard active matches with `popstate` / `beforeunload` |
| **Scroll & Puzzles** | `overscroll-behavior-y: contain` to avoid accidental pull-to-refresh in *Concept Detective* | `-webkit-overflow-scrolling: touch` & `overscroll-behavior: contain` for drag/tap puzzles |
| **Haptics / Feedback** | Optional `navigator.vibrate(20)` on tap/feedback (guarded by feature check) | Vibration API unsupported on iOS Safari — rely on crisp visual feedback only |
| **Performance** | Avoid heavy `backdrop-filter: blur` and large DOM trees for smooth performance on budget devices | Prefer CSS `transform`/`opacity` transitions; zero heavy media assets |

---

## 5. Definition of Done

The prototype is ready for review when:
- All four game modes are playable end-to-end with realistic nursing-exam questions and explanations.
- Anonymous player IDs and Rapid Fire personal bests persist across replays in the session.
- All required screens and edge-case states render cleanly on mobile viewports without layout overflow.
- The experience feels like a cohesive, lightweight extension of NPrep rather than a separate gaming app.
