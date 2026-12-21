import { fireEvent, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { mockApi, renderWithRouter } from '@/test/render';
import { LibraryPage } from './library';

const album = {
  release_mbid: 'r1',
  release_group_mbid: 'rg1',
  title: 'Test Pressing',
  artist_credit: 'The Fixtures',
  year: '2020',
  track_count: 3,
  file_count: 2,
  size_bytes: 40_000_000,
  cover_url: '/cover.jpg',
};

describe('LibraryPage', () => {
  it('lists albums with completeness and shows unmatched files', async () => {
    mockApi({
      'GET /api/v1/library/albums': { body: [album] },
      'GET /api/v1/library/unmatched': {
        body: [
          {
            id: 1,
            path: '/music/x/mystery.flac',
            relative_path: 'x/mystery.flac',
            format: 'flac',
            size_bytes: 1000,
            duration_ms: null,
          },
        ],
      },
    });
    await renderWithRouter(<LibraryPage />);
    expect(await screen.findByText('Test Pressing')).toBeInTheDocument();
    expect(screen.getByText(/2\/3 tracks/)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('tab', { name: 'Unmatched files' }));
    expect(await screen.findByText('x/mystery.flac')).toBeInTheDocument();
  });

  it('points to settings when empty', async () => {
    mockApi({ 'GET /api/v1/library/albums': { body: [] } });
    await renderWithRouter(<LibraryPage />);
    expect(await screen.findByText(/Your library is empty/)).toBeInTheDocument();
  });
});
