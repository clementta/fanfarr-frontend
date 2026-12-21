import { QueryClient } from '@tanstack/react-query';
import { describe, expect, it, vi } from 'vitest';
import { invalidateFor } from './events';

describe('invalidateFor', () => {
  it('maps events to the queries they make stale', () => {
    const client = new QueryClient();
    const spy = vi.spyOn(client, 'invalidateQueries');

    invalidateFor(client, { type: 'request_updated', request_id: 3, status: 'wanted' });
    expect(spy).toHaveBeenCalledWith({ queryKey: ['requests'] });

    invalidateFor(client, { type: 'download_updated', download_id: 1, request_id: 3 });
    expect(spy).toHaveBeenCalledWith({ queryKey: ['requests', 'detail', 3] });

    invalidateFor(client, { type: 'library_updated' });
    expect(spy).toHaveBeenCalledWith({ queryKey: ['library'] });
  });
});
