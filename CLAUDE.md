# CLAUDE.md — fanfarr-frontend

React web UI for fanfarr. Public repo, GPL-3.0-or-later. Keep private context out of it.

## Commands

```sh
pnpm dev                 # :8687, proxies /api → FANFARR_API_UPSTREAM (default localhost:8686)
pnpm lint | format       # Biome (no ESLint/Prettier)
pnpm typecheck           # TypeScript 6, strict + noUncheckedIndexedAccess + exactOptionalPropertyTypes
pnpm test                # Vitest + Testing Library (jsdom)
pnpm e2e                 # Playwright; needs a running backend
pnpm knip                # must stay clean
pnpm sync:api [--from ../backend/openapi.json] ; pnpm gen:api
```

## Rules

- TypeScript stays < 7 until openapi-typescript supports the native compiler (see renovate.json).
- Routing: TanStack Router, code-based in `src/router.tsx`; validate search params per route.
- Data: TanStack Query with `queryOptions` factories in `src/api/queries.ts`; the typed
  openapi-fetch client in `src/api/client.ts` is the only way to reach the backend.
- `src/api/schema.gen.ts` and `api/openapi.json` are generated/vendored: never edit by hand.
- Realtime will come from SSE (`/api/v1/events`) patching the query cache — no polling.
- Styling: Tailwind v4 tokens in `src/index.css`; primitives in `src/components/ui`, `cn()` to
  merge classes.
- Tests: component tests mock `fetch` (the client resolves `globalThis.fetch` per call).
- Conventional Commits with DCO sign-off (`git commit -s`).
