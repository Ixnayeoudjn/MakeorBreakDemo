  
**MAKE GUILD**

**Game Design Document**

*Version 1 — MVP Scope*

**Make or Break: The Intern Trials**

*A multiplayer, turn-based educational survival game for new interns.*

2026

# **Document Change Log**

*This document supersedes GDD v1.0. The following sections have been materially updated based on the V1 MVP scope definition.*

| 01 Project Overview | Title, version, player cap, and session notes updated for V1. |
| :---- | :---- |
| **02 Educational Objectives** | Primary Goal, Learning Outcomes, and Success Metrics |
| **03 Core Game Loop** | Revised turn structure, win condition, and scope. Micromanager boss mechanics added. |
| **04 Character Framework** | All 9 classes are retained in the registry. Only 3 are playable in V1 (Web Dev, PM, QA). Locked classes marked. |
| **05 Core Mechanics** | Bug-as-sub-boss mechanic defined. Card economy simplified to 20 cards / 6 per class \+ 2 bonus cards. |
| **06 Screen & Flow Map** | Platform Hub structure added. Academy Shop and Knowledge Center deferred. |
| **07 Puzzle Framework** | Only 3 puzzle types are active in V1. Remaining 6 noted as Version 2\. |
| **08 Technical Notes** | WebSocket scope tightened. Data model entities listed. |
| **09 V1 Build Order** | Canonical 9-step build sequence defined. |
| **10 V1 Success Criteria** | Ship criteria defined. |
| **11 V2 Deferrals** | Full list of deferred systems documented. |
| **12 Level Map & Room Design** | Room-by-room level design and loot reward system defined. Sub-Boss loot table added. |

# **01\. Project Overview**

**PROJECT IDENTITY**

| Working Title | Make or Break: The Intern Trials |
| :---- | :---- |
| **Studio / Team** | MAKE Guild |
| **Document Version** | 1.0 — V1 MVP GDD |
| **Genre** | Multiplayer Turn-Based Educational Survival |
| **Platform** | Web App (Browser-based, Desktop-first) |
| **Target Audience** | New interns and onboarding developers |
| **V1 Players** | 1–3 players per room |
| **V1 Playable Classes** | 3 (Web Dev, PM, QA) |
| **Est. Session Time** | 30–45 minutes per full V1 run |
| **Status** | V1 MVP — Active Development |

**V1 PURPOSE**

Version 1 is the playable MVP. The goal is to ship a complete, understandable, and testable multiplayer experience that proves three things:

* Players can create, invite, and join rooms.

* Players can select unique roles and play a simple cooperative loop.

* The game can progress from lobby to match to results without manual intervention.

V1 should feel complete even if some systems are intentionally limited. The full 9-class experience and advanced card economy are in Version 2\.

**ELEVATOR PITCH**

A multiplayer, turn-based educational and survival game that transforms the onboarding experience into a cross-functional team mission. A small team of interns must escape a corrupted workspace by completing role-based tasks, managing live bugs, and reaching deployment before the Micromanager boss destroys team morale entirely.

# **02\. Educational Objectives**

**PRIMARY GOAL**

Provide interns with firsthand experience of the day-to-day responsibilities, unique challenges, and professional tools associated with all nine intern disciplines — empowering them to discover their ideal career trajectory through gameplay, not a lecture.

**THREE LEARNING OUTCOMES**

### **Vocational Discovery**

A practical, low-stakes preview of various tech specializations. By the end of the session, players articulate whether their strengths align with engineering, design, strategy, or operations.

### **Cross-Functional Empathy**

Technical interns learn to appreciate design and management constraints. Non-technical interns gain insight into engineering and deployment complexities. Cooperation between all three V1 roles is required to win.

### **Operational Literacy**

Players map how roles intersect and depend on each other to drive a product from discovery to deployment — the complete SDLC experienced in a single session.

**V1 SUCCESS METRICS (POST-SESSION)**

* Players can name the primary responsibility of the other active roles.

* The player understands that non-active turns still require decisions (AP spending, bug attacks, card plays).

* Players can describe what 'scope creep' and 'deployment' mean in a real product context.

* Player reports increased curiosity about at least one role outside their real-world assignment.

# **03\. Core Game Loop**

**V1 MATCH STRUCTURE**

