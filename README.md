# Make or Break: The Intern Trials

A multiplayer, turn-based educational survival game for onboarding interns.

## Tech Stack
- **Framework**: Next.js 14 (App Router)
- **Styling**: Tailwind CSS
- **Database & Realtime**: Supabase (PostgreSQL)
- **State Management**: Zustand
- **TypeScript**

## Directory Structure
- `app/`: Route pages for landing, auth/join, lobby, role select, game dashboard, results, registry, and resources.
- `components/`: UI primitives, game components, class sprite renderers, and role puzzles.
- `lib/`: Supabase client config, game engine, constants, and types.
- `hooks/`: Custom state subscription, action points, and timer hooks.
- `store/`: Zustand state store.
- `supabase/`: Database migrations.

## Getting Started

### 1. Install Dependencies
```bash
pnpm install
```

### 2. Configure Environment Variables
Copy `.env.local.example` to `.env` or `.env.local` and add your Supabase credentials:
```bash
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
```

### 3. Database Migration
Apply the migrations to your Supabase PostgreSQL instance:
```bash
# Locate and run migration SQL under:
# supabase/migrations/001_initial_schema.sql
```

### 4. Running Local Development
```bash
pnpm dev
```

### 5. Running Storybook
```bash
pnpm storybook
```

### 6. Running E2E Tests (Playwright)
```bash
pnpm exec playwright test
```
