import { fireEvent, screen, waitFor } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { mockApi, renderWithQuery } from '@/test/render';
import { SystemPage } from './system';

describe('SystemPage', () => {
  it('shows health issues, tasks and runs one now', async () => {
    const fetchSpy = mockApi({
      'GET /api/v1/system/status': {
        body: { version: '1.0.0', api_version: 'v1', database: 'sqlite' },
      },
      'GET /api/v1/system/jobs': { body: [] },
      'GET /api/v1/system/health': {
        body: [{ source: 'root_folder', severity: 'warning', message: 'No library root folder' }],
      },
      'GET /api/v1/system/tasks': {
        body: [{ name: 'backup', interval_ms: 86_400_000, last_run_at: null }],
      },
      'GET /api/v1/system/backups': { body: [] },
      'POST /api/v1/system/tasks/backup': { status: 202 },
    });
    renderWithQuery(<SystemPage />);
    expect(await screen.findByText('No library root folder')).toBeInTheDocument();
    expect(screen.getByText('every 24 h')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Run now' }));
    await waitFor(() =>
      expect(
        fetchSpy.mock.calls.some(([input]) => input instanceof Request && input.method === 'POST'),
      ).toBe(true),
    );
  });
});
