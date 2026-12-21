import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { SystemPage } from '@/routes/system';
import { ApiVersionBanner } from './api-version-banner';

function mockStatus(apiVersion: string) {
  vi.spyOn(globalThis, 'fetch').mockResolvedValue(
    Response.json({ version: '1.2.3', api_version: apiVersion, database: 'sqlite' }),
  );
}

function renderWithQuery(ui: React.ReactNode) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(<QueryClientProvider client={client}>{ui}</QueryClientProvider>);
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
