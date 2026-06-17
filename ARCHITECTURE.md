# Make or Break: Project Architecture

This document outlines the directory structure, configuration files, and components of the **Make or Break: The Intern Trials** project. It serves as an onboarding guide for new developers.

---

## 1. Root Configuration Files

- **next.config.mjs** (`/next.config.mjs`)
  Configures the Next.js runtime, build parameters, and compilation options.
- **tailwind.config.ts** (`/tailwind.config.ts`)
  Customizes the Tailwind CSS design system with custom colors (`cyan`, `amber`, `coral`, `workspace`, `terminal`) and fonts.
- **tsconfig.json** (`/tsconfig.json`)
  Specifies the compiler options and path mappings required to compile the TypeScript codebase.
- **package.json** (`/package.json`)
  Lists project dependencies, devDependencies, and helper scripts for dev, build, and linting.
- **pnpm-lock.yaml** (`/pnpm-lock.yaml`)
  Ensures consistent package resolution across installs by locking dependency versions.
- **.env.local.example** (`/.env.local.example`)
  A template listing all environment variables required to run the application locally.
- **.env** (`/.env`)
  Local environment configuration file containing API keys and project settings.
- **.gitignore** (`/.gitignore`)
  Specifies files and directories (like `node_modules` or local build assets) that should be excluded from Git version control.
- **.eslintrc.json** (`/.eslintrc.json`)
  Enforces consistent code quality and formatting rules across all JavaScript and TypeScript source files.
- **playwright.config.ts** (`/playwright.config.ts`)
  Configures the Playwright testing runner, browser engines, base URLs, and dev server integration.
- **README.md** (`/README.md`)
  Contains standard instructions for setting up the local environment, database schema, and running commands.
- **ARCHITECTURE.md** (`/ARCHITECTURE.md`)
  This architectural documentation outlining the project's folder layout and component details.

---

## 2. `app/` Directory (Pages & Layouts)

- **app/layout.tsx** (`/app/layout.tsx`)
  Defines the root layout wrapper, sets up global styling, and imports the `Outfit` Google Font.
- **app/globals.css** (`/app/globals.css`)
  Contains global Tailwind CSS imports, base styling variables, and utility overrides.
- **app/page.tsx** (`/app/page.tsx`)
  The main landing page of the application, featuring game intros and CTAs to play or browse roles.
- **app/(auth)/join/page.tsx** (`/app/join/page.tsx`)
  The page where players enter their display name and generate an anonymous guest session.
- **app/lobby/page.tsx** (`/app/lobby/page.tsx`)
  The multiplayer lobby where players can create a new room or join an existing session.
- **app/select/page.tsx** (`/app/select/page.tsx`)
  The character selection screen where players choose and lock in their class role.
- **app/game/page.tsx** (`/app/game/page.tsx`)
  The primary dashboard layout displaying the sprint timeline, teammates, and boss status.
- **app/game/puzzle/page.tsx** (`/app/game/puzzle/page.tsx`)
  The active ticket workspace where players solve role-specific tasks under a timer.
- **app/game/boss/page.tsx** (`/app/game/boss/page.tsx`)
  The boss encounter screen displaying the Micromanager's HP and defense layers.
- **app/results/page.tsx** (`/app/results/page.tsx`)
  The game end screen summarizing performance stats, victory/defeat banner, and debrief access.
- **app/registry/page.tsx** (`/app/registry/page.tsx`)
  The character encyclopedia detailing all playable and locked class roles.
- **app/resources/page.tsx** (`/app/resources/page.tsx`)
  A static knowledge center explaining agile terms, scope creep, and SDLC phases.

---

## 3. `components/ui/` (Reusable Primitives)

- **components/ui/Button.tsx** (`/components/ui/Button.tsx`)
  A generic, theme-aware button primitive with primary, secondary, danger, and terminal variants.
- **components/ui/Card.tsx** (`/components/ui/Card.tsx`)
  A container styled with the dark terminal theme used to display segmented content.
- **components/ui/Modal.tsx** (`/components/ui/Modal.tsx`)
  An overlay modal popup primitive with custom transitions and click outs.
- **components/ui/ProgressBar.tsx** (`/components/ui/ProgressBar.tsx`)
  A customizable bar to represent task progress, boss HP, or sprint timelines.
- **components/ui/Timer.tsx** (`/components/ui/Timer.tsx`)
  A countdown clock component with alerts, triggers, and built-in intervals.
- **components/ui/Avatar.tsx** (`/components/ui/Avatar.tsx`)
  A circular visual badge mapping a player's initials to their selected color.

---

## 4. `components/game/` (Game-Specific UI)

- **components/game/SprintGauge.tsx** (`/components/game/SprintGauge.tsx`)
  A shared progress gauge tracking the team's path toward deployment.
- **components/game/PlayerStrip.tsx** (`/components/game/PlayerStrip.tsx`)
  A team tracker displaying the HP, active turn status, and AP of specific players.
- **components/game/LiveStream.tsx** (`/components/game/LiveStream.tsx`)
  A broadcast box letting non-active players spec or watch the active solver's screen.
- **components/game/ReactionPanel.tsx** (`/components/game/ReactionPanel.tsx`)
  Provides action buttons for idle teammates to assist or cast cards on other players' turns.
- **components/game/CardHand.tsx** (`/components/game/CardHand.tsx`)
  Displays a player's available deck of skill cards and their respective AP costs.
