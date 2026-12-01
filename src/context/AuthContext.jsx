import { createContext, useCallback, useContext, useMemo, useState } from 'react';

export const AUTH_STORAGE_KEY = 'auth_phone';

const AuthContext = createContext(null);

// localStorage can throw (private mode, blocked storage), so every access is guarded.
function readStoredPhone() {
  try {
    return window.localStorage.getItem(AUTH_STORAGE_KEY);
  } catch {
    return null;
  }
}

/**
 * Holds the login state. The phone number is the only thing stored, which is
 * acceptable for this mock login; a real app would keep a token instead.
 */
export function AuthProvider({ children }) {
  const [phone, setPhone] = useState(readStoredPhone);

  const login = useCallback((value) => {
    try {
      window.localStorage.setItem(AUTH_STORAGE_KEY, value);
    } catch {
      /* storage unavailable – keep the session in memory only */
    }
    setPhone(value);
  }, []);

  const logout = useCallback(() => {
    try {
      window.localStorage.removeItem(AUTH_STORAGE_KEY);
    } catch {
      /* ignore */
    }
    setPhone(null);
  }, []);

  const value = useMemo(
    () => ({ phone, isAuthenticated: Boolean(phone), login, logout }),
    [phone, login, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside <AuthProvider>');
  return context;
}
