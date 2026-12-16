# NPrep Play & Learn — Prototype Architecture (`architexture.md`)

This document defines the product, information, screen, state, data, and resilience architecture for the **Play & Learn** Games Hub prototype, derived from [problemstatement.txt](file:///c:/Users/Urmi%20Maheshwari/Desktop/Nprep/problemstatement.txt).

---

## 1. Architectural Overview & Principles

### 1.1 Core Goal
Re-engage dormant free users (registered 7–30 days ago, inactive for the last 7 days) by providing a meaningful, low-effort daily learning habit over a 7-day window and beyond—without relying on paid conversions, paid-content unlocks, or generic notifications.

### 1.2 Design & Engineering Principles
- **Client-First, Zero-Backend Dependency:** All gameplay, matchmaking, scoring, and puzzle interactions run client-side using local state and realistic nursing-exam datasets (NORCET/AIIMS, RRB, ESIC, DSSSB, CHO).
- **Lightweight & Patchy-Network Resilient:** Built for Tier 2/Tier 3 mobile-first users on unstable 2G/4G connections. Minimal asset payloads, no heavy animations, and graceful interrupted-session recovery.
- **Extension, Not Replacement:** Integrates naturally as a dedicated **Play & Learn** hub alongside NPrep's existing Question Bank, Test Series, Lectures, Daily Quiz, and Leaderboard—without rebuilding them.
- **Privacy & Independence by Design:** Uses auto-generated anonymous player IDs (e.g., `2323mmdhdhd`, `8472qx9pkl`) with zero personal information (no names, emails, or phone numbers) and no friend/group prerequisites.

---

## 2. Information Architecture (IA) & Navigation

### 2.1 High-Level Navigation Hierarchy

```text
NPrep App Shell (Existing)
└── Play & Learn (Games Hub)
    ├── Header & Anonymous Player Badge (e.g., ID: 8472qx9pkl)
    ├── 7-Day Journey / Daily Challenge Banner (Contextual)
    ├── Personal Performance Snapshot (Recent score / Rapid Fire best)
    └── Game Mode Cards (Independently Accessible)
        ├── 1. Fastest Finger First  ──► Intro/Matchmaking → Gameplay → Reveal → Winner → Replay/Hub
        ├── 2. Rapid Fire            ──► Rules/Ready → 5-Min Gameplay → Feedback → Summary/Best → Replay/Hub
        ├── 3. Head-to-Head Showdown ──► Matchmaking → Vs Screen → 10-Q Gameplay (+Double Points) → Winner → Rematch/Hub
        └── 4. Concept Detective     ──► Daily Puzzle Select → Instructions → Puzzle Interaction → Explanation → Summary → Replay/Hub
```

### 2.2 Common Gameplay Loop
Every game mode follows a predictable, low-friction navigation flow:

`Games Hub` → `Game Intro / Instructions` → `Ready / Matchmaking` → `Active Gameplay` → `Feedback / Explanation` → `Results Summary` → `Replay` or `Return to Games Hub`

### 2.3 Seven-Day Engagement Journey Architecture
The 7-day journey is a **non-forcing, contextual layer** over the Games Hub (students are never forced to play all four modes in a single session):
- **Day 1:** Re-engagement entry point introducing *Play & Learn* with a short, easy-to-start challenge.
- **Day 2:** Surface a different game mechanic to prevent repetition.
- **Day 3:** Display personal progress (previous score or completed challenges) and invite another attempt.
- **Day 4:** Highlight *Concept Detective* and a fresh daily puzzle.
- **Day 5:** Encourage a competitive match (*Fastest Finger First* or *Head-to-Head Showdown*).
- **Day 6:** Surface a fresh challenge alongside relevant progress from earlier sessions.
- **Day 7:** Present a weekly performance recap and offer a new challenge to sustain the routine.

*Notification Hook (Preview/Entry Only):* Contextual, limited push notifications as the primary re-engagement channel (WhatsApp/Telegram only where consent and channel availability permit).

---

## 3. Screen Architecture & State Machines

### 3.1 Common Screens
1. **Games Hub (`Play & Learn`):** Friendly heading, supporting copy, 4 visually distinct game cards (title, tagline, estimated duration, `Play Now` CTA), Daily Challenge section, and compact personal performance summary.
2. **Game Introduction / Instructions:** Concise rules, scoring breakdown, and duration.
3. **Ready-to-Start State:** Clear primary CTA to begin timer or matchmaking.
4. **Results Summary:** Score, accuracy, educational takeaway, and personal best comparison (where applicable).
5. **Replay / Return Navigation:** One-tap `Play Again` / `Rematch` and `Back to Play & Learn`.

---

### 3.2 Game 1: Fastest Finger First
- **Mechanic:** Speed + Accuracy + Competition (2 players receive the same question simultaneously; fastest correct answer earns bonus points, slower correct earns fewer, incorrect earns 0).
- **Screen Flow:**
  1. `Matchmaking` (searching for opponent with anonymous ID)
  2. `Match Found` (displays player ID vs. opponent ID)
  3. `Countdown` (3-2-1 readiness)
  4. `Live Question` (question card, options, live timer)
  5. `Answer Submitted` (locked selection state, prevents double submit)
  6. `Waiting for Opponent` (if player answers before simulated opponent)
  7. `Answer Reveal & Explanation` (correct answer, points breakdown, nursing concept explanation)
  8. `Final Winner Screen` (win/loss/draw outcome + replay/hub options)

---

### 3.3 Game 2: Rapid Fire
- **Mechanic:** Individual Timed Challenge + Personal Improvement (answer as many questions as possible in 5 minutes; beat previous personal best).
- **Screen Flow:**
  1. `Rules & Scoring`
  2. `Ready Screen`
  3. `Active Gameplay` (5:00 countdown timer, sequential questions, running score & streak)
  4. `Correct Feedback` (instant lightweight visual confirmation + score increment)
  5. `Incorrect Feedback` (instant lightweight indication, 0 points, brief correction)
  6. `Timer Warning` (e.g., final 30–60 seconds visual cue)
  7. `Time-Up State` (auto-lock input at 0:00)
  8. `Performance Summary` (attempted, correct, total score)
  9. `Personal Best Comparison` (new record badge, comparison vs. previous best, or first-run baseline message)

---

### 3.4 Game 3: Head-to-Head Showdown
- **Mechanic:** Competition + Strategy (10 shared questions in identical order; each player has **one** `Double Points` power-up per match).
- **Screen Flow:**
  1. `Opponent Matchmaking`
  2. `Match Found`
  3. `Player-vs-Opponent Screen` (anonymous IDs, 10-question format)
  4. `Question Gameplay` (question `1/10` to `10/10`)
  5. `Power-Up Available State` (`Double Points` toggle visible before locking answer)
  6. `Double Points Activated State` (active indicator for current question; disabled for remainder of match)
  7. `Opponent Progress` (live/simulated opponent score & question progress)
  8. `Scoreboard & Match Progress` (running score comparison)
  9. `Final Winner Announcement` (after Question 10)
  10. `Rematch` (play new 10-question set or return to hub)

---

### 3.5 Game 4: Concept Detective
- **Mechanic:** Conceptual Understanding + Puzzle Solving (1–2 minutes per puzzle; non-MCQ interactive formats).
- **Screen Flow:**
  1. `Daily Puzzle Selection` (shows today's puzzle & completion status)
  2. `Puzzle Instructions`
  3. **Four Distinct Puzzle Views:**
     - **A. Find the Clue:** Progressive/selectable 3–4 clinical/nursing clues → identify the concept.
     - **B. Match the Concept:** Tap-to-match or drag-and-drop concept-to-definition pairs.
     - **C. Spot the Mistake:** Statement containing an incorrect clinical/nursing fact → highlight/select the erroneous segment.
     - **D. Complete the Sequence:** Logical or clinical protocol sequence with a missing step → select/place the missing element.
  4. `Correct / Incorrect Feedback`
  5. `Concept Explanation` (concise educational rationale)
  6. `Daily Completion Summary`
  7. `New Puzzle / Replay` (practice other puzzle types or revisit)

---

## 4. Client-Side State & Data Architecture

### 4.1 Anonymous Identity Service
- Generates a persistent alphanumeric ID on first visit (e.g., `^[0-9]{4}[a-z0-9]{6,7}$` such as `8472qx9pkl`) and stores it in `localStorage`.
- Same ID is reused across all screens and game modes in the session.
- Simulated opponents receive similarly formatted generated IDs; no real user data is ever exposed or implied.

### 4.2 Local Persistence Schema (`localStorage` / `sessionStorage`)
```json
{
  "playerId": "8472qx9pkl",
  "selectedLevel": "intermediate",
  "hasSelectedInitialLevel": true,
  "levelPerformance": {
    "beginner": { "recentAccuracies": [80, 90, 85] },
    "intermediate": { "recentAccuracies": [] },
    "advanced": { "recentAccuracies": [] }
  },
  "journeyDay": 1,
  "rapidFireBestScore": 140,
  "dailyPuzzleStatus": {
    "date": "2026-12-16",
    "completed": false,
    "lastPuzzleType": "find_the_clue"
  },
  "recentResults": [
    { "game": "fastest_finger_first", "score": 85, "outcome": "win", "timestamp": "..." }
  ],
  "interruptedSession": null,
  "analyticsEvents": []
}
```

### 4.2.1 Level Selection & Progression Rules (Initial Prototype Rules)
- **First Visit Selection:** Prompt new users to select `Beginner`, `Intermediate`, or `Advanced` (never assume `Beginner` by default). Users can start at any level and switch levels anytime from the hub.
- **Separate Pools & Tracking:** Each level maps to its own difficulty-tagged nursing question pool (`easy`, `medium`, `hard`) and tracks recent accuracy separately.
- **Non-Automatic Progression Suggestions:**
  - `Beginner → Intermediate` or `Intermediate → Advanced`: Suggest trying the next level if accuracy is **≥ 80%** across the **last 3 completed challenges** at that level; the user decides whether to accept.
  - **Below 50% accuracy:** Suggest revisiting explanations and practising the same level.
  - *(Initial product rules for the prototype, not validated learning benchmarks.)*

### 4.3 Content Datasets (Static JSON Modules)
- **MCQ Bank (for Fastest Finger First, Rapid Fire, Head-to-Head Showdown):**
  - `id`, `subject` (e.g., Medical-Surgical, Anatomy, Pharmacology, OBG, Community Health), `questionText`, `options[]`, `correctIndex`, `explanation`, `difficulty`.
- **Concept Detective Puzzle Bank:**
  - `id`, `type` (`find_the_clue` | `match_the_concept` | `spot_the_mistake` | `complete_the_sequence`), `prompt`, `interactivePayload`, `solution`, `explanation`, `estimatedMinutes`.

### 4.4 Simulated Matchmaking & Opponent Engine
- Simulates realistic matchmaking delay (1.5–3 seconds) with cancel/retry support.
- Generates an anonymous opponent ID and simulates response timing and accuracy probabilistically so matches feel competitive without implying real live users are connected.

---

## 5. Edge Cases & Resilience Architecture

Every game mode and hub state must handle the following UI states with clear, reassuring copy (never punishing users for connectivity drops):

| Category | Edge Case | Required Architectural / UI Handling |
| :--- | :--- | :--- |
| **Matchmaking** | No opponent found | Timeout fallback with `Retry Matchmaking` or `Try Solo Mode (Rapid Fire / Concept Detective)` CTA. |
| **Matchmaking** | Opponent leaves / disconnects | Reassuring banner ("Opponent disconnected"), award fair completion/summary or offer instant rematch. |
| **Connectivity** | Network drops mid-match | Pause/preserve local state; show non-punitive reconnect/resume prompt. |
| **Connectivity** | Question fails to load | Graceful retry card (`Tap to Reload Question`) without losing accumulated match score. |
| **Gameplay** | Timer reaches zero | Auto-submit/lock question as unanswered (0 points), show explanation, and advance cleanly. |
| **Gameplay** | Double answer submission | Immediate input lock + disabled option buttons on first tap. |
| **Gameplay** | Exiting game midway | Confirmation modal ("Leave match? Progress in this round won't be saved") with `Stay` / `Exit to Hub`. |
| **Strategy** | Using Double Points > 1 time | Disable and visually mark `Double Points: Used` after activation; ignore duplicate clicks. |
| **Progression** | Daily puzzle already completed | Show completed state with explanation review and option to try another practice puzzle. |
| **Progression** | No previous Rapid Fire score | Display "First Attempt — Set Your Baseline!" instead of an empty/broken comparison. |
| **Outcomes** | Score of zero | Supportive, encouraging message + explanation review + `Try Again` CTA. |
| **Outcomes** | New personal best / Win / Loss | Distinct celebratory state for personal best/win; constructive, low-friction rematch prompt for loss. |
| **Recovery** | Returning after interrupted session | Detect `interruptedSession` on Hub load and offer `Resume` or `Start Fresh`. |

---

## 6. Analytics & Measurement Architecture

### 6.1 Event Instrumentation
Track game-specific engagement separately from core NPrep study metrics:
- `games_hub_viewed`
- `game_selected` (`game_id`)
- `game_started` (`game_id`) — *Note: a start alone does NOT count as meaningful engagement.*
- `game_completed` (`game_id`, `score`, `duration_sec`)
- `questions_attempted` (`game_id`, `count`, `correct_count`)
- `explanations_viewed` (`game_id`, `question_or_puzzle_id`)
- `replay_started` (`game_id`)
- `return_to_games_hub` (`from_game_id`)
- `distinct_game_active_days`

### 6.2 Alignment with NPrep Active-Day Definition
For comparability with NPrep's existing platform metrics, a student is counted as **active on a day** if they perform any one of:
- Watch 5+ minutes of video.
- Attempt 3+ questions across QBank, tests, and Daily Quiz combined.
- Fully submit the Daily Quiz.
- Visit the Jobs section.

### 6.3 Primary Cohort Evaluation Metrics
- **Reactivation Rate:** % of eligible dormant free users returning during the 7-day window.
- **Distinct Active Days:** Average distinct active days per reactivated user across Days 1–7.
- **Retention Checkpoints:** Day 1, Day 3, and Day 7 active usage.
- **Sustained Habit:** Week 2 repeat activity.

*(All numerical targets are treated as experiment hypotheses to be validated against dormant cohort baselines.)*

---

## 7. UI/UX, Accessibility & Performance Specifications

- **Audience Fit:** Clean, modern Indian edtech aesthetic—youthful but not childish, professional, and easy to understand for Hindi/Hinglish-first Tier 2/3 nursing aspirants.
- **Visual System:** Consistent NPrep design tokens, rounded cards, subtle shadows, clear typography, high-contrast timers/progress bars, and distinct visual accents per game:
  - *Fastest Finger First:* Speed, countdown, competition.
  - *Rapid Fire:* Timer, streak, personal record.
  - *Head-to-Head Showdown:* Versus layout, scoreboard comparison, Double Points badge.
  - *Concept Detective:* Clues, mystery, matching, discovery.
- **Mobile-First & Low-Bandwidth:** Large tap targets (≥44×44px), minimal DOM depth, zero reliance on heavy animations or large media files for core interactions.

---

## 8. Explicit Architectural Boundaries (Out of Scope)

1. **No Monetization Mechanics:** No paid conversion flows, paywalls, or paid-content unlocks.
2. **No Platform Rebuilds:** Do not rebuild NPrep's Question Bank, Test Series, or global Leaderboard.
3. **No Social Graph Requirements:** Do not require friends, invites, or pre-existing groups.
4. **No Complex Economies:** No coins, virtual currencies, or extra power-ups beyond the single `Double Points` mechanic in Head-to-Head Showdown.
5. **No Real-Time Backend:** No WebSockets or live multi-user server infrastructure; all multiplayer is cleanly simulated.
6. **No PII Exposure:** Never display personal names, emails, or phone numbers.
