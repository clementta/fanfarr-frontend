import { keepPreviousData, queryOptions } from '@tanstack/react-query';
import { api } from './client';
import type { components } from './schema.gen';

export type Schemas = components['schemas'];
export type SearchType = 'all' | 'artist' | 'album' | 'track';

export class ApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
    readonly id?: number,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

interface FetchResult<T> {
  data?: T;
  error?: unknown;
  response: Response;
}

/** Turn an openapi-fetch result into data, or throw an ApiError built from the problem body. */
export function unwrap<T>({ data, error, response }: FetchResult<T>): T {
  if (response.ok) return data as T;
  const problem = (error ?? {}) as Partial<Schemas['Problem']>;
  throw new ApiError(
    response.status,
    problem.detail ?? problem.title ?? response.statusText ?? 'Request failed',
    problem.id ?? undefined,
  );
}

export const queryKeys = {
  auth: ['auth'] as const,
  system: ['system'] as const,
  search: (q: string, type: SearchType) => ['search', q, type] as const,
  artistAlbums: (mbid: string) => ['artist', mbid, 'albums'] as const,
  editions: (mbid: string) => ['editions', mbid] as const,
  requests: ['requests'] as const,
  requestList: (status?: string) => ['requests', 'list', status ?? 'all'] as const,
  request: (id: number) => ['requests', 'detail', id] as const,
  jobs: ['system', 'jobs'] as const,
};

export const authStatusQuery = queryOptions({
  queryKey: queryKeys.auth,
  queryFn: async ({ signal }) => unwrap(await api.GET('/api/v1/auth/status', { signal })),
  staleTime: 5 * 60_000,
});

export const systemStatusQuery = queryOptions({
  queryKey: [...queryKeys.system, 'status'],
  queryFn: async ({ signal }) => unwrap(await api.GET('/api/v1/system/status', { signal })),
  staleTime: 60_000,
});

export const searchQuery = (q: string, type: SearchType) =>
  queryOptions({
    queryKey: queryKeys.search(q, type),
    queryFn: async ({ signal }) =>
      unwrap(await api.GET('/api/v1/search', { params: { query: { q, type } }, signal })),
    enabled: q.length > 0,
    staleTime: 10 * 60_000,
    placeholderData: keepPreviousData,
  });

export const artistAlbumsQuery = (mbid: string) =>
  queryOptions({
    queryKey: queryKeys.artistAlbums(mbid),
    queryFn: async ({ signal }) =>
      unwrap(
        await api.GET('/api/v1/artists/{mbid}/albums', { params: { path: { mbid } }, signal }),
      ),
    staleTime: 10 * 60_000,
  });

export const editionsQuery = (mbid: string) =>
  queryOptions({
    queryKey: queryKeys.editions(mbid),
    queryFn: async ({ signal }) =>
      unwrap(
        await api.GET('/api/v1/albums/{mbid}/editions', { params: { path: { mbid } }, signal }),
      ),
    staleTime: 60 * 60_000,
  });

export const requestListQuery = (status?: string) =>
  queryOptions({
    queryKey: queryKeys.requestList(status),
    queryFn: async ({ signal }) =>
      unwrap(
        await api.GET('/api/v1/requests', {
          params: { query: status ? { status, limit: 200 } : { limit: 200 } },
          signal,
        }),
      ),
  });

export const requestQuery = (id: number) =>
  queryOptions({
    queryKey: queryKeys.request(id),
    queryFn: async ({ signal }) =>
      unwrap(await api.GET('/api/v1/requests/{id}', { params: { path: { id } }, signal })),
  });

export const jobsQuery = queryOptions({
  queryKey: queryKeys.jobs,
  queryFn: async ({ signal }) => unwrap(await api.GET('/api/v1/system/jobs', { signal })),
});

export const providersQuery = queryOptions({
  queryKey: ['providers'] as const,
  queryFn: async ({ signal }) => unwrap(await api.GET('/api/v1/providers', { signal })),
});

export const qualityQuery = queryOptions({
  queryKey: ['settings', 'quality'] as const,
  queryFn: async ({ signal }) => unwrap(await api.GET('/api/v1/settings/quality', { signal })),
});

export const candidatesQuery = (requestId: number) =>
  queryOptions({
    queryKey: ['requests', 'candidates', requestId] as const,
    queryFn: async ({ signal }) =>
      unwrap(
        await api.GET('/api/v1/requests/{id}/candidates', {
          params: { path: { id: requestId } },
          signal,
        }),
      ),
  });

export const downloadsQuery = (active: boolean) =>
  queryOptions({
    queryKey: ['downloads', active ? 'active' : 'all'] as const,
    queryFn: async ({ signal }) =>
      unwrap(
        await api.GET('/api/v1/downloads', {
          params: { query: active ? { active: true } : { limit: 100 } },
          signal,
        }),
      ),
  });

export const blocklistQuery = queryOptions({
  queryKey: ['downloads', 'blocklist'] as const,
  queryFn: async ({ signal }) => unwrap(await api.GET('/api/v1/blocklist', { signal })),
});

export const libraryAlbumsQuery = queryOptions({
  queryKey: ['library', 'albums'] as const,
  queryFn: async ({ signal }) => unwrap(await api.GET('/api/v1/library/albums', { signal })),
});

export const libraryAlbumQuery = (mbid: string) =>
  queryOptions({
    queryKey: ['library', 'album', mbid] as const,
    queryFn: async ({ signal }) =>
      unwrap(
        await api.GET('/api/v1/library/albums/{mbid}', { params: { path: { mbid } }, signal }),
      ),
  });

export const unmatchedQuery = queryOptions({
  queryKey: ['library', 'unmatched'] as const,
  queryFn: async ({ signal }) => unwrap(await api.GET('/api/v1/library/unmatched', { signal })),
});

export const rootFoldersQuery = queryOptions({
  queryKey: ['library', 'roots'] as const,
  queryFn: async ({ signal }) => unwrap(await api.GET('/api/v1/library/roots', { signal })),
});

export const librarySettingsQuery = queryOptions({
  queryKey: ['settings', 'library'] as const,
  queryFn: async ({ signal }) => unwrap(await api.GET('/api/v1/settings/library', { signal })),
});

export const renamePreviewQuery = queryOptions({
  queryKey: ['library', 'rename'] as const,
  queryFn: async ({ signal }) => unwrap(await api.GET('/api/v1/library/rename', { signal })),
});

export const historyQuery = queryOptions({
  queryKey: ['library', 'history'] as const,
  queryFn: async ({ signal }) =>
    unwrap(await api.GET('/api/v1/history', { params: { query: { limit: 100 } }, signal })),
});

export const healthIssuesQuery = queryOptions({
  queryKey: [...queryKeys.system, 'health'] as const,
  queryFn: async ({ signal }) => unwrap(await api.GET('/api/v1/system/health', { signal })),
});

export const tasksQuery = queryOptions({
  queryKey: [...queryKeys.system, 'tasks'] as const,
  queryFn: async ({ signal }) => unwrap(await api.GET('/api/v1/system/tasks', { signal })),
});

export const backupsQuery = queryOptions({
  queryKey: [...queryKeys.system, 'backups'] as const,
  queryFn: async ({ signal }) => unwrap(await api.GET('/api/v1/system/backups', { signal })),
});
