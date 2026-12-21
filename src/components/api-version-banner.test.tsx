import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { SystemPage } from '@/routes/system';
import { mockApi, renderWithQuery } from '@/test/render';
import { ApiVersionBanner } from './api-version-banner';

function mockStatus(apiVersion: string) {
  mockApi({
    'GET /api/v1/system/status': {
      body: { version: '1.2.3', api_version: apiVersion, database: 'sqlite' },
    },
  });
}

describe('ApiVersionBanner', () => {
  it('stays hidden when versions match', async () => {
    mockStatus('v1');
    renderWithQuery(
      <>
        <ApiVersionBanner />
        <SystemPage />
      </>,
    );
    expect(await screen.findByText('1.2.3')).toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('warns on a mismatched backend', async () => {
    mockStatus('v2');
    renderWithQuery(<ApiVersionBanner />);
    expect(await screen.findByRole('alert')).toHaveTextContent('expects API v1');
  });
});
