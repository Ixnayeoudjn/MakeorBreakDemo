# Next.js Backend Architecture — API Documentation

**Version**: 1.0.0
**Status**: V1 MVP Architecture

---

> This document outlines the backend architecture for **Make or Break: The Intern Trials**. The backend utilizes Supabase (PostgreSQL) and Supabase Realtime for multiplayer sync, with state management handled via Zustand.

## Table of Contents

1. [Overview](#1-overview)
2. [Project Structure](#2-project-structure)
3. [API Configuration](#3-api-configuration)
4. [HTTP Client](#4-http-client)
5. [Repository Layer](#5-repository-layer)
6. [Mock Data Layer](#6-mock-data-layer)
7. [React Query Integration](#7-react-query-integration)
8. [Authentication & Session](#8-authentication--session)
9. [Role-Based Access Control](#9-role-based-access-control)
10. [Type System](#10-type-system)
11. [Validation Schemas](#11-validation-schemas)
12. [Error Handling](#12-error-handling)
13. [API Route Handlers](#13-api-route-handlers)
14. [Constants & Configuration](#14-constants--configuration)
15. [Environment Variables](#15-environment-variables)
16. [Backend Migration Guide](#16-backend-migration-guide)
17. [Troubleshooting](#17-troubleshooting)
18. [Realtime Architecture](#18-realtime-architecture)
19. [Core Game Engine](#19-core-game-engine)
20. [Database Schema](#20-database-schema)

---

## 1. Overview

This document defines the standard backend API architecture for the Make or Break v1 project using the App Router. The pattern is designed to be:

- **Realtime First**: Multiplayer state is synced via WebSocket using Supabase Realtime.
- **Serverless**: Next.js App Router and Edge Functions for API endpoints.
- **Anonymous**: No complex accounts; sessions are tied to room joins.

### Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js (App Router) |
| Language | TypeScript |
| Realtime Sync | Supabase Realtime |
| Database | PostgreSQL (Supabase) |
| State Management | Zustand (`store/gameStore.ts`) |
| Auth | Anonymous Session Tokens |

---

## 2. Project Structure

Relevant backend and state management directories:

```
lib/
├── supabase/
│   ├── client.ts             # Browser client for Supabase
│   ├── server.ts             # Backend service client for Supabase
│   └── realtime.ts           # Supabase Broadcast Realtime helpers
├── game/
│   ├── constants.ts          # Game design values (AP, HP, timers)
│   ├── engine.ts             # Core state machine logic
│   └── types.ts              # TypeScript models for DB schema
hooks/
├── useGameState.ts           # Subscribes to live room game updates
├── useTimer.ts               # Manages countdowns and intervals
├── usePlayerAP.ts            # Tracks player action points
└── useRoom.ts                # Syncs active player list
store/
└── gameStore.ts              # Zustand store for active match state
supabase/
└── migrations/
    └── 001_initial_schema.sql # PostgreSQL schema definitions
```

---

## 3. API Configuration

*(Not applicable in the current codebase - Using Supabase client)*

---

## 4. HTTP Client

*(Not applicable in the current codebase - Using Supabase client)*

---

## 5. Repository Layer

*(Not applicable in the current codebase)*

---

## 6. Mock Data Layer

*(Not applicable in the current codebase)*

---

## 7. React Query Integration

*(Not applicable in the current codebase - Using Zustand and Custom Hooks)*

---

## 8. Authentication & Session

Authentication is handled via anonymous session tokens generated on room join. There are no persistent user accounts or passwords required to play.

- **Guest Sessions**: Created in `/app/(auth)/join/page.tsx` when a player enters their display name, or updated in the Lobby Context (`/app/lobby/LobbyContext.tsx`) and stored in client-side `localStorage` under `display_name`.
- **Headers**: The Supabase browser client (`lib/supabase/client.ts`) is configured to append these anonymous custom headers to requests.

---

## 9. Role-Based Access Control

*(Not applicable in the current codebase)*

---

## 10. Type System

**File:** `lib/game/types.ts`

Contains TypeScript models that match the PostgreSQL database schema entities, such as:
- `Player`
- `Room`
- `Match`
- `Turn`
- `BugState`
- `BugAction`

---

## 11. Validation Schemas

*(Not applicable in the current codebase)*

---

## 12. Error Handling

*(Not applicable in the current codebase)*

---

## 13. API Route Handlers

Node.js API routes (Next.js edge functions) are used for server-side logic that shouldn't be exposed to the client, such as initializing matches or validating state changes. 

---

## 14. Constants & Configuration

**File:** `lib/game/constants.ts`

Defines game design values:
- AP (Action Point) costs
- Damage formulas
- Base HP values
- Timers and intervals

---

## 15. Environment Variables

- `.env.local.example` and `.env` contain configuration required to connect to the Supabase instance and other local environment settings.

---

## 16. Backend Migration Guide

*(Not applicable in the current codebase)*

---

## 17. Troubleshooting

*(Not applicable in the current codebase)*

---

## 18. Realtime Architecture

The WebSocket system is the core of the multiplayer experience, keeping the realtime surface deliberately small.

- **Supabase Realtime**: `lib/supabase/realtime.ts` provides helpers to subscribe to and handle Broadcast room events.
- **Server-Owned State (WebSocket)**: 
  - Room state and player list
  - Selected roles and duplicate validation
  - Turn order and active player
  - Sprint Gauge progress
  - Bug state (active bugs, disruption type)
  - AP state per player
- **Client-Owned (Local Only)**: UI rendering, animations, hover states. (Do not sync large asset state or animations over WebSocket).

---

## 19. Core Game Engine

**Files:** `lib/game/engine.ts`, `store/gameStore.ts`

- **State Machine**: The core logic processing turn changes, damage, progress logs, and boss HP.
- **Zustand Store**: `store/gameStore.ts` maps the state of the active match, players, and turns for the React UI.
- **Custom Hooks**: 
  - `useGameState.ts`: Bridges Supabase Realtime subscriptions with the Zustand store.
  - `useTimer.ts`: Handles active puzzle timers locally.
  - `usePlayerAP.ts`: Manages Action Points logic.

---

## 20. Database Schema

**File:** `supabase/migrations/001_initial_schema.sql`

The PostgreSQL database maintains the persistent state of sessions, player status, match history, and scores.

**Entities:**
- `rooms`: id, code, hostId, status, playerIds, themeId
- `players`: id, displayName, roomId, classId, hp, ap, isReady, isActive
- `game_state` / `matches`: id, roomId, gaugeProgress, bossHp, turnIndex, status
- `cache_drops` / `event_log`: Tracks real-time database actions and logs of the session.
- **Client Live Feed**: Client-side terminal log items are managed in-memory in the Lobby Context (`/app/lobby/LobbyContext.tsx`) to display real-time navigation and settings events, resetting on page reload.

---
