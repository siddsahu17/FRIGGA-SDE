// Tests who can open protected pages, using the real session code and a fake API.
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { beforeEach, expect, it, vi } from 'vitest';
import App from '../src/App.jsx';
import client, { TOKEN_KEY } from '../src/api/client.js';
import { AuthProvider } from '../src/context/AuthContext.jsx';

const user = { id: '1', name: 'Asha Rao', email: 'asha@example.com' };
const emptyStats = { total: 0, byStatus: {}, upcomingFollowUps: [] };

// Axios sends requests through its adapter, so replacing it fakes the network while the
// real interceptors still run.
const adapter = vi.fn();

const reply = (config, status, data) => {
  const response = { config, status, data, headers: {} };
  if (status < 400) return Promise.resolve(response);
  return Promise.reject(Object.assign(new Error('Request failed'), { config, response }));
};

const unauthorized = (message) => ({ success: false, error: { message, details: [] } });

function renderApp(path = '/') {
  render(
    <MemoryRouter initialEntries={[path]}>
      <AuthProvider>
        <App />
      </AuthProvider>
    </MemoryRouter>,
  );
}

beforeEach(() => {
  localStorage.clear();
  client.defaults.adapter = adapter;
});

it('redirects to the login page when logged out', () => {
  renderApp('/applications');

  expect(screen.getByRole('heading', { name: 'Log in to ApplyTrack' })).toBeInTheDocument();
});

it('restores a saved session and sends its token', async () => {
  localStorage.setItem(TOKEN_KEY, 'saved-token');
  adapter.mockImplementation((config) =>
    reply(config, 200, { success: true, data: config.url === '/auth/me' ? { user } : emptyStats }),
  );
  renderApp('/login');

  expect(await screen.findByRole('heading', { name: 'Dashboard' })).toBeInTheDocument();
  expect(adapter.mock.calls[0][0].headers.Authorization).toBe('Bearer saved-token');
});

it('logs out when the API rejects the saved token', async () => {
  localStorage.setItem(TOKEN_KEY, 'expired-token');
  adapter.mockImplementation((config) => reply(config, 401, unauthorized('Session expired')));
  renderApp('/');

  expect(await screen.findByRole('button', { name: 'Log in' })).toBeInTheDocument();
  expect(localStorage.getItem(TOKEN_KEY)).toBeNull();
});

it('keeps the session and offers a retry when the server cannot be reached', async () => {
  localStorage.setItem(TOKEN_KEY, 'saved-token');
  adapter.mockImplementation((config) =>
    Promise.reject(Object.assign(new Error('Network Error'), { config })),
  );
  renderApp('/');

  expect(await screen.findByText(/Cannot reach the server/)).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Try again' })).toBeInTheDocument();
  expect(localStorage.getItem(TOKEN_KEY)).toBe('saved-token');
});

it('logs in, then logs out again', async () => {
  adapter.mockImplementation((config) =>
    reply(config, 200, {
      success: true,
      data: config.url === '/auth/login' ? { user, token: 'new-token' } : emptyStats,
    }),
  );
  renderApp('/login');

  await userEvent.type(screen.getByLabelText('Email'), user.email);
  await userEvent.type(screen.getByLabelText('Password'), 'Password123');
  await userEvent.click(screen.getByRole('button', { name: 'Log in' }));

  expect(await screen.findByText('Asha Rao')).toBeInTheDocument();
  expect(localStorage.getItem(TOKEN_KEY)).toBe('new-token');

  await userEvent.click(screen.getByRole('button', { name: 'Log out' }));

  await waitFor(() => expect(screen.queryByText('Asha Rao')).not.toBeInTheDocument());
  expect(localStorage.getItem(TOKEN_KEY)).toBeNull();
});
