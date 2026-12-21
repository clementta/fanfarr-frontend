import { fireEvent, screen, waitFor } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { mockApi, renderWithQuery } from '@/test/render';
import { AuthPage } from './auth-page';

describe('AuthPage', () => {
  it('shows the server error on a failed login', async () => {
    mockApi({
      'POST /api/v1/auth/login': {
        status: 401,
        body: { status: 401, title: 'Unauthorized', detail: 'invalid username or password' },
      },
    });
    renderWithQuery(<AuthPage mode="login" />);
    fireEvent.change(screen.getByLabelText('Username'), { target: { value: 'admin' } });
    fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'wrong-password' } });
    fireEvent.click(screen.getByRole('button', { name: 'Sign in' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('invalid username or password');
  });

  it('creates the admin on setup', async () => {
    const fetch = mockApi({ 'POST /api/v1/auth/setup': { status: 204 } });
    renderWithQuery(<AuthPage mode="setup" />);
    expect(screen.getByLabelText('Username')).toHaveValue('admin');
    fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'hunter2hunter2' } });
    fireEvent.click(screen.getByRole('button', { name: 'Create account' }));
    await waitFor(() => expect(fetch).toHaveBeenCalled());
    const request = fetch.mock.calls[0]?.[0] as Request;
    expect(await request.json()).toEqual({ username: 'admin', password: 'hunter2hunter2' });
  });
});
