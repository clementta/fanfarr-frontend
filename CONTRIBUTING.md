# Contributing

## Before you start

Open an issue for anything bigger than a small fix so we can agree on the approach.

## Commits

- [Conventional Commits](https://www.conventionalcommits.org/) (`feat:`, `fix:`, `docs:`, …):
  releases and the changelog are generated from them.
- Every commit needs a DCO sign-off (`git commit -s`), certifying the
  [Developer Certificate of Origin](https://developercertificate.org/). CI enforces it.

## Checks

```sh
pnpm lint && pnpm typecheck && pnpm test && pnpm knip
```

CI also checks API type drift, builds the bundle against its size budget, runs Playwright e2e
against the pinned backend image and builds the Docker image.

## Code guidelines

- Server state goes through TanStack Query (`queryOptions` in `src/api/`); don't copy it into
  component or global state.
- Call the backend only through the typed `api` client. Never edit `src/api/schema.gen.ts`.
- Route search params are validated in the route definition.
- UI primitives live in `src/components/ui` (shadcn/ui style, owned code). Prefer them over
  ad-hoc styling, and keep components accessible (labels, roles, keyboard).

## AI-assisted contributions

You are responsible for every line you submit. Review and understand AI-generated code before
opening a pull request, and write the description yourself.