A V1 match is a single sprint run. The Micromanager boss is present from the very start of the match with a visible shared HP bar. Players must work through the puzzle backlog, clearing levels and defeating bug encounters, to whittle down the boss's HP. If the boss HP reaches 0 at any point, the team wins immediately. Otherwise the match ends at 100% gauge completion and moves to results.

**TURN STRUCTURE (PER TURN)**

| Step 1 — Ticket Draw | A role-specific ticket is pulled for the active player's class. The puzzle type is determined by their class. |
| :---- | :---- |
| **Step 2 — Bug Spawn** | One or more bug encounters spawn for this level. Bugs act as mini sub-bosses applying disruptions (blur, shake, button lockout) to the active player. |
| **Step 3 — Active Puzzle** | The active player solves their role-specific puzzle within the turn time limit, navigating any active bug disruptions. |
| **Step 4 — Reaction Phase** | Non-active players may spend AP to attack a bug, play a card, or offer an assist. If a teammate attacks a bug, it is cleared. If no one attacks and the active player finishes the puzzle, the bug clears automatically. |
| **Step 5 — Resolution** | Puzzle success advances the Sprint Gauge and deals damage to the Micromanager boss HP. Level clear \= boss damage chunk. |
| **Step 6 — Gauge Check** | If the gauge hits 50%, the special sub-boss event triggers before the next turn. This will target 1 player randomly |
| **Step 7 — Next Turn** | The active player rotates. AP replenishes per puzzle. |
| **Last Puzzle — Final Boss** | If the gauge hits 90%, the special boss event triggers before the next turn. This will target all players. |

**WIN & LOSE CONDITIONS**

### **Victory — Successful Deployment**

* Micromanager boss HP reaches 0\.

* The Sprint Gauge reaches 100% with the final boss cleared.

* At least one player has HP remaining when deployment triggers.

### **Defeat — System Crash**

* The entire team's HP reaches zero.

* The deadline timer expires with critical tickets still unresolved.

**THE MICROMANAGER BOSS (V1)**

The Micromanager is a persistent boss entity present from match start. Its HP bar is always visible to the full team. Boss HP decreases each time a level is cleared. The boss runs a separate encounter phase in V1 when the players’ Sprint Gauge reaches 90%.

**50% SUB-BOSS EVENT**

When the Sprint Gauge crosses 50%, a distinct, stronger bug encounter triggers before the next ticket. This is a heavier disruption than standard level bugs. Clearing it signifies the completion of the stage.

**Mid Sub-Boss Mechanics**

* A special bug entity that contains a special custom ticket.  
* Randomly chooses a player from the party.  
* Active players must solve the special custom ticket.  
* Non-active teammates may spend AP to:   
  * Offer an assist or provide help to the active player by casting cards, such as attacking a bug or slowing the timer down.

**90% FINAL-BOSS EVENT**

When the Sprint Gauge crosses 90%, a distinct, much stronger bug or ticket cast directly by the boss triggers. 

**Final Boss Mechanics** 

* The final boss is a mega-bug entity with layered defenses.  
* Active players must solve an advanced role-specific puzzle while facing stronger bug disruptions (blur \+ shake \+ temporary button lockout).  
* The boss applies periodic pressure: each turn during the event it deals small team HP damage unless at least one defense layer is removed.  
* Failing to defeat the final boss will deplete the Sprint Gauge proportional to the damage taken. Afterward, players are returned to the level where they meet the minimum requirements of the sprint gauge for the encounter.  
  * The team must rebuild progress and can trigger the final boss again upon reaching 90%.  
* Clearing the final boss grants a large deployment bonus and unlocks the Results screen.

**V1 SCOPE BOUNDARIES**

* 1–3 players per room.

* 3 playable classes: Web Dev, PM, QA.

* 1 fixed theme (no theme voting).

* 20 total cards: 6 per playable class, class-isolated; 2 revive cards, rare

* Unli puzzles per level until the player reaches the minimum threshold. 

* 3 Levels, 1 Sub-Boss event, 1 Final Boss event

* Timer per puzzle

* Deadline (Timer) for the whole sprint

* 1 sprint gauge run (0–100%).

* Micromanager boss with shared HP visible from match start.

* Results screen at 100% gauge or boss defeat.

* Solo mode (1 player) supported.

# **04\. Character Framework**

**THE MAKE GUILD**

