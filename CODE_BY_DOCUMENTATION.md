# Code by Documentation

## June 15, 2026

### initial setup (by Marzella Capin)
- initial commit
- Sprint 0 — Next.js project scaffold
- Set up Next.js with App Router
- Configure TypeScript, ESLint, and Tailwind CSS
- Add Playwright for E2E testing
- Set up pnpm workspace
- Configure React Query for data fetching
- Add authentication context and session management
- Create base repository pattern for API calls
- Add UI components (character, game, puzzles, and ui: button, inputs, cards, etc.)
- Create public pages (Landing and Lobby)
- Add mock data structure for all entities
- Add constants and utility functions

## June 15, 2026

### Development of Character Registry Page (by Ixnayeooudjn)
- Added a character selection registry page
- Added a reusable glitch animation style
- configure project settings (next.config.js)

## June 16, 2026

### Development of Match Setup Page Page (by Ixnayeooudjn)
- Added a Match Setup or Pre-game lobby page
- Added a route in the character registry page, directing to the Match Setup page
- added a constant for the maximum players per room.

### Splash Page Initialization & Aesthetic Upgrades (by Marzella Capin)
- Created the landing splash page with an animated retro-futurism scanline grid background, CRT screen vignette, and intercepted transmission warning banner
- Added decorative corner widgets and responsive typography matching the game terminal style
- Integrated title screen text glitch animation hook (`useGlitchText`)
- Improved contrast, readability, and visual layout of the tagline and game specification badges


## June 16, 2026

### How to Play Modal Overhaul (by Marzella Capin)
- Overhauled the "How to Play" modal layout in [app/page.tsx](file:///Users/marzellasaur/MakeOrBreak-v1/app/page.tsx) with a 5-tab structure (Mission, Victory, Flow, Roles, Bugs)
- Added a high-level Quick Start guide at the top of the modal for instant, scannable player onboarding
- Used themed inline SVGs for role headers (code, checklist, scan target) and system warning cards
- Standardized modal size to a fixed 530px height to prevent jarring page shifts during tab switching
- Utilized semantic retro colors for Victory (Gold/Orange), Defeat (Red), and Disruptions (Red)
- Set the modal's state to automatically reset back to the default 'mission' tab on close/reopen actions

### Game Lobby & Console Hub Initialization (by Marzella Capin)
- Created the core Game Lobby dashboard interface in [app/lobby/page.tsx](file:///Users/marzellasaur/MakeOrBreak-v1/app/lobby/page.tsx) featuring a multi-tab view (Game Lobby, Character Registry, Card Registry, Settings).
- Built a right-hand action column grouping matchmaking readiness checklists, guided next-action instructions, and the primary "Initialize Matchmaking" command button.
- Designed a visual journey stepper for onboarding instructions featuring neon vertical timeline connector lines and status indicators (filled square for completed steps, outlined for pending).
- Integrated an interactive terminal Live Feed that displays real-time operator activities (navigating views, manual updates, and HUD setting toggles), with scroll-to-bottom behavior isolated strictly to the log container.
- Designed a tabbed Card Registry layout showcasing specific deck card lists (AP costs, types, effects, and flavor texts) for Web Dev, PM, and QA roles.
- Synced display name operator profiles to localStorage, prompting validation state updates when modified.

## June 17, 2026

### Animated UI Background Component Extraction (by Ixnayeoudjn)
- Extracted the locally-defined `AnimatedGrid` function from `components/home/HomeClient.tsx` into a reusable UI component at `components/ui/AnimateGrid.tsx`
- The component renders a retro-futurism scanline grid background with a moving scanline, CRT vignette, and scanline texture overlay
- Updated imports in `RoomClient.tsx`, `SetupClient.tsx`, and `CharacterSelection.tsx` to use the shared `AnimatedGrid` component

### Character Selection Refactoring & Sprite Integration (by Marzella Capin)
- Renamed the confusingly named `CharacterRegistry.tsx` component to `CharacterSelection.tsx` and updated references under the `/select` route.
- Created a shared, reusable `AnimatedSprite` component that handles cycling character PNG frames (`WebDev`, `PM`, `QA` frames 1-4) on card hover.
- Configured sprite scaling (`scale-125`) and alignment (`object-top`, `origin-top`) to keep the character heads visible when cropped.
- Integrated the new animated sprites into the character selection screen cards, the lobby Character Registry tab, and the static `/registry` encyclopedia page.

### Lobby Dashboard Route Splitting & Shared Context Refactoring (by Marzella Capin)
- Refactored the `/lobby` single-page dashboard into standard Next.js sub-routes using a shared layout to update the browser URL when switching tabs.
- Created `LobbyContext.tsx` to handle shared states (display name, terminal logs, CRT overlay preferences) across pages.
- Extracted header, sidebar navigation, and Live Feed logs into `app/lobby/layout.tsx`.
- Created dedicated page files for `/lobby` (matchmaking), `/lobby/registry` (Character Registry), `/lobby/cards` (Card Registry), and `/lobby/rules` (Field Manual).
- Updated project frontend and backend documentation files to reflect the new layout and directory structure.
