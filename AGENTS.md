# AI Agent Guidelines — Make or Break: The Intern Trials

## Project Overview

Make or Break: The Intern Trials is a turn-based multiplayer educational survival game for onboarding developers. Players cooperate in teams to progress sprint velocity, solve engineering puzzles, and defeat the "Micromanager" boss.

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 16 (App Router) |
| Language | TypeScript |
| Styling | Tailwind CSS v4 |
| State Management | Zustand |
| Realtime Sync | Pusher.io |
| Database | PostgreSQL (AWS RDS for Production) |
| Animations | Motion (formerly Framer Motion) |
| Icons | Lucide React |
| Testing | Playwright |

## Project Structure

```
app/                          # Server Pages (no "use client")
├── layout.tsx
├── page.tsx
├── (auth)/join/page.tsx
├── lobby/
│   ├── LobbyContext.tsx
│   ├── layout.tsx
│   ├── page.tsx
│   ├── registry/page.tsx
│   ├── cards/page.tsx
│   └── rules/page.tsx
├── select/page.tsx
├── game/
│   ├── page.tsx
│   ├── puzzle/page.tsx
│   └── boss/page.tsx
├── results/page.tsx
├── registry/page.tsx
└── resources/page.tsx

components/                   # Client Components ("use client")
├── character/
│   ├── Sprite.tsx
│   ├── AnimatedSprite.tsx
│   └── ClassCard.tsx
├── game/
│   ├── SprintGauge.tsx
│   ├── PlayerStrip.tsx
│   ├── LiveStream.tsx
│   ├── ReactionPanel.tsx
│   ├── CardHand.tsx
│   ├── BugOverlay.tsx
│   ├── EventLog.tsx
│   ├── AssistDialog.tsx
│   ├── BossBar.tsx
│   └── LootDrop.tsx
└── ui/
    ├── Button.tsx
    ├── Card.tsx
    ├── Modal.tsx
    ├── ProgressBar.tsx
    ├── Timer.tsx
    └── Avatar.tsx

lib/
├── db/client.ts              # PostgreSQL client (AWS RDS)
├── pusher/
│   ├── client.ts             # Browser Pusher.io client
│   ├── server.ts             # Server Pusher.io client
│   └── realtime.ts           # Channel and event helpers
├── game/
│   ├── constants.ts          # AP costs, damage formulas, HP, timers
│   ├── characters.ts         # Character class definitions & stats
│   ├── engine.ts             # Core state machine logic
│   └── types.ts              # TypeScript type definitions
└── utils.ts

hooks/
├── useGameState.ts           # Pusher.io WebSocket subscriber
├── useTimer.ts               # Puzzle timer management
├── usePlayerAP.ts            # Action Points tracker
└── useRoom.ts                # Active player list sync

store/
└── gameStore.ts              # Zustand store for match state
```

## Do's

### Architecture & Patterns
- Use **Next.js App Router** with the **Server Page + Client Container** pattern.
- Route pages (`app/`) must be **thin server pages** — no `"use client"`.
- Feature components (`components/`) are **client components** using `"use client"`.
- Manage client state with **Zustand** (`store/gameStore.ts`).
- Sync multiplayer state over **Pusher.io WebSocket** channels.

### Data & Types
- Define **all game type definitions** in `lib/game/types.ts`.
- Define **game design values** (AP costs, damage formulas, HP, timers) in `lib/game/constants.ts`.
- Define **character classes and stats** in `lib/game/characters.ts`.
- Keep **game balance logic** in `lib/game/engine.ts`.
- Store **environment variables** in `.env.local` following the existing patterns (`DATABASE_URL`, `NEXT_PUBLIC_PUSHER_*`, `PUSHER_*`).
- **Strictly use design tokens and constants** from existing files — never hardcode values, colors, or dimensions inline.

### Auth & Sessions
- Use **anonymous session tokens** — no persistent accounts or passwords.
- Store display name in client-side `localStorage` under `display_name`.
- Session tokens identify players in Pusher.io channels and authenticate to AWS RDS.

### Styling
- Use `#0c0c0e` for full-screen workspace backgrounds.
- Use `#16161a` for card/panel backgrounds with thin retro borders.
- Color coding: **Cyan** for Web Dev actions, **Amber** for PM actions, **Coral** for bugs/boss events.
- Use **Tailwind CSS v4** for all styling — pull from existing design tokens, do not invent new ones.

### Server-Owned State (synced via Pusher.io)
- Room state and player list
- Selected roles and duplicate validation
- Turn order and active player
- Sprint Gauge progress
- Bug state (active bugs, disruption type)
- AP state per player

### Testing
- Write and run integration tests with **Playwright**: `pnpm exec playwright test`.

### Package Management
- Use **pnpm** (preferred) or npm.

## Don'ts

- **Don't** add new database tables or schemas without aligning with the existing AWS RDS entities (`rooms`, `players`, `matches`, `event_log`).
- **Don't** use React Query, a repository layer, or mock data layer — the project uses Zustand + custom hooks instead.
- **Don't** sync large asset state, UI rendering, animations, or hover states over WebSocket — keep those client-owned.
- **Don't** introduce role-based access control, validation schemas, or formal error handling layers unless explicitly requested.
- **Don't** use `"use client"` on route pages (`app/` directory).
- **Don't** add Supabase — the project uses Pusher.io for realtime and AWS RDS for the database.
- **Don't** hardcode game values, colors, or dimensions — always reference `lib/game/constants.ts`, `lib/game/characters.ts`, or the defined design tokens.
- **Don't** create persistent user account systems — auth is anonymous session-based.
- **Don't** modify environment variable patterns without updating `.env.local.example` and both documentation files.
