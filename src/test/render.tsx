import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  Outlet,
  RouterProvider,
} from '@tanstack/react-router';
import { render } from '@testing-library/react';
import type { ReactNode } from 'react';
import { vi } from 'vitest';

export function renderWithQuery(ui: ReactNode) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return { client, ...render(<QueryClientProvider client={client}>{ui}</QueryClientProvider>) };
}

/** Route fetch calls by `METHOD path` to canned JSON responses. */
export function mockApi(routes: Record<string, { status?: number; body?: unknown }>) {
  return vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
    const request = input instanceof Request ? input : new Request(String(input));
    const key = `${request.method} ${new URL(request.url).pathname}`;
    const route = routes[key];
    if (!route) return Response.json({ status: 404, title: 'Not Found' }, { status: 404 });
    const status = route.status ?? 200;
    return route.body === undefined
      ? new Response(null, { status })
      : Response.json(route.body, { status });
  });
}

/** Render inside a memory router (for components that use `<Link>` or route hooks). */
export async function renderWithRouter(ui: ReactNode, path = '/') {
  const rootRoute = createRootRoute({ component: () => <Outlet /> });
  const routes = ['/', '/settings', '/library/$mbid', '/requests/$id'].map((p) =>
    createRoute({ getParentRoute: () => rootRoute, path: p, component: () => ui }),
  );
  const router = createRouter({
    routeTree: rootRoute.addChildren(routes),
    history: createMemoryHistory({ initialEntries: [path] }),
  });
  const result = renderWithQuery(<RouterProvider router={router} />);
  await router.load();
  return result;
}