All players belong to the MAKE Guild. The Guild is divided into three Cores. All 9 classes are browsable in the Character Registry. Only 3 classes are selectable for V1 gameplay. Locked classes display a Version 2 tag and are shown in a muted visual state.

| Core 01 The Builders | Core 02 The Strategists | Core 03 The Enforcers |
| :---: | :---: | :---: |

|  | Class | Element | V1 Status / Gameplay Focus |
| :---- | :---- | :---- | :---- |
|  | **Web Dev Intern  ✓** **The Builders** | *Lightning / Electricity* | Debug broken code syntax, connect backend APIs, query databases, build UI components. |

|  | Mobile Dev Intern  🔒 The Builders  \[V 2\] | *Sonic / Frequency* | *Visible in Character Registry only. Playable in Version 2\.* |
| :---- | :---- | :---- | :---- |

|  | Design Intern  🔒 The Builders  \[V 2\] | *Light / Photons* | *Visible in Character Registry only. Playable in Version 2\.* |
| :---- | :---- | :---- | :---- |

|  | PM Intern  ✓ The Strategists | *Earth / Obdurate Stone* | Shield against Scope Creep, manage turn timers, clear workflow blockers. |
| :---- | :---- | :---- | :---- |

|  | Product Owner Intern  🔒 The Strategists  \[V 2\] | *Gravity / Pressure* | *Visible in Character Registry only. Playable in Version 2\.* |
| :---- | :---- | :---- | :---- |

|  | Operations Intern  🔒 The Strategists  \[V 2\] | *Time / Chronos* | *Visible in Character Registry only. Playable in Version 2\.* |
| :---- | :---- | :---- | :---- |

|  | QA Intern  ✓ The Enforcers | *Ice / Frost* | Hunt boundary/edge-case bugs, write test assertions, bypass enemy shields. |
| :---- | :---- | :---- | :---- |

|  | DevOps Intern  🔒 The Enforcers  \[V 2\] | *Fire / Plasma* | *Visible in Character Registry only. Playable in Version 2\.* |
| :---- | :---- | :---- | :---- |

|  | Biz Dev Intern  🔒 The Enforcers  \[V 2\] | *Metal / Magnetism* | *Visible in Character Registry only. Playable in Version 2\.* |
| :---- | :---- | :---- | :---- |

*✓ \= Playable in V1   🔒 \= Character Registry only — selectable in Version 2*

# **05\. Core Mechanics**

**SPRINT / DEPLOYMENT GAUGE**

Shared 0–100% progress bar displayed prominently at the top of the match screen. Visible to all players at all times. Puzzle completions advance the gauge. A degraded turn (missed puzzle) regresses the gauge in V1 and may reduce team HP. Boss damage is dealt in chunks on level clear.

**PLAYER CONTRIBUTION SCALING**

**1 PLAYER**

| ZONE | RANGE | SPRINT GAUGE |  | HP COST |  |
| :---: | :---: | :---: | :---: | :---: | :---: |
|  |  | **GAIN/PUZZLE** | **MISS PENALTY** | **Active** | **Non-Active** |
| Level 1 | 0 \- 24 % | 10% per puzzle | None | 5% |  |
| Level 2 | 25 \- 49 % | 10% per puzzle | 5% | 5% |  |
| Sub-boss | 50 % | 10% per puzzle | 5% | 5% |  |
| Level 3 | 51 \- 89 % | 10% per puzzle | 5% | 5% |  |
| Final boss | 90 \- 100 % | 10% per puzzle | 10% | 10% |  |

**2 PLAYERS**

| ZONE | RANGE | SPRINT GAUGE |  | HP COST |  |
| :---: | :---: | :---: | :---: | :---: | :---: |
|  |  | **GAIN/PUZZLE** | **MISS PENALTY** | **Active** | **Non-Active** |
| Level 1 | 0 \- 24 % | 10% per puzzle | None | 5% | 3% |
| Level 2 | 25 \- 49 % | 10% per puzzle | 5% | 5% | 3% |
| Sub-boss | 50 % | 10% per puzzle | 5% | 5% | 3% |
| Level 3 | 51 \- 89 % | 10% per puzzle | 5% | 5% | 3% |
| Final boss | 90 \- 100 % | 10% per puzzle | 10% | 10% | 10% |

**3 PLAYERS**

