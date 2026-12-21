import type { QueryClient } from '@tanstack/react-query';
import { createRootRouteWithContext, createRoute, createRouter } from '@tanstack/react-router';
import { ActivityPage } from './routes/activity';
import { ArtistPage } from './routes/artist';
import { LibraryPage } from './routes/library';
import { LibraryAlbumPage } from './routes/library-album';
import { RequestDetailPage } from './routes/request-detail';
import { RequestsPage, validateRequestsSearch } from './routes/requests';
import { RootLayout } from './routes/root-layout';
import { SearchPage, validateSearch } from './routes/search';
import { SettingsPage } from './routes/settings';
import { SystemPage } from './routes/system';

interface RouterContext {
  queryClient: QueryClient;
}

const rootRoute = createRootRouteWithContext<RouterContext>()({ component: RootLayout });

const searchRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  validateSearch,
  component: SearchPage,
});

const artistRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/artists/$mbid',
  validateSearch: (raw: Record<string, unknown>): { name?: string } =>
    typeof raw.name === 'string' ? { name: raw.name } : {},
  component: ArtistPage,
});

const requestsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/requests',
  validateSearch: validateRequestsSearch,
  component: RequestsPage,
});

const requestDetailRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/requests/$id',
  component: RequestDetailPage,
});

const libraryRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/library',
  component: LibraryPage,
});

const libraryAlbumRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/library/$mbid',
  component: LibraryAlbumPage,
});

const activityRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/activity',
  component: ActivityPage,
});

const settingsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/settings',
  component: SettingsPage,
});

const systemRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/system',
  component: SystemPage,
});

const routeTree = rootRoute.addChildren([
  searchRoute,
  artistRoute,
  requestsRoute,
  requestDetailRoute,
  activityRoute,
  libraryRoute,
  libraryAlbumRoute,
  settingsRoute,
  systemRoute,
]);

export function createAppRouter(queryClient: QueryClient) {
  return createRouter({
    routeTree,
    context: { queryClient },
    defaultPreload: 'intent',
    defaultPreloadStaleTime: 0,
    trailingSlash: 'never',
  });
}

declare module '@tanstack/react-router' {
  interface Register {
    router: ReturnType<typeof createAppRouter>;
  }
}
