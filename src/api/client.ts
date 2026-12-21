import createClient from 'openapi-fetch';
import type { paths } from './schema.gen';

/** Typed API client. Same origin: Caddy (prod) or Vite (dev) proxies `/api` to the backend. */
// `fetch` is resolved per call (not captured at import) so tests and polyfills can replace it.
export const api = createClient<paths>({
  baseUrl: globalThis.location?.origin ?? '',
  fetch: (request) => globalThis.fetch(request),
});

/** HTTP API version this build was generated against (`info.version` of api/openapi.json). */
export const EXPECTED_API_VERSION = 'v1';
