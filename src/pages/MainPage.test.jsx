import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderApp } from '../test/renderApp';
import { ApiError } from '../services/errors';
import { users } from '../test/fixtures';

jest.mock('../services/api', () => ({ getUsers: jest.fn(), getUser: jest.fn() }));
import { getUser, getUsers } from '../services/api';

describe('MainPage', () => {
  test('shows a loading indicator, then the list of users', async () => {
    getUsers.mockResolvedValue(users);
    renderApp({ route: '/users', loggedIn: true });

    expect(screen.getByRole('status')).toHaveTextContent(/loading/i);
    expect(await screen.findByText('Leanne Graham')).toBeInTheDocument();
    expect(screen.getAllByRole('listitem')).toHaveLength(3);
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });

  test('shows an error and retries successfully', async () => {
    getUsers.mockRejectedValueOnce(new TypeError('Failed to fetch')).mockResolvedValueOnce(users);
    renderApp({ route: '/users', loggedIn: true });

    expect(await screen.findByRole('alert')).toHaveTextContent(/couldn’t reach the server/i);
    await userEvent.click(screen.getByRole('button', { name: /try again/i }));
    expect(await screen.findByText('Ervin Howell')).toBeInTheDocument();
  });

  test('search filters the list as the user types (case-insensitive)', async () => {
    getUsers.mockResolvedValue(users);
    renderApp({ route: '/users', loggedIn: true });
    await screen.findByText('Leanne Graham');

    const user = userEvent.setup();
    const search = screen.getByRole('searchbox', { name: /search users/i });

    await user.type(search, 'CLEM');
    expect(screen.getAllByRole('listitem')).toHaveLength(1);
    expect(screen.getByText('Clementine Bauch')).toBeInTheDocument();

    await user.clear(search);
    await user.type(search, 'melissa.tv'); // matches on email
    expect(screen.getByText('Ervin Howell')).toBeInTheDocument();
    expect(screen.queryByText('Leanne Graham')).not.toBeInTheDocument();
  });

  test('shows an empty state when nothing matches', async () => {
    getUsers.mockResolvedValue(users);
    renderApp({ route: '/users', loggedIn: true });
    await screen.findByText('Leanne Graham');

    await userEvent.type(screen.getByRole('searchbox'), 'zzzz');
    expect(screen.getByText(/no users match/i)).toBeInTheDocument();
    expect(screen.queryAllByRole('listitem')).toHaveLength(0);
  });

  test('clicking a user opens the detail page and the back link returns', async () => {
    getUsers.mockResolvedValue(users);
    getUser.mockResolvedValue(users[1]);
    renderApp({ route: '/users', loggedIn: true });

    const list = await screen.findByRole('list');
    await userEvent.click(within(list).getByRole('link', { name: /ervin howell/i }));

    expect(await screen.findByRole('heading', { name: 'Ervin Howell' })).toBeInTheDocument();
    expect(getUser).toHaveBeenCalledWith('2', expect.any(Object));

    await userEvent.click(screen.getByRole('link', { name: /back to users/i }));
    expect(await screen.findByRole('heading', { name: /users/i })).toBeInTheDocument();
  });

  test('logging out returns to the login page and clears the session', async () => {
    getUsers.mockResolvedValue(users);
    renderApp({ route: '/users', loggedIn: true });
    await screen.findByText('Leanne Graham');

    await userEvent.click(screen.getByRole('button', { name: /log out/i }));
    expect(screen.getByRole('heading', { name: /log in/i })).toBeInTheDocument();
    expect(window.localStorage.getItem('auth_phone')).toBeNull();
  });
});

