import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderApp } from './test/renderApp';
import { users } from './test/fixtures';
import { DEMO_PHONE, DEMO_PHONE_DISPLAY } from './utils/validators';

jest.mock('./services/api', () => ({ getUsers: jest.fn(), getUser: jest.fn() }));
import { getUser, getUsers } from './services/api';

beforeEach(() => {
  getUsers.mockResolvedValue(users);
  getUser.mockImplementation((id) => Promise.resolve(users.find((u) => String(u.id) === String(id))));
});

describe('routing and route protection', () => {
  test.each(['/', '/users', '/users/1', '/anything/else'])(
    'logged-out visitor at %s lands on the login page',
    (route) => {
      renderApp({ route });
      expect(screen.getByRole('heading', { name: /log in/i })).toBeInTheDocument();
    }
  );

  test.each(['/', '/does/not/exist'])('logged-in user at %s lands on the main page', async (route) => {
    renderApp({ route, loggedIn: true });
    expect(await screen.findByRole('heading', { name: /users/i })).toBeInTheDocument();
  });

  test('a persisted session is honoured on first render (refresh)', async () => {
    renderApp({ route: '/users/2', loggedIn: true });
    expect(await screen.findByRole('heading', { name: 'Ervin Howell' })).toBeInTheDocument();
  });

  test('protected pages show the header with the logged-in number', async () => {
    renderApp({ route: '/users', loggedIn: true });
    await screen.findByText('Leanne Graham');
    expect(screen.getByText(DEMO_PHONE_DISPLAY)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /log out/i })).toBeInTheDocument();
  });

  test('the login page has no header or logout button', () => {
    renderApp({ route: '/login' });
    expect(screen.queryByRole('button', { name: /log out/i })).not.toBeInTheDocument();
  });

  test('after logging out, protected URLs are blocked again', async () => {
    renderApp({ route: '/users', loggedIn: true });
    await screen.findByText('Leanne Graham');
    await userEvent.click(screen.getByRole('button', { name: /log out/i }));
    expect(screen.getByRole('heading', { name: /log in/i })).toBeInTheDocument();
    expect(screen.queryByText('Leanne Graham')).not.toBeInTheDocument();
  });
});

describe('end-to-end user journey', () => {
  test('login → search → open detail → back → logout', async () => {
    const user = userEvent.setup();
    renderApp({ route: '/' });

    // login
    await user.type(screen.getByLabelText(/phone number/i), DEMO_PHONE);
    await user.click(screen.getByRole('button', { name: /log in/i }));
    expect(await screen.findByText('Leanne Graham')).toBeInTheDocument();

    // search
    await user.type(screen.getByRole('searchbox'), 'ervin');
    expect(screen.getAllByRole('listitem')).toHaveLength(1);

    // detail
    await user.click(screen.getByRole('link', { name: /ervin howell/i }));
    expect(await screen.findByRole('heading', { name: 'Ervin Howell' })).toBeInTheDocument();
    expect(screen.getByText('Deckow-Crist')).toBeInTheDocument();

    // back (list is re-fetched and the search box is reset)
    await user.click(screen.getByRole('link', { name: /back to users/i }));
    expect(await screen.findByText('Leanne Graham')).toBeInTheDocument();
    expect(screen.getAllByRole('listitem')).toHaveLength(3);

    // logout
    await user.click(screen.getByRole('button', { name: /log out/i }));
    expect(screen.getByRole('heading', { name: /log in/i })).toBeInTheDocument();
  });
});
