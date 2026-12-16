content = """# NPrep Product Assignment – Master Context for Prototype Generation

## 1. Your Role

Act as a senior product designer, UX architect and frontend prototyping engineer.

You are helping create a high-fidelity, clickable prototype for a Product Intern assignment at NPrep.

Use this document as the source of truth. Understand the product, user cohort, problem, proposed solution and constraints before designing. Do not invent unrelated features or redesign the entire NPrep application.

The goal is to create a realistic, end-to-end prototype that demonstrates the proposed engagement experience.

---

## 2. About NPrep

NPrep is an Indian nursing exam preparation platform for BSc Nursing and GNM students preparing for government recruitment examinations, including NORCET/AIIMS, RRB, ESIC, DSSSB and CHO.

Clearing an exam such as NORCET can be life-changing: it can help a student move from a private hospital salary of approximately ₹15,000–25,000 per month to a government Nursing Officer role earning approximately ₹55,000–75,000 per month plus pension.

### Current product context (2026)

- Approximately 40,000 paying users out of 3,00,000+ registered users.
- Approximately 4,000 new sign-ups every week, most of whom remain free users.
- Primarily Tier 2 and Tier 3 city users.
- Hindi/Hinglish-first and mobile-first audience.
- Some users have patchy 2G/4G connectivity.
- Main segments: graduated exam aspirants, often working long hospital shifts, and BSc/GNM college students in years 1–3.

### Existing NPrep features

- Question Bank.
- Test Series.
- Live and Recorded Lectures.
- Rapid Revision crash courses.
- NPrep GOLD.
- Free Daily Mini Test.
- Free weekly Live Test.
- Three-question Daily Quiz.
- Partially free PYQ and subject tests.
- A limited number of free videos per subject.
- Existing leaderboard and quest features.

IMPORTANT: These features already exist. Do not present them as new ideas or recreate them unnecessarily.

---

## 3. The Problem We Are Solving

The assignment is about re-engaging dormant free users, not increasing paid conversions.

The target cohort:
- Registered 7–30 days ago.
- Used NPrep at least once.
- Have not opened the app in the last 7 days.
- Are on the free tier.
- Their free pass is either exhausted or unused.

Many students already pay for another preparation platform or attend offline coaching. NPrep is their secondary app.

Others are still exploring, are unsure which exam to target, or have not developed a consistent preparation routine.

Although NPrep provides free learning resources, many students open the app only a few times in their first week and then stop returning.

### User challenges

- No compelling reason to open NPrep again tomorrow.
- Existing study routines may already be centred around another platform.
- Long hospital shifts and limited free time.
- Students joined independently and do not know other NPrep users.
- Generic reminders may not be enough to bring them back.
- Patchy internet and mobile-first usage make lightweight experiences important.

### Problem statement

How might NPrep re-engage dormant free users by giving them a meaningful, low-effort reason to return each day, so that NPrep becomes a recurring part of their study routine over the next seven days and beyond?

### Product objective

Increase repeat active usage among dormant free users.

Conversion and revenue are explicitly out of scope. Do not use paid-content unlocks as an engagement mechanic.

---

## 4. Proposed Solution: NPrep Games Hub

Introduce a dedicated Games Hub within NPrep called **Play & Learn**.

The Games Hub provides four distinct learning game modes. Each has a different mechanic and a different reason for students to return.

The intention is not to replace NPrep's existing preparation features. It is to give students a short, engaging learning activity that complements their main preparation routine.

### Game 1: Fastest Finger First

**Core mechanic: Speed + Accuracy + Competition**

Two students receive the same question simultaneously.

Flow:
1. Student enters the game.
2. The system finds an opponent.
3. Both players see a countdown.
4. Both receive the same question.
5. The first correct answer earns bonus points.
6. A slower correct answer earns fewer points.
7. Incorrect answers earn zero points.
8. Show the result, answer explanation and winner.

Reason to return: Beat an opponent through speed and accuracy.

### Game 2: Rapid Fire

**Core mechanic: Individual timed challenge + Personal improvement**

One student answers as many questions as possible within five minutes.

Flow:
1. Student starts the challenge.
2. Five-minute timer begins.
3. Questions appear one after another.
4. Correct answers increase the score.
5. Incorrect answers earn zero points.
6. Display attempted questions, correct answers and score.
7. Compare the result against the student's previous best.
8. Offer replay.

Reason to return: Beat their own previous score.

### Game 3: Head-to-Head Showdown

**Core mechanic: Competition + Strategy**

Two students compete across 10 questions. Both answer the same questions in the same order.

Flow:
1. Student enters the match.
2. Opponent is matched.
3. Both players receive 10 questions.
4. Correct answers earn points.
5. Incorrect answers earn zero points.
6. Each player gets one Double Points power-up per match.
7. The player decides when to activate it.
8. Scores update throughout the match.
9. Winner is declared after question 10.

Reason to return: Compete again and use strategy more effectively.

Do not add multiple power-ups or complex reward systems. Double Points is the only strategic power-up.

### Game 4: Concept Detective

**Core mechanic: Conceptual understanding + Puzzle solving**

This is the differentiating game mode. It should not feel like another regular MCQ quiz.

Include four puzzle types:

**A. Find the Clue**
- Present three or four clues.
- Student identifies the educational concept.
- Use selectable clues or progressive clue reveals.

**B. Match the Concept**
- Present concepts and their definitions.
- Student matches the correct pairs.
- Use drag-and-drop or tap-to-match interactions.

**C. Spot the Mistake**
- Present a statement containing an incorrect fact.
- Student identifies the incorrect part.
- Use highlighting or selection interactions.

**D. Complete the Sequence**
- Present an educational or logical sequence with a missing element.
- Student selects or places the missing element.
- Use ordering or sequence interactions.

Each puzzle should take approximately 1–2 minutes.

After each puzzle, show the correct answer and a short educational explanation.

Reason to return: Discover a new daily puzzle and strengthen conceptual understanding.

---

## 5. Games Hub Entry Screen

Create a central screen titled **Play & Learn**.

It should include:

- A friendly heading and short supporting message.
- Four visually distinct game cards.
- A short description of each game.
- Estimated time to complete.
- Clear Play Now CTA.
- Daily challenge section.
- Small personal performance section.
- Recent score or personal best where relevant.

Use these game descriptions:

1. Fastest Finger First – Beat the clock. Beat your opponent.
2. Rapid Fire – How many can you answer in five minutes?
3. Head-to-Head Showdown – Compete, strategise and win.
4. Concept Detective – Solve clues. Crack concepts.

Do not make this look like a question-bank listing.

---

## 6. Seven-Day Engagement Context

The overall assignment is to bring dormant users back over seven days and encourage them to continue using NPrep.

The game modes are the core proposed product intervention. They should be supported by a seven-day engagement journey.

Use the following as the proposed journey structure. Treat it as a product hypothesis, not a proven behavioural result.

- **Day 1:** Re-engagement entry point. Introduce Play & Learn and let the student try a short, easy-to-start challenge.
- **Day 2:** Encourage a different game mechanic so the experience does not become repetitive.
- **Day 3:** Show personal progress, such as a previous score or completed challenges, and invite another attempt.
- **Day 4:** Introduce Concept Detective and a fresh puzzle.
- **Day 5:** Encourage a competitive match through Fastest Finger First or Head-to-Head Showdown.
- **Day 6:** Surface a fresh challenge and relevant progress from earlier sessions.
- **Day 7:** Show a weekly performance recap and offer a new challenge to continue the routine.

Do not force students to play all four modes every day. Each game should be independently accessible.

Notifications should be contextual and limited. Do not send a generic notification every day just to fill the schedule. Use push notifications as the primary re-engagement channel where appropriate; WhatsApp or Telegram should only be used where consent and channel availability permit.

The prototype should focus primarily on the in-app experience. A simple notification preview or entry screen may be included if useful.

---

## 7. Anonymous Player Identity

Students joined NPrep independently and may not know one another.

Use automatically generated anonymous player IDs instead of names or surnames.

Examples:
- 2323mmdhdhd
- 8472qx9pkl
- 5621ztr8mn
- 9327kp4xvr

Use the same anonymous ID consistently for the same player throughout a prototype session.

Do not display personal names, surnames, email addresses, phone numbers or other personal details.

For opponents, use similar generated IDs.

---

## 8. Design and UX Direction

Design a modern, high-quality Indian edtech experience.

### Audience

- Nursing exam aspirants.
- Tier 2 and Tier 3 Indian cities.
- Hindi/Hinglish-first users.
- Mobile-first usage.
- Students with limited time and sometimes unreliable internet.

### Visual direction

- Clean and modern.
- Youthful but not childish.
- Professional and easy to understand.
- Clear typography and readable question cards.
- Consistent spacing and components.
- Rounded cards and subtle shadows.
- Distinct visual identity for each game.
- Clear progress, timers and feedback.
- Avoid excessive animations and visual clutter.

### Visual identity by game

- Fastest Finger First: speed, countdown and competition.
- Rapid Fire: timer, streak and personal record.
- Head-to-Head Showdown: versus layout, score comparison and Double Points.
- Concept Detective: clues, mystery, matching and discovery.

Maintain a consistent NPrep design system across all screens.

### Accessibility and performance

- Mobile-first layouts.
- Large tap targets.
- Readable text.
- Lightweight visual assets.
- Avoid unnecessary transitions.
- Design for slow or unstable connections.
- Do not rely on heavy animations for core interactions.

---

## 9. Prototype Requirements

Build a functional, clickable prototype rather than static mockups.

### Common navigation

Games Hub → Selected Game → Gameplay → Feedback/Explanation → Results → Replay or Return to Games Hub.

### Functional requirements

Implement:
- Navigation between all four games.
- Start game and instructions.
- Simulated matchmaking for multiplayer games.
- Countdown timers.
- Question rendering.
- Answer selection.
- Correct and incorrect answer feedback.
- Score calculation.
- Progress indicators.
- Double Points activation and scoring.
- Puzzle interactions.
- Result screens.
- Personal best comparison.
- Replay and exit navigation.
- Anonymous player identity.

Use realistic sample nursing and general nursing-exam questions. Ensure questions and explanations are factually consistent.

For matchmaking, simulate an opponent joining. No real multiplayer backend is required.

Persist basic prototype state during the session where possible, including the player's anonymous ID and previous Rapid Fire best score.

Do not create fake real-world multiplayer functionality or imply that real users are connected.

---

## 10. Screen Architecture and Required Screens

### Common screens
1. Games Hub.
2. Game introduction / instructions.
3. Ready-to-start state.
4. Results summary.
5. Replay / return navigation.

### Fastest Finger First
1. Matchmaking.
2. Match found.
3. Countdown.
4. Live question.
5. Answer submitted.
6. Waiting for opponent.
7. Answer reveal and explanation.
8. Final winner screen.

### Rapid Fire
1. Rules and scoring.
2. Ready screen.
3. Active gameplay.
4. Correct feedback.
5. Incorrect feedback.
6. Timer warning.
7. Time-up state.
8. Performance summary.
9. Personal best comparison.

### Head-to-Head Showdown
1. Opponent matchmaking.
2. Match found.
3. Player-versus-opponent screen.
4. Question gameplay.
5. Power-up available state.
6. Double Points activated state.
7. Opponent progress.
8. Scoreboard and match progress.
9. Final winner announcement.
10. Rematch.

### Concept Detective
1. Daily puzzle selection.
2. Puzzle instructions.
3. Find the Clue.
4. Match the Concept.
5. Spot the Mistake.
6. Complete the Sequence.
7. Correct/incorrect feedback.
8. Concept explanation.
9. Daily completion summary.
10. New puzzle / replay.

Do not omit important gameplay states just to reduce the number of screens.

---

## 11. Edge Cases to Consider

Design sensible UI states for:

- No opponent found.
- Opponent leaves or disconnects.
- Network drops during a match.
- Question fails to load.
- Timer reaches zero before an answer.
- Student submits an answer twice.
- Student exits a game midway.
- Student tries to use Double Points more than once.
- Student has already used the daily puzzle.
- No previous Rapid Fire score exists.
- Student scores zero.
- Student achieves a new personal best.
- Student loses a match.
- Student wins a match.
- Student returns after an interrupted session.

Use clear, reassuring language. Do not punish users for connectivity issues beyond what is necessary to maintain fair gameplay.

---

## 12. Success Metrics and Measurement Context

The assignment's primary goal is repeat active usage.

Use NPrep's existing active-day definition for comparability:

A student is active on a day if they do any one of the following:
- Watch 5+ minutes of video.
- Attempt 3+ questions across QBank, tests and Daily Quiz combined.
- Fully submit the Daily Quiz.
- Visit the Jobs section.

Track game-specific engagement separately:
- Games Hub viewed.
- Game selected.
- Game started.
- Game completed.
- Questions attempted.
- Explanations viewed.
- Replay started.
- Distinct game-active days.
- Return to the Games Hub.

Do not count a game start alone as meaningful engagement.

Primary measurement:
- Reactivation rate among eligible dormant free users.
- Number of distinct active days during the 7-day journey.
- Day 1, Day 3 and Day 7 active usage.
- Week 2 repeat activity.

Do not invent baseline values or claim results have been achieved. Numerical targets should be treated as proposed experiment targets and validated against cohort baselines.

---

## 13. Explicit Product Constraints

Do not:
- Focus on paid conversion or revenue.
- Unlock paid content to drive engagement.
- Rebuild the existing question bank or test series.
- Rebuild the platform-wide leaderboard.
- Require friends or pre-existing groups to play.
- Add complex coins, currencies or reward economies.
- Add unnecessary power-ups.
- Make every game a standard MCQ quiz.
- Make the games dependent on a real backend.
- Display personal information.
- Force users to play all four games in a single session.
- Add features that are unrelated to the seven-day re-engagement problem.

---

## 14. Expected Deliverable

Build a complete, polished, interactive prototype that demonstrates:

1. The Play & Learn Games Hub.
2. All four game modes.
3. Their distinct mechanics.
4. Complete gameplay journeys.
5. Correct and incorrect feedback.
6. Results and replay.
7. Anonymous player identities.
8. Responsive mobile layouts.
9. Important loading, empty, error and interrupted states.
10. A coherent experience that can be demonstrated to the NPrep product team.

Before implementation, organise the information architecture and screen flow. Then build the prototype.

The final experience should feel like a believable extension of NPrep, not a separate gaming application.

**Product principle:** Give students a real reason to return to NPrep tomorrow—not just another reminder to study.
"""
output_path = "/mnt/data/nprep_master_context.md"
pypandoc.convert_text(content, "plain", format="md", outputfile=output_path, extra_args=["--standalone"])
print(output_path)
