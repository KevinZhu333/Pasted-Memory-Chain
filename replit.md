# Memory Chain Share Viewer

A protected, read-only inspection workspace for shared Cowork/Hermes sessions. Users open a shared session link and can navigate the conversation history, inspect raw rounds, preview registered files, and optionally continue work in Cowork A.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 8080)
- `pnpm --filter @workspace/memory-chain run dev` — run the frontend viewer (port varies)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Frontend: React + Vite, TailwindCSS v4, react-resizable-panels
- API: Express 5
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)

## Where things live

- `lib/api-spec/openapi.yaml` — OpenAPI contract (source of truth)
- `lib/api-client-react/src/generated/` — generated React Query hooks
- `lib/api-zod/src/generated/` — generated Zod schemas for server validation
- `artifacts/memory-chain/src/` — React viewer app
- `artifacts/memory-chain/public/sample-chain.json` — demo/dev chain data
- `artifacts/api-server/src/routes/` — Express route handlers

## Architecture decisions

- **Demo mode vs share mode**: The viewer detects `/shares/:shareId` in the URL path. Without a shareId it loads `sample-chain.json` directly and hides Continue/share actions. With a shareId it hits the API loading sequence: latest → B status → A memory-status.
- **Polling without page flash**: Non-ready states with `polling=true` silently re-fetch on a 5-second interval; no full-page loading spinner during polls.
- **Hash routing**: Active node and file are encoded in the URL hash (`#round=node-0004&file=%2Ffiles%2Fdashboard.html`) for deep-linking and browser-back navigation. Validated against the loaded chain on mount and on hashchange.
- **Panel widths in React state only**: ResizeHandle adjustments are not persisted (reset on reload per spec).
- **File preview security**: HTML files rendered in `<iframe sandbox="">` (no scripts, no same-origin). File URLs always routed through the registered-file service endpoint, never arbitrary paths.

## Product

- **Timeline**: Vertical rail of Memory Chain nodes. Each NodeCard shows round number, truncated user question, assistant summary (capped at 50 chars), file count badge, and a Continue button in share mode.
- **Overview Panel**: Snapshot-level inspector — metrics (rounds/files/hash), session details, key session points, registered files list.
- **Raw Conversation Panel**: Full user + assistant message thread per round with Markdown rendering, @file mention resolution, referenced/generated file chips.
- **File Preview Panel**: Secure preview for registered files — Markdown, text (pre), HTML (sandboxed iframe), images (with error fallback).
- **State screens**: Unified StatePanel for loading, processing (polling), generated, failed, unavailable, missing, and unauthorized states.

## User preferences

_Populate as you build — explicit user instructions worth remembering across sessions._

## Gotchas

- After any OpenAPI spec change, re-run `pnpm --filter @workspace/api-spec run codegen` before touching backend or frontend types.
- The API server does NOT require a database — no `DATABASE_URL` needed for this app. The db lib is present but unused.
- File preview in demo mode returns a 404 stub — only works with a live Cowork A session.

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
- Design handoff spec: `attached_assets/Pasted--Memory-Chain-Share-Viewer-UI-Design-Handoff-*.txt`
