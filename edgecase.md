# NPrep Play & Learn — Edge Cases & Resilience Specification (`edgecase.md`)

This document defines all edge cases, failure states, recovery flows, and UX copy guidelines for the **Play & Learn** Games Hub prototype, derived from [architexture.md](file:///c:/Users/Urmi%20Maheshwari/Desktop/Nprep/architexture.md) and [problemstatement.txt](file:///c:/Users/Urmi%20Maheshwari/Desktop/Nprep/problemstatement.txt).

---

## 1. Core Edge-Case Handling Principles

- **Non-Punitive UX:** Never punish Tier 2/Tier 3 users for patchy 2G/4G connectivity beyond what is strictly required for fair scoring.
- **Reassuring, Clear Copy:** Use simple, supportive English/Hinglish-friendly phrasing that avoids technical jargon.
- **Preserve Progress Where Possible:** Protect accumulated match scores, personal bests, and anonymous player IDs (`playerId`) across transient interruptions.
- **Zero Forbidden Mechanics:** Never offer paid unlocks, coin/currency compensations, or friend-invite workarounds as fallback paths.

---

## 2. Matchmaking & Simulated Multiplayer Edge Cases
*(Applies to **Fastest Finger First** and **Head-to-Head Showdown**)*

### 2.1 No Opponent Found
- **Trigger:** Simulated matchmaking exceeds the search timeout (e.g., > 5 seconds) or is configured to simulate an empty queue.
- **UI State:** Replace spinner with a calm empty-state card: *"No opponent available right now."*
- **Actions:**
  - Primary CTA: `Retry Matchmaking`
  - Secondary CTA: `Try Solo Mode` (routes to **Rapid Fire** or **Concept Detective** so the user still gets a low-effort learning session).
- **Analytics:** Do not log `game_started` as a completed engagement; log return/selection if user switches modes.

### 2.2 Opponent Leaves or Disconnects Mid-Match
- **Trigger:** Simulated opponent disconnects during an active round or fails to respond within the round timeout.
- **UI State:** Display a non-alarming banner: *"Opponent (e.g., 5621ztr8mn) disconnected."*
- **Behavior:**
  - **Fastest Finger First:** If the player already submitted a valid answer, reveal the correct answer and explanation so the learning value is preserved, then conclude cleanly.
  - **Head-to-Head Showdown:** Conclude the match fairly based on completed questions (or award a walkover completion summary) without penalizing the active student's score.
- **Actions:** `Play New Match` or `Back to Play & Learn`.

### 2.3 Student Cancels Matchmaking
- **Trigger:** User taps `Cancel` or `Back` while searching for an opponent.
- **Behavior:** Immediately abort the matchmaking timer, clean up pending match state, and return cleanly to the Game Intro screen or Games Hub.

---

## 3. Connectivity, Loading & Session Recovery Edge Cases

### 3.1 Network Drops During a Match
- **Trigger:** `navigator.onLine === false` or simulated network drop mid-gameplay.
- **UI State:** Non-blocking top banner or pause overlay: *"Connection lost. Your progress is saved."*
- **Behavior:**
  - Pause active countdown timers where fair (e.g., solo modes or between questions) and persist current `interruptedSession` state to `localStorage`.
  - When connectivity returns, display a `Resume` button so the student can continue without losing their round.

### 3.2 Question or Puzzle Fails to Load
- **Trigger:** Content lookup returns `null`/undefined or simulated fetch error occurs.
- **UI State:** Lightweight error card: *"Couldn't load this question. Let's try again."*
- **Behavior:**
  - Keep accumulated score and question index intact.
  - Provide `Tap to Reload` (retries loading the item) and `Back to Play & Learn` fallback.

### 3.3 Student Returns After an Interrupted Session
- **Trigger:** User closes the app/tab mid-game and reopens **Play & Learn**, where `interruptedSession` exists in `localStorage`.
- **UI State:** Subtle resume prompt card at the top of the Games Hub: *"You have an unfinished [Game Name] session."*
- **Actions:** `Resume` (restores question index, score, and remaining state) or `Start Fresh` (clears `interruptedSession`).

---

## 4. Input, Timer & Gameplay Guard Edge Cases

### 4.1 Timer Reaches Zero Before an Answer
- **Trigger:** Question timer (Fastest Finger First / Head-to-Head) or 5-minute session timer (Rapid Fire) hits `00:00`.
- **Behavior:**
  - **Single-Question Timer:** Immediately lock option buttons, record `0` points for that question, show *"Time's up!"* with the correct answer and explanation, then allow advancing.
  - **Rapid Fire 5:00 Timer:** Immediately lock input, transition to the `Time-Up State`, and navigate to the `Performance Summary` screen.

### 4.2 Student Submits an Answer Twice
- **Trigger:** Rapid double-tap on an answer option or tapping a second option before transition completes.
- **Behavior:**
  - Set `isAnswerLocked = true` synchronously on the first tap.
  - Disable all option buttons visually and functionally until the next question loads.
  - Ignore any subsequent click/submit events for the current question.

### 4.3 Student Exits a Game Midway
- **Trigger:** User taps the `Exit` / `Back` button during active gameplay.
- **UI State:** Lightweight confirmation modal: *"Leave this game? Your current round progress won't be saved."*
- **Actions:**
  - `Stay in Game` (closes modal, resumes play)
  - `Exit to Hub` (clears active round state, logs `return_to_games_hub`, returns to **Play & Learn**).

### 4.4 Student Tries to Use Double Points More Than Once
*(Applies to **Head-to-Head Showdown**)*
- **Trigger:** User attempts to tap the `Double Points` power-up after it has already been activated in an earlier question (or tapped twice on the same question).
- **Behavior:**
  - Track `doublePointsUsed: boolean` per match.
  - Once activated, mark the control as `Double Points: Used` (disabled state) for all remaining questions.
  - Ignore any programmatic or rapid-tap attempts to re-enable it.

---

## 5. Progression, Scoring & Outcome Edge Cases

### 5.1 No Previous Rapid Fire Score Exists
- **Trigger:** `rapidFireBestScore` is `null` or `undefined` in `localStorage` (first-time player).
- **UI State:**
  - On Games Hub card: Show *"No best score yet — Set your record!"*
  - On Performance Summary: Show *"First Attempt! Personal Best set to [Score]."* instead of a broken/empty delta.

### 5.2 Student Scores Zero
- **Trigger:** Match or solo session ends with `score === 0`.
- **UI State:** Encouraging, non-shaming summary: *"Every attempt builds exam readiness. Review the explanations and try again!"*
- **Actions:** Highlight `Review Explanations` / `Play Again` rather than emphasizing failure.

### 5.3 Student Achieves a New Personal Best
- **Trigger:** `currentScore > previousBestScore` in **Rapid Fire**.
- **UI State:** Clear, lightweight *"New Personal Best!"* badge showing both the new score and the improvement delta (e.g., `+20 pts`).
- **Behavior:** Update `rapidFireBestScore` in `localStorage` immediately upon completion.

### 5.4 Student Wins, Loses, or Draws a Match
*(Applies to **Fastest Finger First** and **Head-to-Head Showdown**)*
- **Win:** Clear winner banner with anonymous IDs (e.g., `You (8472qx9pkl) won!`), score breakdown, and `Rematch` / `Back to Hub`.
- **Loss:** Constructive result (*"Close match! Opponent 2323mmdhdhd edged ahead."*), score breakdown, and immediate `Rematch` CTA.
- **Draw / Tie:** *"It's a tie!"* state displaying equal scores and offering a `Rematch` tie-breaker.

### 5.5 Student Has Already Used the Daily Puzzle
*(Applies to **Concept Detective**)*
- **Trigger:** `dailyPuzzleStatus.completed === true` for today's date (`YYYY-MM-DD`).
- **UI State:** Show a *"Today's Daily Puzzle Completed"* badge on the Concept Detective entry card.
- **Actions:** Allow the user to `Review Today's Explanation` or `Play Practice Puzzle` (one of the other 3 puzzle types) so returning users are never blocked from engaging.

---

## 6. Concept Detective Puzzle-Specific Edge Cases

- **Find the Clue:** If the student guesses before revealing all clues, award full/bonus understanding feedback; if incorrect, reveal the remaining clues alongside the explanation.
- **Match the Concept:** Allow tapping a matched pair to unmatch/swap before final submission; disable `Submit` until all pairs are matched.
- **Spot the Mistake:** Highlight only one selectable segment at a time (or clear prior selection on new tap) so the user can adjust their choice before tapping `Check Answer`.
- **Complete the Sequence:** Prevent submission while the missing slot is empty; show clear visual placement of the selected step before locking the answer.

---

## 7. Identity & Seven-Day Journey Edge Cases

### 7.1 `localStorage` Unavailable or Cleared
- **Trigger:** Private browsing restrictions or cleared browser storage.
- **Behavior:** Fall back gracefully to an in-memory session state with a freshly generated anonymous `playerId` (e.g., `9327kp4xvr`), ensuring gameplay never crashes.

### 7.2 Student Misses Days in the 7-Day Journey
- **Trigger:** User returns on Day 4 or Day 6 after missing intermediate days.
- **Behavior:** Never show punitive "streak broken" penalties. Surface the current relevant challenge and recent progress calmly to encourage continuation.

### 7.3 Level Selection & Progression Edge Cases
- **First Visit Without Prior Selection:** Prompt the user to choose `Beginner`, `Intermediate`, or `Advanced` before starting; never auto-assign `Beginner`.
- **Consistent High Accuracy (≥ 80% over last 3 challenges):** Show an optional suggestion banner to try the next level (`Beginner → Intermediate` or `Intermediate → Advanced`). Never auto-switch the user's level.
- **Low Accuracy (< 50%):** Show a supportive suggestion to review explanations and keep practising the current level.

---

## 8. Prototype Verification Checklist

Before considering the prototype complete, verify each edge case manually:
- [ ] Double-tapping an MCQ option only registers one submission.
- [ ] Letting a question timer or 5-minute Rapid Fire timer hit `00:00` locks input and transitions cleanly.
- [ ] Activating `Double Points` in Head-to-Head Showdown disables it for all remaining questions in that match.
- [ ] Completing Rapid Fire with no prior score sets the baseline; beating it updates `rapidFireBestScore`.
- [ ] Scoring `0` displays encouraging copy and replay/hub navigation.
- [ ] Completing Concept Detective's daily puzzle marks it done and offers explanation review or practice puzzles.
- [ ] Simulating no opponent found, opponent disconnect, network drop, and question load failure renders reassuring fallback UIs.
- [ ] Exiting mid-game triggers confirmation; refreshing mid-game offers session recovery on the Games Hub.
