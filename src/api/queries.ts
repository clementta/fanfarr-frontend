import { queryOptions } from '@tanstack/react-query';
import { api } from './client';

class ApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

export const systemStatusQuery = queryOptions({
  queryKey: ['system', 'status'],
  queryFn: async ({ signal }) => {
    const { data, response } = await api.GET('/api/v1/system/status', { signal });
    if (!data) throw new ApiError(response.status, 'Failed to load system status');
    return data;
  },
  staleTime: 60_000,
});
