import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { validateRequestsSearch } from '@/routes/requests';
import { StatusBadge } from './status-badge';

describe('StatusBadge', () => {
  it('renders a human label', () => {
    render(<StatusBadge status="needs_review" />);
    expect(screen.getByText('Needs review')).toBeInTheDocument();
  });
});

describe('validateRequestsSearch', () => {
  it('accepts known filters only', () => {
    expect(validateRequestsSearch({ status: 'failed' })).toEqual({ status: 'failed' });
    expect(validateRequestsSearch({ status: 'bogus' })).toEqual({});
  });
});