| ZONE | RANGE | SPRINT GAUGE |  | HP COST |  |
| :---: | :---: | :---: | :---: | :---: | :---: |
|  |  | **GAIN/PUZZLE** | **MISS PENALTY** | **Active** | **Non-Active** |
| Level 1 | 0 \- 24 % | 10% per puzzle | None | 5% | 3% |
| Level 2 | 25 \- 49 % | 10% per puzzle | 5% | 5% | 3% |
| Sub-boss | 50 % | 10% per puzzle | 5% | 5% | 3% |
| Level 3 | 51 \- 89 % | 10% per puzzle | 5% | 5% | 3% |
| Final boss | 90 \- 100 % | 10% per puzzle | 10% | 10% | 10% |

**ACTION POINTS (AP) — V1 COSTS**

Max is 3 AP per puzzle, server-driven resource. It replenishes at the start of each puzzle. The server validates all AP spends and broadcasts updates to the room.

| Action | AP Cost | Who |
| :---- | :---: | :---- |
| Solve Puzzle | **1** | Active player only |
| Use a Card | **1 \- 3** | Non-active player (Depends on the cost of the card) |
| Use Clue | **1** | Active player only (Non-active if they have a clue card) |
| Offer Assist | **2** | Non-active player (Offer to solve the current puzzle) |
| Revive a teammate | **3** | Any player (Rare Bonus Cards) |

**BUG SYSTEM — BUGS AS MINI SUB-BOSSES**

On every level, one or more bug encounters spawn. Each bug behaves like a mini sub-boss that applies a disruption to the active player's puzzle view. Disruption types in V1:

* Blur Overlay — puzzle container blurs, making it harder to read.

* Screen Shake / Scramble Overlay — layout jolts rhythmically.

* Button Lockout — the submit/confirm button is disabled for N seconds.

Teammate response options during Reaction Phase:

* Use a card — attacks the bug, casts a shield or any skill based on their elements.

* Do nothing — if the active player completes the puzzle despite the disruption, the bug auto-clears as part of level completion.

Bugs are implemented with CSS class toggles and React state flags. No heavy simulation in V1.

**CARD ECONOMY — V1**

| Total cards in V1 | 20 |
| :---- | :---- |
| **Cards per class** | 6 |
| **Classes with decks** | Web Dev, PM, QA only |
| **Hand size** | 2 cards per level |
| **Cross-class use** | Not permitted in V1 |
| **Deck management** | Stackable, if player decides to save for the difficult levels |
| **Card cost** | 1-3 AP, Depends on each skill card  |

**PEER ASSIST & REACTION PANEL**

Non-active players are never idle. On every active turn they see three options in the Reaction Panel:

* Play Card — spend AP to activate a class card.

* Offer Assist — send a help overlay to the active player (Accept / Decline).

This keeps all players engaged on every turn, regardless of who is active.

**CLASS ENFORCEMENT**

* Each player must choose exactly one class.

* No duplicate classes allowed in the same room.

* Duplicate selection shows a visible error message immediately.

* The room cannot start until all players have unique classes locked in.

# **06\. Screen & Flow Map**

**PRE-GAME SCREENS**

| Landing / Entry Page | Game title, short premise, primary CTA to enter lobby, secondary CTA for rules / how to play. Desktop layout. |
| :---- | :---- |
| **Platform Hub** | Outer shell of the app. Sections: Game Lobby, Character Registry, Rules / How to Play, Results access. Academy Shop and Knowledge Center locked / deferred. |
| **Game Lobby** | Create room, join by room code, live player roster, selected class per player, ready/not-ready state, duplicate-role error, 1–3 player limit enforcement. |
| **Character Registry** | All 9 classes displayed. Grouped by faction. 3 classes marked selectable. 6 classes marked Version 2 / locked in muted visual state. |
| **Match Setup Screen** | Roster confirmation, unique role enforcement, fixed theme display, ready checks, Start Match button (enabled only when room is valid). |

**IN-GAME SCREENS**

| Main Match Screen | Shared Sprint Gauge, Final boss health bar, active player panel, non active player panel, live puzzle/task area, card hand, bug/status overlays, deadline tracker, action points (AP) tracker, event notifications, team chat. |
| :---- | :---- |
| **Puzzle View** | Full-focus puzzle container, ticket context banner, submit button (lockout bug targets this), clue button (1 AP), peer assist dialog, difficulty indicator, bug state visuals. |
| **Sub-Boss Event (50%)** | Distinct visual alert, separate encounter state, loot drop UI after clear, easy return to normal turn flow. |

