import { render } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import App from '../App';
import { AUTH_STORAGE_KEY, AuthProvider } from '../context/AuthContext';
import { DEMO_PHONE_DISPLAY } from '../utils/validators';

/** Renders the full app at `route`, optionally starting logged in. */
export function renderApp({ route = '/', loggedIn = false } = {}) {
  if (loggedIn) window.localStorage.setItem(AUTH_STORAGE_KEY, DEMO_PHONE_DISPLAY);

  return render(
    <MemoryRouter initialEntries={[route]} future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <AuthProvider>
        <App />
      </AuthProvider>
    </MemoryRouter>
  );
}
