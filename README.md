# fanfarr — frontend

Web UI for [fanfarr](https://github.com/clementta/fanfarr-backend), an on-demand music acquisition
and library manager.

> Status: early development.

## Stack

React 19 · TypeScript (strict) · Vite · TanStack Router & Query · Tailwind CSS v4 + shadcn/ui
patterns · openapi-fetch with types generated from the backend's OpenAPI document. Served in
production by Caddy, which also proxies `/api` to the backend.

## Development

Requires Node 24+ and pnpm (version pinned in `package.json`).

```sh
pnpm install
pnpm dev            # http://localhost:8687, proxies /api to http://localhost:8686
```

Point the proxy at another backend with `FANFARR_API_UPSTREAM=http://host:8686 pnpm dev`.

| Command                     |                                        |
| --------------------------- | -------------------------------------- |
| `pnpm lint` / `pnpm format` | Biome check / fix                      |
| `pnpm typecheck`            | `tsc --noEmit`                         |
| `pnpm test`                 | Vitest unit and component tests        |
| `pnpm e2e`                  | Playwright against a running backend   |
| `pnpm knip`                 | unused files, exports and dependencies |
| `pnpm build && pnpm size`   | production build and bundle budget     |

## API client

The backend contract is vendored in `api/openapi.json`, pinned by `api-version.txt`
(a backend release tag, or `unreleased` during early development).

```sh
pnpm sync:api                                   # fetch the spec of the pinned release
pnpm sync:api --from ../backend/openapi.json    # use a local backend checkout
pnpm gen:api                                    # regenerate src/api/schema.gen.ts only
```

CI fails if the generated types drift from the vendored spec. A weekly workflow opens a PR when
a newer backend release exists.

## Docker

```sh
docker build -t fanfarr-frontend .
docker run -p 8687:8687 -e FANFARR_API_UPSTREAM=http://backend:8686 fanfarr-frontend
```

The full stack (backend + frontend) is described in the backend repository's `deploy/` folder.

## License

[GPL-3.0-or-later](LICENSE).
