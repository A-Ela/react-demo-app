import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderApp } from '../test/renderApp';
import { ApiError } from '../services/errors';
import { users } from '../test/fixtures';

jest.mock('../services/api', () => ({ getUsers: jest.fn(), getUser: jest.fn() }));
import { getUser } from '../services/api';

describe('DetailPage', () => {
  test('shows loading, then the full details of the selected user', async () => {
    getUser.mockResolvedValue(users[0]);
    renderApp({ route: '/users/1', loggedIn: true });

    expect(screen.getByRole('status')).toHaveTextContent(/loading/i);
    expect(await screen.findByRole('heading', { name: 'Leanne Graham' })).toBeInTheDocument();

    expect(screen.getByText('Sincere@april.biz')).toBeInTheDocument();
    expect(screen.getByText('1-770-736-8031')).toBeInTheDocument();
    expect(screen.getByText('Gwenborough')).toBeInTheDocument();
    expect(screen.getByText('Romaguera-Crona')).toBeInTheDocument();
    expect(getUser).toHaveBeenCalledWith('1', expect.any(Object));
  });

  test('shows an error with retry when the request fails', async () => {
    getUser.mockRejectedValueOnce(new ApiError(404)).mockResolvedValueOnce(users[2]);
    renderApp({ route: '/users/999', loggedIn: true });

    const user = userEvent.setup();
    expect(await screen.findByRole('alert')).toHaveTextContent(/couldn’t find that user/i);
    await user.click(screen.getByRole('button', { name: /try again/i }));
    expect(await screen.findByRole('heading', { name: 'Clementine Bauch' })).toBeInTheDocument();
  });

  test('back link is available while loading and on error', async () => {
    getUser.mockRejectedValue(new ApiError(500));
    renderApp({ route: '/users/1', loggedIn: true });
    expect(screen.getByRole('link', { name: /back to users/i })).toBeInTheDocument();
    await screen.findByRole('alert');
    expect(screen.getByRole('link', { name: /back to users/i })).toBeInTheDocument();
  });

  test('redirects to login when not authenticated', () => {
    renderApp({ route: '/users/1' });
    expect(screen.getByRole('heading', { name: /log in/i })).toBeInTheDocument();
    expect(getUser).not.toHaveBeenCalled();
  });
});

describe('DetailPage – extra cases', () => {
  test('shows every detail section with its fields', async () => {
    getUser.mockResolvedValue(users[0]);
    renderApp({ route: '/users/1', loggedIn: true });
    await screen.findByRole('heading', { name: 'Leanne Graham' });

    ['Contact', 'Address', 'Company'].forEach((name) =>
      expect(screen.getByRole('heading', { name })).toBeInTheDocument()
    );
    expect(screen.getByText('@Bret')).toBeInTheDocument();
    expect(screen.getByText('hildegard.org')).toBeInTheDocument();
    expect(screen.getByText('Kulas Light, Apt. 556')).toBeInTheDocument();
    expect(screen.getByText('92998-3874')).toBeInTheDocument();
    expect(screen.getByText('Multi-layered client-server neural-net')).toBeInTheDocument();
  });

  test('the loading indicator disappears once data arrives', async () => {
    getUser.mockResolvedValue(users[1]);
    renderApp({ route: '/users/2', loggedIn: true });
    await screen.findByRole('heading', { name: 'Ervin Howell' });
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });

  test('details are hidden while an error is shown', async () => {
    getUser.mockRejectedValue(new ApiError(404));
    renderApp({ route: '/users/999', loggedIn: true });
    await screen.findByRole('alert');
    expect(screen.queryByRole('article')).not.toBeInTheDocument();
  });

  test('the back link points to the main page', async () => {
    getUser.mockResolvedValue(users[0]);
    renderApp({ route: '/users/1', loggedIn: true });
    await screen.findByRole('heading', { name: 'Leanne Graham' });
    expect(screen.getByRole('link', { name: /back to users/i })).toHaveAttribute('href', '/users');
  });
});

describe('DetailPage – usability additions', () => {
  test('contact details are actionable links', async () => {
    getUser.mockResolvedValue(users[0]);
    renderApp({ route: '/users/1', loggedIn: true });
    await screen.findByRole('heading', { name: 'Leanne Graham' });

    expect(screen.getByRole('link', { name: 'Sincere@april.biz' })).toHaveAttribute('href', 'mailto:Sincere@april.biz');
    expect(screen.getByRole('link', { name: '1-770-736-8031' })).toHaveAttribute('href', 'tel:17707368031');
    const site = screen.getByRole('link', { name: /hildegard\.org/ });
    expect(site).toHaveAttribute('href', 'https://hildegard.org');
    expect(site).toHaveAttribute('rel', expect.stringContaining('noopener'));
    expect(site).toHaveAccessibleName(/opens in a new tab/i);
  });

  test('a phone extension is not dialled as part of the number', async () => {
    getUser.mockResolvedValue({ ...users[0], phone: '1-770-736-8031 x56442' });
    renderApp({ route: '/users/1', loggedIn: true });
    expect(await screen.findByRole('link', { name: /1-770-736-8031 x56442/ })).toHaveAttribute('href', 'tel:17707368031');
  });

  test('the tab title follows the loaded user', async () => {
    getUser.mockResolvedValue(users[1]);
    renderApp({ route: '/users/2', loggedIn: true });
    await screen.findByRole('heading', { name: 'Ervin Howell' });
    expect(document.title).toBe('Ervin Howell · React Demo App');
  });

  test('a 500 from the server shows a plain-language message', async () => {
    getUser.mockRejectedValue(new ApiError(500));
    renderApp({ route: '/users/1', loggedIn: true });
    expect(await screen.findByRole('alert')).toHaveTextContent(/server had a problem/i);
  });

  test('a website that already has a scheme is not prefixed twice', async () => {
    getUser.mockResolvedValue({ ...users[0], website: 'https://example.org' });
    renderApp({ route: '/users/1', loggedIn: true });
    expect(await screen.findByRole('link', { name: /example\.org/ })).toHaveAttribute('href', 'https://example.org');
  });
});
