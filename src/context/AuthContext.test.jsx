import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AUTH_STORAGE_KEY, AuthProvider, useAuth } from './AuthContext';

function Probe() {
  const { phone, isAuthenticated, login, logout } = useAuth();
  return (
    <div>
      <p data-testid="status">{isAuthenticated ? 'in' : 'out'}</p>
      <p data-testid="phone">{phone ?? 'none'}</p>
      <button onClick={() => login('+254712345678')}>login</button>
      <button onClick={logout}>logout</button>
    </div>
  );
}

const setup = () =>
  render(
    <AuthProvider>
      <Probe />
    </AuthProvider>
  );

afterEach(() => jest.restoreAllMocks());

describe('AuthContext', () => {
  test('starts logged out when storage is empty', () => {
    setup();
    expect(screen.getByTestId('status')).toHaveTextContent('out');
  });

  test('restores a saved session from localStorage', () => {
    window.localStorage.setItem(AUTH_STORAGE_KEY, '+254712345678');
    setup();
    expect(screen.getByTestId('status')).toHaveTextContent('in');
    expect(screen.getByTestId('phone')).toHaveTextContent('+254712345678');
  });

  test('login updates state and persists to localStorage', async () => {
    setup();
    await userEvent.click(screen.getByRole('button', { name: 'login' }));
    expect(screen.getByTestId('status')).toHaveTextContent('in');
    expect(window.localStorage.getItem(AUTH_STORAGE_KEY)).toBe('+254712345678');
  });

  test('logout clears state and storage', async () => {
    window.localStorage.setItem(AUTH_STORAGE_KEY, '+254712345678');
    setup();
    await userEvent.click(screen.getByRole('button', { name: 'logout' }));
    expect(screen.getByTestId('status')).toHaveTextContent('out');
    expect(window.localStorage.getItem(AUTH_STORAGE_KEY)).toBeNull();
  });

  test('useAuth throws outside the provider', () => {
    jest.spyOn(console, 'error').mockImplementation(() => {});
    expect(() => render(<Probe />)).toThrow(/AuthProvider/);
  });

  describe('when localStorage is unavailable', () => {
    test('reading fails → starts logged out', () => {
      jest.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
        throw new Error('denied');
      });
      setup();
      expect(screen.getByTestId('status')).toHaveTextContent('out');
    });

    test('writing fails → login still works in memory', async () => {
      jest.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
        throw new Error('denied');
      });
      setup();
      await userEvent.click(screen.getByRole('button', { name: 'login' }));
      expect(screen.getByTestId('status')).toHaveTextContent('in');
    });

    test('removing fails → logout still works in memory', async () => {
      window.localStorage.setItem(AUTH_STORAGE_KEY, '+254712345678');
      jest.spyOn(Storage.prototype, 'removeItem').mockImplementation(() => {
        throw new Error('denied');
      });
      setup();
      await userEvent.click(screen.getByRole('button', { name: 'logout' }));
      expect(screen.getByTestId('status')).toHaveTextContent('out');
    });
  });
});
