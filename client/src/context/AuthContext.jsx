// Holds the logged-in user and shares it with every component.
import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import * as authApi from '../api/auth.api.js';
import { onSessionExpired, TOKEN_KEY } from '../api/client.js';

const AuthContext = createContext(null);

/** Provides the session to its children and restores it when the page loads. */
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  // Only wait for the API if there is a saved session to restore.
  const [isLoading, setIsLoading] = useState(() => localStorage.getItem(TOKEN_KEY) !== null);

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    setUser(null);
  }, []);

  useEffect(() => {
    onSessionExpired(logout);
    if (localStorage.getItem(TOKEN_KEY) === null) return;

    authApi
      .getMe()
      .then((data) => setUser(data.user))
      .catch((error) => toast.error(error.message, { id: 'session' }))
      .finally(() => setIsLoading(false));
  }, [logout]);

  function startSession({ user: newUser, token }) {
    localStorage.setItem(TOKEN_KEY, token);
    setUser(newUser);
  }

  const login = async (credentials) => startSession(await authApi.login(credentials));
  const register = async (details) => startSession(await authApi.register(details));

  return <AuthContext value={{ user, isLoading, login, register, logout }}>{children}</AuthContext>;
}

/**
 * Gives a component the current session.
 * @returns {{ user: object | null, isLoading: boolean, login: Function, register: Function, logout: Function }}
 */
export function useAuth() {
  return useContext(AuthContext);
}
