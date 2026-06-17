# Make or Break: The Intern Trials — Frontend Documentation

**Version**: 1.0.0
**Last Updated**: 2026-06-16
**Status**: In Development
**Client**: Internal / Onboarding Product Team
**Developers**: Marzella Capin, Ryan Millano

---

> For the realtime architecture, Pusher.io configuration, and game engine logic, see `BACKEND_DOCUMENTATION.md`.

## Table of Contents

1. [Overview](#1-overview)
2. [Quick Start](#2-quick-start)
3. [Project Structure](#3-project-structure)
4. [Application Shell & Navigation](#4-application-shell--navigation)
5. [Modules & Pages](#5-modules--pages)
6. [Authentication & Session Management](#6-authentication--session-management)
7. [Type System](#7-type-system)
8. [Constants & Configuration](#8-constants--configuration)
9. [Testing Guide](#9-testing-guide)

---

## 1. Overview

**Make or Break: The Intern Trials** is a turn-based multiplayer educational survival game designed for onboarding new developers. Players cooperate in teams to progress their Sprint velocity bar, solve role-specific software engineering puzzles, and survive/defeat the "Micromanager" boss.

### Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 16 (App Router) |
| Language | TypeScript |
| Styling | Tailwind CSS v4 |
| State Management | Zustand |
| Realtime Sync | Pusher.io |
| Animations | Motion (formerly Framer Motion) |
| Icons | Lucide React |

### Key Capabilities

- **Cooperative Multiplayer**: Real-time room joining and lobby mechanics using Pusher.io.
- **Turn-based Battles**: Solve ticket-based development puzzles to deal damage to the boss and advance sprint progress.
- **Dynamic Roles**: Playable developer archetypes (Web Dev, PM, QA) with unique abilities and puzzle styles.
- **Live Stream Broadcasting**: Idle team members can spec the active solver's workspace and cast support cards.
- **Visual Feedback**: Real-time bug overlays (shake, blur) representing codebase issues.

---

## 2. Quick Start

### Prerequisites
```
Node.js >= 18.x
pnpm >= 8.x (preferred) or npm
```

### Installation
```bash
pnpm install
```

### Development
```bash
pnpm dev
# App runs at http://localhost:3000
```

### Production Build
```bash
pnpm build
pnpm start
```

### Automated UI Testing (Playwright)
```bash
# Run all tests
pnpm exec playwright test
```

### Login Credentials (Demo / Dev Seed)
```
Anonymous Session registration: Enter any display name to generate a guest session token.
```

### Environment Variables

Create `.env.local` or `.env`:
```env
# Database (AWS RDS)
DATABASE_URL=postgresql://user:password@host:5432/dbname

# Pusher.io
NEXT_PUBLIC_PUSHER_APP_KEY=your-pusher-app-key
PUSHER_APP_ID=your-pusher-app-id
PUSHER_SECRET=your-pusher-secret
NEXT_PUBLIC_PUSHER_CLUSTER=your-pusher-cluster
```

| Variable | Description | Default |
|---|---|---|
| `DATABASE_URL` | AWS RDS PostgreSQL connection string | `placeholder` |
| `NEXT_PUBLIC_PUSHER_APP_KEY` | Pusher.io public app key | `placeholder` |
| `PUSHER_APP_ID` | Pusher.io server app ID | `placeholder` |
| `PUSHER_SECRET` | Pusher.io server secret | `placeholder` |
| `NEXT_PUBLIC_PUSHER_CLUSTER` | Pusher.io cluster region | `placeholder` |

---

## 3. Project Structure

```
app/
├── layout.tsx                          # Root layout: sets up outfit font and global style provider
├── page.tsx                            # Landing page: intro, game rules, and lobby redirect
├── (auth)/
│   └── join/page.tsx                   # Guest registration page: name and session generator
├── lobby/
│   ├── LobbyContext.tsx                # Shared lobby context for display name, logs, scanlines
│   ├── layout.tsx                      # Shared lobby layout: header, sidebar, terminal log panel
│   ├── page.tsx                        # Game Lobby: session setup and matchmaking initialization
│   ├── registry/page.tsx               # Character Registry tab: disciplines catalog
│   ├── cards/page.tsx                  # Card Registry tab: action decks
│   └── rules/page.tsx                  # Field Manual tab: game rules and guide
├── select/page.tsx                     # Character selection: choose Class role
├── game/
│   ├── page.tsx                        # Game Dashboard: Sprint Progress and Team Roster
│   ├── puzzle/page.tsx                 # Workspace ticket editor: active role-specific puzzles
│   └── boss/page.tsx                   # Micromanager boss details and combo visualizer
├── results/page.tsx                    # Game debrief: stats, victory/defeat splash screen
├── registry/page.tsx                   # Role Encyclopedia: character class catalog
└── resources/page.tsx                  # Static Wiki: Agile/SDLC terms database

components/
├── character/
│   ├── Sprite.tsx                      # Animated class pixel art spritesheet renderer
│   ├── AnimatedSprite.tsx              # Animated frame-cycling renderer looping through PNG frames on hover
│   └── ClassCard.tsx                   # Grid cards describing character stats
├── game/
│   ├── SprintGauge.tsx                 # Velocity track meter for deployment
│   ├── PlayerStrip.tsx                 # Teammate status HUD (HP, AP, Turn)
│   ├── LiveStream.tsx                  # Screenshare view of active puzzle solver
│   ├── ReactionPanel.tsx               # Action buttons for casting support cards
│   ├── CardHand.tsx                    # Hand deck UI showing available abilities
│   ├── BugOverlay.tsx                  # Screen shake/blur filter on critical bug event
│   ├── EventLog.tsx                    # Action terminal message log
│   ├── AssistDialog.tsx                # Confirmation modal for teammate peer assist
│   ├── BossBar.tsx                     # Micromanager health bar and combo stats
│   └── LootDrop.tsx                    # Loot reward claim layout
└── ui/                                 # Reusable primitives
    ├── Button.tsx                      # Custom styled buttons (variants: primary, terminal, etc.)
    ├── Card.tsx                        # Retro-bordered dark panels
    ├── Modal.tsx                       # Alert overlays
    ├── ProgressBar.tsx                 # Health and sprint meters
    ├── Timer.tsx                       # Countdown ticket clock
    └── Avatar.tsx                      # Colorized team initials icon

store/
└── gameStore.ts                        # Zustand store for matching active room and roster status

hooks/
├── useGameState.ts                     # Pusher.io WebSocket subscriber
├── usePlayerAP.ts                      # AP replenishment tracker
├── useRoom.ts                          # Lobby team list watcher
└── useTimer.ts                         # Match countdown hook

lib/
├── db/
│   └── client.ts                       # PostgreSQL client (AWS RDS in production)
├── pusher/
│   ├── client.ts                       # Browser client for Pusher.io
│   ├── server.ts                       # Server client for Pusher.io
│   └── realtime.ts                     # Pusher.io channel and event helpers
├── game/
│   ├── constants.ts                    # AP formulas, damage settings
│   ├── characters.ts                   # Character class definitions and stats
│   ├── types.ts                        # Type definitions
│   └── engine.ts                       # Turn resolution state machine
└── utils.ts                            # Tailwind styles union merge
```

### Component Architecture Pattern

The application follows a strict **Server Page + Client Container** pattern:

1. **Route Pages (`app/` directory)** — Thin Server Pages. Use `page.tsx` for server-side rendering. Do not use `"use client;"` here.
2. **Feature Components (`components/` directory)** — Core Client Components using `"use client;"`. Only use `"use client;"` on files inside the `components` folder. Owns local client-side interaction and custom hooks.

---

## 4. Application Shell & Navigation

The primary gameplay loop and lobby views share a retro dark workspace terminal aesthetic:

- **Workspace Area**: Core interface uses full-screen layouts with `#0c0c0e` backgrounds.
- **Terminal Panels**: Content compartments render as cards with `#16161a` backgrounds and thin retro borders.
- **Color Coding**:
  - `Cyan-primary` highlights active builders (Web Dev).
  - `Amber-primary` highlights strategic items (PM).
  - `Coral-primary` represents bugs, danger, and boss events.

---

## 5. Modules & Pages

### 5.1 Landing & Lobby Dashboard (`/` & `/lobby/*`)
- **Purpose**: Directs new players into the application, configures guest display names, and orchestrates room matching.
- **Features**: 
  - **Splash Landing Page**: Visual landing screen built with a cyberpunk retro-futuristic terminal theme. Includes an animated grid, moving scanlines, a CRT screen vignette, a glitching title animation (`useGlitchText`), an intercepted boss transmission banner, and high-readability tagline and specification badges.
  - **Lobby Architecture**: Built using a shared Next.js Layout ([layout.tsx](file:///Users/marzellasaur/MakeOrBreak-v1/app/lobby/layout.tsx)) and a shared State Provider ([LobbyContext.tsx](file:///Users/marzellasaur/MakeOrBreak-v1/app/lobby/LobbyContext.tsx)) to orchestrate sub-page transitions under `/lobby`.
  - **Lobby Coordinator (`/lobby`)**: Main lobby setup interface featuring player profile identification and matchmaking controls. Displays connection status parameters ("Match Readiness") and automated operator tips ("Next Action Required") with a Journey Stepper timeline.
  - **Live Terminal Activity Feed**: Consolidates and logs user session interactions in real-time (navigation changes, chapter views, setting toggles, and identity profile changes) with automatic scroll-to-bottom anchoring.
  - **Character Registry (`/lobby/registry`)**: Encyclopedia displaying playable and locked intern roles, stats, and elements.
  - **Card Registry (`/lobby/cards`)**: Showcase displaying the 6 specific action/support cards (e.g., Arc Flash Injection, Scope Wall, Freeze Frame) per playable intern role (Web Dev, PM, QA).
  - **Field Manual (`/lobby/rules`)**: Multi-tab manual detailing core mechanics, victory conditions, turn flow, roles, and bugs.

### 5.2 Character Selection (`/select`)
- **Purpose**: Let teammates lock in their roles before starting the game.
- **Features**: Displays class descriptors, elements, and playability statuses.

### 5.3 Game Dashboard (`/game`)
- **Purpose**: The main cooperative battle arena.
- **Features**: Consolidates teammate health (PlayerStrip), sprint progress (SprintGauge), live puzzle streaming (LiveStream), and card actions (ReactionPanel).

---

## 6. Authentication & Session Management

Authentication uses client-side guest accounts:
- Users register via `/join` where they input a display name.
- A unique `session_token` is generated, persisted in `localStorage`, and used to identify the player within Pusher.io channels and authenticate requests to the AWS RDS database client.

---

## 7. Type System

Core database entity and game type definitions are declared in [lib/game/types.ts](file:///Users/marzellasaur/MakeOrBreak-v1/lib/game/types.ts):
- `Room`: Represents matching state status (`'lobby' | 'active' | 'ended'`).
- `Player`: Renders HP, AP, cards, and class type roles.
- `GameState`: Updates turn phases, sprint progress percentage, and boss HP.

---

## 8. Constants & Configuration

Game data is defined as constants in `lib/game/`:

- **[lib/game/constants.ts](file:///Users/marzellasaur/MakeOrBreak-v1/lib/game/constants.ts)**: Ticket timer limits, AP costs, sprint increments, and damage formulas.
- **[lib/game/characters.ts](file:///Users/marzellasaur/MakeOrBreak-v1/lib/game/characters.ts)**: Playable character class definitions (Web Dev, PM, QA) with stats and abilities.

---

## 9. Testing Guide

Playwright runs automated integration tests validating basic gameplay flows:
- **Run tests**:
  ```bash
  pnpm exec playwright test
  ```
- Storybook configuration handles UI sandbox component rendering.