describe('MainPage – extra cases', () => {
  beforeEach(() => getUsers.mockResolvedValue(users));

  test('every card links to its own detail route', async () => {
    renderApp({ route: '/users', loggedIn: true });
    await screen.findByText('Leanne Graham');
    const hrefs = screen.getAllByRole('link', { name: /@/ }).map((a) => a.getAttribute('href'));
    expect(hrefs).toEqual(['/users/1', '/users/2', '/users/3']);
  });

  test('search matches on username', async () => {
    renderApp({ route: '/users', loggedIn: true });
    await screen.findByText('Leanne Graham');
    await userEvent.type(screen.getByRole('searchbox'), 'antonette');
    expect(screen.getAllByRole('listitem')).toHaveLength(1);
    expect(screen.getByText('Ervin Howell')).toBeInTheDocument();
  });

  test('search ignores leading/trailing spaces', async () => {
    renderApp({ route: '/users', loggedIn: true });
    await screen.findByText('Leanne Graham');
    await userEvent.type(screen.getByRole('searchbox'), '  bret  ');
    expect(screen.getAllByRole('listitem')).toHaveLength(1);
    expect(screen.getByText('Leanne Graham')).toBeInTheDocument();
  });

  test('a whitespace-only query shows the full list', async () => {
    renderApp({ route: '/users', loggedIn: true });
    await screen.findByText('Leanne Graham');
    await userEvent.type(screen.getByRole('searchbox'), '   ');
    expect(screen.getAllByRole('listitem')).toHaveLength(3);
  });

  test('a query matching several users keeps all of them in order', async () => {
    renderApp({ route: '/users', loggedIn: true });
    await screen.findByText('Leanne Graham');
    await userEvent.type(screen.getByRole('searchbox'), 'e'); // all three contain "e"
    expect(screen.getAllByRole('listitem')).toHaveLength(3);
  });

  test('clearing the search restores the full list', async () => {
    renderApp({ route: '/users', loggedIn: true });
    await screen.findByText('Leanne Graham');
    const user = userEvent.setup();
    await user.type(screen.getByRole('searchbox'), 'zzz');
    expect(screen.queryAllByRole('listitem')).toHaveLength(0);
    await user.clear(screen.getByRole('searchbox'));
    expect(screen.getAllByRole('listitem')).toHaveLength(3);
  });

  test('the search box stays usable while there is no match, and the empty message names the query', async () => {
    renderApp({ route: '/users', loggedIn: true });
    await screen.findByText('Leanne Graham');
    await userEvent.type(screen.getByRole('searchbox'), 'nobody');
    expect(screen.getByText('No users match “nobody”.')).toBeInTheDocument();
    expect(screen.getByRole('searchbox')).toHaveValue('nobody');
  });

  test('an empty API result shows a neutral empty message', async () => {
    getUsers.mockResolvedValue([]);
    renderApp({ route: '/users', loggedIn: true });
    expect(await screen.findByText('No users found.')).toBeInTheDocument();
  });

  test('the error state hides the list and the empty message', async () => {
    getUsers.mockRejectedValue(new ApiError(500));
    renderApp({ route: '/users', loggedIn: true });
    expect(await screen.findByRole('alert')).toHaveTextContent(/server had a problem/i);
    expect(screen.queryByRole('list')).not.toBeInTheDocument();
    expect(screen.queryByRole('searchbox')).not.toBeInTheDocument();
    expect(screen.queryByText(/no users/i)).not.toBeInTheDocument();
  });

  test('users are fetched once per visit', async () => {
    renderApp({ route: '/users', loggedIn: true });
    await screen.findByText('Leanne Graham');
    expect(getUsers).toHaveBeenCalledTimes(1);
  });
});

describe('MainPage – usability additions', () => {
  beforeEach(() => getUsers.mockResolvedValue(users));

  test('shows how many users there are, and how many match while searching', async () => {
    renderApp({ route: '/users', loggedIn: true });
    expect(await screen.findByText('3 users')).toBeInTheDocument();
    await userEvent.type(screen.getByRole('searchbox'), 'ervin');
    expect(screen.getByText('1 of 3 users')).toBeInTheDocument();
  });

  test('the result count is announced politely to screen readers', async () => {
    renderApp({ route: '/users', loggedIn: true });
    expect(await screen.findByText('3 users')).toHaveAttribute('aria-live', 'polite');
  });

  test('"Clear search" in the empty state restores the list and empties the box', async () => {
    renderApp({ route: '/users', loggedIn: true });
    await screen.findByText('Leanne Graham');
    await userEvent.type(screen.getByRole('searchbox'), 'zzz');
    await userEvent.click(screen.getByRole('button', { name: /clear search/i }));
    expect(screen.getAllByRole('listitem')).toHaveLength(3);
    expect(screen.getByRole('searchbox')).toHaveValue('');
  });

  test('no "Clear search" button when the API itself returned nothing', async () => {
    getUsers.mockResolvedValue([]);
    renderApp({ route: '/users', loggedIn: true });
    await screen.findByText('No users found.');
    expect(screen.queryByRole('button', { name: /clear search/i })).not.toBeInTheDocument();
  });

  test('sets the page title', async () => {
    renderApp({ route: '/users', loggedIn: true });
    await screen.findByText('Leanne Graham');
    expect(document.title).toBe('Users · React Demo App');
  });
});
