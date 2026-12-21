import { fireEvent, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { formatBytes } from '@/lib/bytes';
import { mockApi, renderWithQuery } from '@/test/render';
import { ActivityPage } from './activity';

const download = {
  id: 7,
  request_id: 3,
  request_title: 'Test Pressing',
  artist_credit: 'The Fixtures',
  client: 'qbittorrent',
  title: 'The Fixtures - Test Pressing (2020) [FLAC]',
  status: 'downloading',
  progress: 42,
  size_bytes: 61_000_000,
  track_mbid: null,
  error: null,
  created_at: Date.now(),
  updated_at: Date.now(),
};

vi.mock('@tanstack/react-router', () => ({
  Link: ({ children }: { children: React.ReactNode }) => <a href="/x">{children}</a>,
}));

describe('ActivityPage', () => {
  it('shows progress and pauses a download', async () => {
    const fetch = mockApi({
      'GET /api/v1/downloads': { body: [download] },
      'POST /api/v1/downloads/7/pause': { status: 204 },
    });
    renderWithQuery(<ActivityPage />);
    expect(await screen.findByText(download.title)).toBeInTheDocument();
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '42');
    expect(screen.getByText(/61 MB/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Pause' }));
    await waitFor(() =>
      expect(
        fetch.mock.calls.some(([r]) => (r as Request).url.endsWith('/downloads/7/pause')),
      ).toBe(true),
    );
  });

  it('formats sizes', () => {
    expect(formatBytes(999)).toBe('999 B');
    expect(formatBytes(1_500_000)).toBe('1.5 MB');
    expect(formatBytes(61_000_000)).toBe('61 MB');
    expect(formatBytes(null)).toBe('');
  });
});
