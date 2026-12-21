import { type QueryClient, useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';
import { queryKeys } from './queries';

type ServerEvent =
  | { type: 'request_updated'; request_id: number; status: string }
  | { type: 'request_deleted'; request_id: number }
  | { type: 'download_updated'; download_id: number; request_id: number }
  | { type: 'library_updated' }
  | { type: 'health_updated' };

/** Map one server event to the queries it makes stale. Exported for tests. */
export function invalidateFor(client: QueryClient, event: ServerEvent): void {
  switch (event.type) {
    case 'request_updated':
    case 'request_deleted':
      void client.invalidateQueries({ queryKey: queryKeys.requests });
      void client.invalidateQueries({ queryKey: ['search'] });
      void client.invalidateQueries({ queryKey: ['downloads'] });
      break;
    case 'download_updated':
      void client.invalidateQueries({ queryKey: ['downloads'] });
      void client.invalidateQueries({ queryKey: queryKeys.request(event.request_id) });
      void client.invalidateQueries({ queryKey: ['requests', 'candidates', event.request_id] });
      break;
    case 'library_updated':
      void client.invalidateQueries({ queryKey: ['library'] });
      break;
    case 'health_updated':
      void client.invalidateQueries({ queryKey: queryKeys.system });
      break;
  }
}

const EVENT_TYPES = [
  'request_updated',
  'request_deleted',
  'download_updated',
  'library_updated',
  'health_updated',
] as const;

/** Keep TanStack Query fresh from `/api/v1/events` instead of polling (ADR 0008). */
export function useServerEvents(enabled: boolean): void {
  const client = useQueryClient();
  useEffect(() => {
    if (!enabled || typeof EventSource === 'undefined') return;
    const source = new EventSource('/api/v1/events');
    const onMessage = (message: MessageEvent<string>) => {
      try {
        invalidateFor(client, JSON.parse(message.data) as ServerEvent);
      } catch {
        void client.invalidateQueries();
      }
    };
    for (const type of EVENT_TYPES) source.addEventListener(type, onMessage);
    // Missed events (lag or reconnect): refetch whatever is on screen.
    source.addEventListener('lagged', () => void client.invalidateQueries());
    source.addEventListener(
      'open',
      () => void client.invalidateQueries({ queryKey: queryKeys.requests }),
    );
    return () => source.close();
  }, [client, enabled]);
}
