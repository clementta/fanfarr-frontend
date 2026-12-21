import { fireEvent, screen, waitFor } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { mockApi, renderWithQuery } from '@/test/render';
import { SettingsPage } from './settings';

const quality = {
  formats: ['flac', 'mp3_320'],
  allow_youtube: true,
  min_seeders: 1,
  auto_grab_threshold: 60,
};

const libraryRoutes = {
  'GET /api/v1/library/roots': { body: [] },
  'GET /api/v1/library/rename': { body: [] },
  'GET /api/v1/settings/library': {
    body: { template: '{album}/{title}', retag: true, acoustid_api_key: '', example: 'A/B.flac' },
  },
};

describe('SettingsPage', () => {
  it('adds a Torznab indexer with typed settings', async () => {
    const fetch = mockApi({
      'GET /api/v1/providers': { body: [] },
      'GET /api/v1/settings/quality': { body: quality },
      ...libraryRoutes,
      'POST /api/v1/providers': { status: 201, body: { id: 1 } },
    });
    renderWithQuery(<SettingsPage />);
    const indexers = await screen.findByRole('region', { name: 'Indexers' });
    fireEvent.click(indexers.querySelector('button') as HTMLButtonElement);
    fireEvent.change(screen.getByLabelText('Name'), { target: { value: 'Prowlarr' } });
    fireEvent.change(screen.getByLabelText('URL'), {
      target: { value: 'http://prowlarr:9696/1/' },
    });
    fireEvent.change(screen.getByLabelText('API key'), { target: { value: 'k' } });
    fireEvent.click(screen.getByRole('button', { name: 'Save' }));
    await waitFor(() =>
      expect(fetch.mock.calls.some(([r]) => (r as Request).method === 'POST')).toBe(true),
    );
    const post = fetch.mock.calls.find(([r]) => (r as Request).method === 'POST')?.[0] as Request;
    expect(await post.json()).toEqual({
      kind: 'indexer',
      name: 'Prowlarr',
      enabled: true,
      priority: 25,
      settings: { implementation: 'torznab', url: 'http://prowlarr:9696/1/', api_key: 'k' },
    });
  });

  it('reorders formats in the quality profile', async () => {
    mockApi({
      'GET /api/v1/providers': { body: [] },
      'GET /api/v1/settings/quality': { body: quality },
    });
    renderWithQuery(<SettingsPage />);
    fireEvent.click(await screen.findByRole('button', { name: 'Move MP3 320 up' }));
    const items = screen.getByRole('region', { name: 'Quality profile' }).querySelectorAll('li');
    expect(items[0]).toHaveTextContent('1. MP3 320');
  });
});