**POST-GAME SCREENS**

| Results Screen | Deployment outcome banner, team performance summary, per-player contributions (tickets solved, bugs cleared, cards played, HP remaining), 'Play Again' / 'Back to Lobby' CTAs, shareable result card. |
| :---- | :---- |
| **Role Debrief** | Per-player: 'As a \[Class\], you learned: …' — 2–3 key SDLC takeaways. |

**DEFERRED PAGES (PHASE 2\)**

| Academy Shop | Locked in V1. Version 2 progression economy. |
| :---- | :---- |
| **Knowledge Resource Center** | Deferred or static external link only in V1. |

# **07\. Role-Specific Puzzle Framework**

Each playable class has a distinct puzzle type mirroring their real-world daily responsibilities. Puzzles escalate across 3 difficulty loops per stage. Locked classes show a puzzle preview card in the Character Registry but are not active in V1 gameplay.

| V1 Active Puzzles (3 Classes) |
| :---- |

| Web Dev Intern | Debug a broken code block — syntax error, missing API endpoint, or failed database query. Drag the correct fix into the broken line. Real tools referenced: Next.js, SQL, Git. |
| :---- | :---- |
| **PM Intern** | A scope creep event fires — 3 feature requests appear. Identify which are out-of-scope and block them before the timer expires. A correct block restores Team Energy. |
| **QA Intern** | A form with 5 fields is presented. Find edge-case inputs that crash the system (empty field, special character, overlong string). Each valid edge case found \= bonus damage to the active bug. |

**DIFFICULTY LEVEL STRUCTURE**

| Level 1 | Tutorial difficulty. The puzzle has 1–2 obvious errors. Timer is generous. Hints available for free. |
| :---- | :---- |
| **Level 2** | Standard difficulty. 2–3 errors, moderate timer, hint costs 1 AP. |
| **Level 3** | Advanced difficulty. Errors are subtle, timer is tight, bug disruptions are more likely to be active simultaneously. |

| Version 2 Puzzle Previews (Locked in V1) |
| :---- |

| Mobile Dev Intern | Resize/align a UI component to a mobile viewport. Fix a broken touch interaction via multiple-choice CSS fix. |
| :---- | :---- |
| **Design Intern** | Identify and correct layout inconsistencies in a Figma-style mockup. Drag misaligned components to correct positions. |
| **Product Owner Intern** | Rank 5 user stories by business priority using drag-and-drop backlog interface. |
| **Operations Intern** | Rearrange 7 workflow steps into the correct automation sequence. |
| **DevOps Intern** | Identify the failing node in a deployment pipeline and apply the correct fix. |
| **Biz Dev Intern** | Synthesize contradictory market research cards into the strongest product insight. |

# **6/14/202608. Technical Foundation**

The WebSocket system is the highest-risk part of the project. V1 keeps the realtime surface deliberately small.

**SUGGESTED STACK**

| Frontend | Next.js \+ Tailwind CSS — mirrors the real tools referenced in Web Dev puzzle content. |
| :---- | :---- |
| **Realtime** | WebSocket via Socket.io or Supabase Realtime — required for turn state, room roster, reaction panel, AP updates, and bug events. |
| **Backend** | Node.js API routes (Next.js edge functions). |
| **Database** | PostgreSQL via Supabase — sessions, player state, match history, scores. |
| **Auth** | Anonymous session token on room join — no account required to play. |
| **Hosting** | Vercel (frontend) \+ Supabase (backend/db). |

**SERVER-OWNED STATE (WEBSOCKET)**

* Room state and player list.

* Selected roles and duplicate validation.

* Turn order and active player.

* Sprint Gauge progress.

* Match start and end events.

* Bug state (active bugs, bug IDs, disruption type).

* Bug action events (attack, clear, target ID).

* Micromanager boss state (HP, phase flags).

* AP state per player and all AP spend validation.

**CLIENT-OWNED (LOCAL ONLY)**

* UI rendering and layout.

* CSS animations and visual effects.

* Local visual feedback (hover states, loading indicators).

**DO NOT SYNC OVER WEBSOCKET (V1)**