- **components/game/BugOverlay.tsx** (`/components/game/BugOverlay.tsx`)
  Applies visual screen disruptions (blur, shake, input lockouts) when bugs affect the solver.
- **components/game/EventLog.tsx** (`/components/game/EventLog.tsx`)
  A scrolling terminal log displaying real-time actions and logs of the game session.
- **components/game/AssistDialog.tsx** (`/components/game/AssistDialog.tsx`)
  A confirmation dialog overlay prompting teammates to accept or decline peer assists.
- **components/game/BossBar.tsx** (`/components/game/BossBar.tsx`)
  Tracks the Micromanager's overall health and ongoing combo chain statistics.
- **components/game/LootDrop.tsx** (`/components/game/LootDrop.tsx`)
  Displays cache loot containers after defeating a sub-boss.

---

## 5. `components/puzzles/` (Class-Specific Puzzles)

- **components/puzzles/WebDevPuzzle.tsx** (`/components/puzzles/WebDevPuzzle.tsx`)
  A code syntax bug-fixing puzzle designed for the Web Dev class.
- **components/puzzles/PMPuzzle.tsx** (`/components/puzzles/PMPuzzle.tsx`)
  A feature selection and scope creep rejection challenge designed for the PM class.
- **components/puzzles/QAPuzzle.tsx** (`/components/puzzles/QAPuzzle.tsx`)
  An input boundary testing challenge designed for the QA class.
- **components/puzzles/MobileDevPuzzle.tsx** (`/components/puzzles/MobileDevPuzzle.tsx`)
  A locked preview component showcasing future mobile alignment puzzles.
- **components/puzzles/DesignPuzzle.tsx** (`/components/puzzles/DesignPuzzle.tsx`)
  A locked preview component showcasing future layout inconsistency puzzles.
- **components/puzzles/ProductOwnerPuzzle.tsx** (`/components/puzzles/ProductOwnerPuzzle.tsx`)
  A locked preview component showcasing future PO backlog prioritization puzzles.
- **components/puzzles/OperationsPuzzle.tsx** (`/components/puzzles/OperationsPuzzle.tsx`)
  A locked preview component showcasing future operations workflow puzzles.
- **components/puzzles/DevOpsPuzzle.tsx** (`/components/puzzles/DevOpsPuzzle.tsx`)
  A locked preview component showcasing future DevOps deployment pipeline puzzles.
- **components/puzzles/BizDevPuzzle.tsx** (`/components/puzzles/BizDevPuzzle.tsx`)
  A locked preview component showcasing future Biz Dev market research puzzles.

---

## 6. `components/character/` (Sprites & Cards)

- **components/character/Sprite.tsx** (`/components/character/Sprite.tsx`)
  An animated pixel art renderer that plays class spritesheets matching character states.
- **components/character/AnimatedSprite.tsx** (`/components/character/AnimatedSprite.tsx`)
  An animated frame-cycling renderer that loops through character PNG frames (WebDev, PM, QA) on hover.
- **components/character/ClassCard.tsx** (`/components/character/ClassCard.tsx`)
  A modular card component displaying core elements, description, and status of character roles.

---

## 7. `lib/` (Utilities & Core Logic)

- **lib/supabase/client.ts** (`/lib/supabase/client.ts`)
  Configures the browser client for Supabase, appending anonymous custom headers to requests.
- **lib/supabase/server.ts** (`/lib/supabase/server.ts`)
  Configures the backend service client for Supabase database access.
- **lib/supabase/realtime.ts** (`/lib/supabase/realtime.ts`)
  Exposes helpers to subscribe to and handle Supabase Broadcast Realtime room events.
- **lib/game/constants.ts** (`/lib/game/constants.ts`)
  Defines game design values (AP costs, damage formulas, base HP values, and timers).
- **lib/game/types.ts** (`/lib/game/types.ts`)
  Contains TypeScript models matching the PostgreSQL database schema entities.
- **lib/game/engine.ts** (`/lib/game/engine.ts`)
  The core state machine logic processing turn changes, damage, and progress logs.
- **lib/utils.ts** (`/lib/utils.ts`)
  Provides style-merging helpers (`cn`) that clean up conditional Tailwind CSS classes.

---

## 8. `hooks/` (Custom Hooks)

- **hooks/useGameState.ts** (`/hooks/useGameState.ts`)
  Subscribes to live room game updates and returns current server-managed game state.
- **hooks/useTimer.ts** (`/hooks/useTimer.ts`)
  Maintains and exports countdown states, intervals, starts, stops, and timeout hooks.
- **hooks/usePlayerAP.ts** (`/hooks/usePlayerAP.ts`)
  Tracks player action point limits and exposes decrement/replenish triggers.
- **hooks/useRoom.ts** (`/hooks/useRoom.ts`)
  Retrieves and synchronizes the active player list inside the lobby or active session.

---

## 9. `store/` (Global Store)

- **store/gameStore.ts** (`/store/gameStore.ts`)
  A Zustand store mapping the state of the active match, players, and turns.

---

## 10. `public/` (Static Assets)

- **public/sprites/** (`/public/sprites/`)
  Directory holding pixel art spritesheet animations for each character role.
- **public/sounds/** (`/public/sounds/`)
  Directory for game feedback sound effects and background loops.

---

## 11. `supabase/` (Database & Migrations)

- **supabase/migrations/001_initial_schema.sql** (`/supabase/migrations/001_initial_schema.sql`)
  PostgreSQL schema definition initializing `rooms`, `players`, `game_state`, `cache_drops`, and `event_log` tables.
