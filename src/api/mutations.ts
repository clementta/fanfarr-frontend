import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from './client';
import { queryKeys, type Schemas, unwrap } from './queries';

export function useLogin(kind: 'login' | 'setup') {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async (credentials: Schemas['Credentials']) =>
      unwrap(
        await (kind === 'login'
          ? api.POST('/api/v1/auth/login', { body: credentials })
          : api.POST('/api/v1/auth/setup', { body: credentials })),
      ),
    onSuccess: () => client.invalidateQueries(),
  });
}

export function useLogout() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async () => unwrap(await api.POST('/api/v1/auth/logout')),
    onSuccess: () => {
      client.clear();
      void client.invalidateQueries({ queryKey: queryKeys.auth });
    },
  });
}

export function useCreateRequest() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async (body: Schemas['NewRequest']) =>
      unwrap(await api.POST('/api/v1/requests', { body })),
    onSettled: () => {
      void client.invalidateQueries({ queryKey: queryKeys.requests });
      void client.invalidateQueries({ queryKey: ['search'] });
      void client.invalidateQueries({ queryKey: ['artist'] });
    },
  });
}

export function useChooseEdition(id: number) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async (releaseMbid: string) =>
      unwrap(
        await api.PUT('/api/v1/requests/{id}/edition', {
          params: { path: { id } },
          body: { release_mbid: releaseMbid },
        }),
      ),
    onSettled: () => client.invalidateQueries({ queryKey: queryKeys.requests }),
  });
}

export function useDeleteRequest() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) =>
      unwrap(await api.DELETE('/api/v1/requests/{id}', { params: { path: { id } } })),
    onSettled: () => {
      void client.invalidateQueries({ queryKey: queryKeys.requests });
      void client.invalidateQueries({ queryKey: ['search'] });
    },
  });
}

export function useSaveProvider() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, body }: { id?: number; body: Schemas['ProviderBody'] }) =>
      unwrap(
        await (id === undefined
          ? api.POST('/api/v1/providers', { body })
          : api.PUT('/api/v1/providers/{id}', { params: { path: { id } }, body })),
      ),
    onSettled: () => client.invalidateQueries({ queryKey: ['providers'] }),
  });
}

export function useDeleteProvider() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) =>
      unwrap(await api.DELETE('/api/v1/providers/{id}', { params: { path: { id } } })),
    onSettled: () => client.invalidateQueries({ queryKey: ['providers'] }),
  });
}

export function useTestProvider() {
  return useMutation({
    mutationFn: async (body: Schemas['TestBody']) =>
      unwrap(await api.POST('/api/v1/providers/test', { body })),
  });
}

export function useSaveQuality() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async (body: Schemas['QualityProfileBody']) =>
      unwrap(await api.PUT('/api/v1/settings/quality', { body })),
    onSuccess: (data) => client.setQueryData(['settings', 'quality'], data),
  });
}

export function useGrab(requestId: number) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async (candidateId: number) =>
      unwrap(
        await api.POST('/api/v1/requests/{id}/candidates/{candidate_id}/grab', {
          params: { path: { id: requestId, candidate_id: candidateId } },
        }),
      ),
    onSettled: () => {
      void client.invalidateQueries({ queryKey: queryKeys.requests });
      void client.invalidateQueries({ queryKey: ['downloads'] });
    },
  });
}

export function useSearchAgain(requestId: number) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async () =>
      unwrap(
        await api.POST('/api/v1/requests/{id}/search', { params: { path: { id: requestId } } }),
      ),
    onSettled: () => client.invalidateQueries({ queryKey: queryKeys.requests }),
  });
}

export function useDownloadAction() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      action,
    }: {
      id: number;
      action: 'pause' | 'resume' | 'remove' | 'blocklist';
    }) => {
      const path = { params: { path: { id } } };
      if (action === 'pause') return unwrap(await api.POST('/api/v1/downloads/{id}/pause', path));
      if (action === 'resume') return unwrap(await api.POST('/api/v1/downloads/{id}/resume', path));
      return unwrap(
        await api.DELETE('/api/v1/downloads/{id}', {
          params: { path: { id }, query: { blocklist: action === 'blocklist' } },
        }),
      );
    },
    onSettled: () => {
      void client.invalidateQueries({ queryKey: ['downloads'] });
      void client.invalidateQueries({ queryKey: queryKeys.requests });
    },
  });
}

export function useUnblock() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) =>
      unwrap(await api.DELETE('/api/v1/blocklist/{id}', { params: { path: { id } } })),
    onSettled: () => client.invalidateQueries({ queryKey: ['downloads', 'blocklist'] }),
  });
}

export function useAddRoot() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async (path: string) =>
      unwrap(await api.POST('/api/v1/library/roots', { body: { path } })),
    onSettled: () => client.invalidateQueries({ queryKey: ['library'] }),
  });
}

export function useDeleteRoot() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) =>
      unwrap(await api.DELETE('/api/v1/library/roots/{id}', { params: { path: { id } } })),
    onSettled: () => client.invalidateQueries({ queryKey: ['library'] }),
  });
}

export function useSaveLibrarySettings() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async (body: Schemas['LibrarySettingsBody']) =>
      unwrap(await api.PUT('/api/v1/settings/library', { body })),
    onSuccess: (data) => {
      client.setQueryData(['settings', 'library'], data);
      void client.invalidateQueries({ queryKey: ['library', 'rename'] });
    },
  });
}

export function useLibraryAction() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async (action: 'scan' | 'rename') =>
      unwrap(
        await (action === 'scan'
          ? api.POST('/api/v1/library/scan')
          : api.POST('/api/v1/library/rename')),
      ),
    onSettled: () => client.invalidateQueries({ queryKey: ['library'] }),
  });
}

export function useRunTask() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async (name: string) =>
      unwrap(await api.POST('/api/v1/system/tasks/{name}', { params: { path: { name } } })),
    onSettled: () => client.invalidateQueries({ queryKey: ['system'] }),
  });
}