* Heavy animation logic.

* Large asset state.

* Non-essential cosmetic state.

* Complex physics or particle effects.

**V1 DATA MODEL ENTITIES**

| Player | id, displayName, roomId, classId, hp, ap, isReady, isActive |
| :---- | :---- |
| **Room** | id, code, hostId, status, playerIds, themeId |
| **Match** | id, roomId, gaugeProgress, bossHp, turnIndex, status |
| **Role / Class** | id, name, faction, element, isPlayableV1 |
| **Card** | id, classId, name, apCost, effectType, effectValue |
| **Turn** | id, matchId, activePlayerId, state, ticketId, startedAt |
| **BugState** | id, matchId, turnId, type, isActive, targetPlayerId |
| **BugAction** | id, bugId, actorPlayerId, actionType, apSpent, resolvedAt |
| **ProgressState** | id, matchId, gaugeValue, bossHpSnapshot, updatedAt |
| **APState** | id, matchId, playerId, currentAp, updatedAt |
| **ResultsState** | id, matchId, outcome, mvpPlayerId, perPlayerStats |

# **09\. V1 Build Order**

Build in this sequence. Each step must be functional before the next begins. Do not parallelise steps 1–4 — they form a hard dependency chain.

| \# | Module | Scope |
| :---: | :---- | :---- |
| **1** | **Lobby & Room Flow** | Create room, join by code, live player roster, room code display. |
| **2** | **Role Selection & Validation** | Class select UI, duplicate enforcement, lock-in confirmation, ready state. |
| **3** | **Match Shell & UI Panels** | Sprint Gauge, active player panel, team roster panel, turn tracker, event log. |
| **4** | **Turn System & Progress** | Server-driven turn state machine, gauge advancement, Micromanager HP bar. |
| **5** | **Cards & Bug Overlays** | 18-card split deck, Reaction Panel, CSS bug disruption states (blur, shake, lockout). |
| **6** | **Sub-Boss Event (50%)** | 50% gauge trigger, stronger encounter state, loot drop UI, return to normal flow. |
| **7** | **Final-Boss Event (90%)** | 90% gauge trigger,much stronger encounter state, stage cleared upon completion. |
| **7** | **Results Screen** | Outcome banner, per-player stats, MVP badge, Play Again / Back to Lobby CTAs. |
| **8** | **Registry & Locked Content** | All 9 class cards, faction grouping, Phase 2 lock state, muted visual treatment. |
| **9** | **Polish & Bug Fixing** | Error states, disconnect handling, mobile safety pass, performance check. |

# **10\. V1 Success Criteria**

V1 ships when all of the following are true without manual intervention:

* A player can create a room and share the code.

* A second player can join that room by code.

* Players can each select a unique class (duplicate is blocked with an error).

* A match can start when the room is valid.

* The active player can view and complete a role-specific puzzle.

* Completing a puzzle advances the Sprint Gauge and damages the Micromanager HP.

* A bug encounter spawns, disrupts the active player, and can be attacked by a teammate.

* The 50% sub-boss event triggers and resolves correctly.

* The match reaches the Results screen via either boss defeat or 100% gauge.

* The WebSocket layer remains stable through a full match without manual reconnection.

* Solo mode (1 player) completes a full run.

# **11\. Version 2 Deferrals**

The following systems are explicitly out of scope for V1. They must not be designed or built until V1 ships and is validated.

| 6 locked playable classes | Mobile Dev, Design, Product Owner, Operations, DevOps, Biz Dev. |
| :---- | :---- |
| **Academy Shop** | Meta-progression economy, card upgrades, cosmetics. |
| **Knowledge Resource Center** | Live product area linked to real docs. Static link only in V1. |
| **Larger room sizes** | V1 cap is 3 players. Version 2 scales to full 9-player rooms. |
| **Advanced card economy** | Cross-class cards, deck restacking, collectible system. |
| **Advanced AI / support systems** | AI-driven hint system, adaptive difficulty. |
| **Expanded meta progression** | XP carry-over, unlockable cosmetics, leaderboards. |
| **Multi-room matchmaking** | Public matchmaking, queue system, ranked play. |
| **Balance tuning** | Fine-grained AP costs, boss HP curves, puzzle timer calibration. |

*End of GDD v1.0  ·  Make or Break: The Intern Trials  ·  MAKE Guild*