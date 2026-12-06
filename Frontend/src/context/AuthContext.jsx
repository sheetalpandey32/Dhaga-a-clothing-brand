'use client';

import { createContext, useCallback, useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { authService } from '@/src/services/authService.js';
import { AUTH_EVENT } from '@/src/services/api.js';

export const AuthContext = createContext(null);

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

const toError = (error, fallback) =>
  new Error(error?.response?.data?.message || error?.message || fallback);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const userRef = useRef(null);
  const router = useRouter();

  useEffect(() => {
    userRef.current = user;
  }, [user]);

  // Ask the backend who is logged in (the httpOnly cookie is sent automatically)
  const refreshUser = useCallback(async () => {
    try {
      const data = await authService.getprofile();
      const u = data.user || data.data?.user || null;
      setUser(u);
      return u;
    } catch {
      setUser(null);
      return null;
    }
  }, []);

  // Restore the session on first load (also runs after the Google redirect)
  useEffect(() => {
    localStorage.removeItem('token'); // leftover from the old token setup
    refreshUser().finally(() => setLoading(false));
  }, [refreshUser]);

  // A 401 anywhere: clear the user. Only redirect if they *were* logged in,
  // so guests browsing the shop aren't bounced to /login.
  useEffect(() => {
    const handleUnauthorized = () => {
      const wasLoggedIn = !!userRef.current;
      setUser(null);
      if (wasLoggedIn) router.push('/login');
    };
    window.addEventListener(AUTH_EVENT, handleUnauthorized);
    return () => window.removeEventListener(AUTH_EVENT, handleUnauthorized);
  }, [router]);

  const goAfterLogin = (u, fallback = '/account') => {
    router.push(u?.role === 'admin' ? '/admin' : fallback);
    router.refresh();
  };

  const login = async (credentials) => {
    try {
      const data = await authService.login(credentials);
      const u = data.user || (await refreshUser());
      if (!u) throw new Error('Login failed');
      setUser(u);
      goAfterLogin(u);
      return u;
    } catch (error) {
      throw toError(error, 'Login failed');
    }
  };

  const register = async (userData) => {
    try {
      const data = await authService.signup(userData);
      const u = data.user || (await refreshUser());
      if (!u) throw new Error('Registration failed');
      setUser(u);
      goAfterLogin(u, '/');
      return u;
    } catch (error) {
      throw toError(error, 'Registration failed');
    }
  };

  // Full-page redirect to the backend, which redirects to Google
  const loginWithGoogle = () => {
    window.location.href = `${API_URL}/auth/google`;
  };

  const logout = async () => {
    try {
      await authService.logout(); // clears the httpOnly cookie on the server
    } catch {
      // ignore – still log out locally
    }
    setUser(null);
    router.push('/login');
    router.refresh();
  };

  return (
    <AuthContext.Provider
      value={{ user, loading, login, register, logout, loginWithGoogle, refreshUser }}
    >
      {children}
    </AuthContext.Provider>
  );
};