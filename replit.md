# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Each package manages its own dependencies.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server locally

See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details.

## Artifacts

### Night Shift (`artifacts/night-shift`)
- **Type**: React + Vite web app, served at `/`
- **Description**: A cozy pixel-art diner simulation game. Player is overnight cook at Lucky's Diner, midnight to 6am.
- **Features**:
  - Pixel-art diner scene (counter, booths, jukebox, rainy window) — all CSS/HTML shapes
  - In-game clock ticking from 12:00 AM to 6:00 AM
  - 4 NPC regulars: Ray, Mara, Jamie, Bev — each with 3-node dialogue arcs and story flags
  - Cooking minigame: oscillating meter, tap at the right moment
  - Dialogue choice system with branching responses
  - End-of-night recap screen (tips, who visited, what happened)
  - Save state persisted to localStorage (night number, story flags, tips)
- **Font**: Press Start 2P (Google Fonts)
- **Palette**: warm amber (#f5c26b, #d4843a) against dark blue (#0a0e1a, #141824)
- **NPC data**: loaded from `public/npcs.json`
- **No backend required** — entirely client-side
