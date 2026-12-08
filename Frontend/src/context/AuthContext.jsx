'use client';

import { createContext, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { authService } from '@/src/services/authService.js';
import { AUTH_EVENT, getErrorMessage } from '@/src/services/api.js';

export const AuthContext = createContext(null);

const homeFor = (user) => (user?.role === 'admin' ? '/admin' : '/account');

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const userRef = useRef(null);
  const router = useRouter();

  useEffect(() => {
    userRef.current = user;
  }, [user]);

  // Ask the API who is logged in (the httpOnly cookie is sent automatically).
  const refreshUser = useCallback(async () => {
    try {
      const data = await authService.getProfile();
      setUser(data.user ?? null);
      return data.user ?? null;
    } catch {
      setUser(null);
      return null;
    }
  }, []);

  // Restore the session on first load (also runs after the Google redirect).
  useEffect(() => {
    localStorage.removeItem('token'); // leftover from the old localStorage-token setup
    let cancelled = false;
    authService
      .getProfile()
      .then((data) => !cancelled && setUser(data.user ?? null))
      .catch(() => !cancelled && setUser(null))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, []);

  // A 401 on any request: clear the user. Only redirect if they *were* logged in,
  // so guests browsing the shop aren't bounced to /login.
  useEffect(() => {
    const handleUnauthorized = () => {
      const wasLoggedIn = !!userRef.current;
      setUser(null);
      if (wasLoggedIn) router.push('/login?error=session_expired');
    };
    window.addEventListener(AUTH_EVENT, handleUnauthorized);
    return () => window.removeEventListener(AUTH_EVENT, handleUnauthorized);
  }, [router]);

  const login = useCallback(
    async (credentials, redirectTo) => {
      try {
        const { user: u } = await authService.login(credentials);
        setUser(u);
        router.replace(redirectTo || homeFor(u));
        return u;
      } catch (error) {
        throw new Error(getErrorMessage(error, 'Login failed'));
      }
    },
    [router]
  );

  const register = useCallback(
    async (userData, redirectTo) => {
      try {
        const { user: u } = await authService.signup(userData);
        setUser(u);
        router.replace(redirectTo || homeFor(u));
        return u;
      } catch (error) {
        throw new Error(getErrorMessage(error, 'Registration failed'));
      }
    },
    [router]
  );

  const loginWithGoogle = useCallback(() => {
    window.location.assign(authService.googleLoginUrl());
  }, []);

  const logout = useCallback(async () => {
    try {
      await authService.logout(); // clears the httpOnly cookie on the server
    } catch {
      // still log out locally
    }
    setUser(null);
    router.replace('/login');
  }, [router]);

  const value = useMemo(
    () => ({
      user,
      loading,
      isAuthenticated: !!user,
      isAdmin: user?.role === 'admin',
      login,
      register,
      logout,
      loginWithGoogle,
      refreshUser,
    }),
    [user, loading, login, register, logout, loginWithGoogle, refreshUser]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
