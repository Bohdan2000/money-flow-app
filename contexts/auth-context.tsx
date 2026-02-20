import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import type { User } from '@/lib/api';
import { login as apiLogin, register as apiRegister, setAuthBridge } from '@/lib/api';
import * as storage from '@/lib/storage';

type AuthState = {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  isRestored: boolean;
};

type AuthContextValue = AuthState & {
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, name?: string) => Promise<void>;
  logout: () => Promise<void>;
  isAuthenticated: boolean;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const tokenRef = useRef<string | null>(null);
  const [state, setState] = useState<AuthState>({
    user: null,
    token: null,
    isLoading: true,
    isRestored: false,
  });

  const logout = useCallback(async () => {
    await storage.clearStoredAuth();
    tokenRef.current = null;
    setState({
      user: null,
      token: null,
      isLoading: false,
      isRestored: true,
    });
  }, []);

  useEffect(() => {
    setAuthBridge({
      getToken: () => tokenRef.current,
      getRefreshToken: () => storage.getStoredRefreshToken(),
      setTokens: async (accessToken, refreshToken) => {
        const user = await storage.getStoredUser();
        const userJson = user ? JSON.stringify(user) : '{}';
        await storage.setStoredAuth(accessToken, refreshToken, userJson);
        tokenRef.current = accessToken;
        setState((prev) => ({ ...prev, token: accessToken }));
      },
      logout,
    });
    return () => setAuthBridge(null);
  }, [logout]);

  useEffect(() => {
    tokenRef.current = state.token;
  }, [state.token]);

  const restoreSession = useCallback(async () => {
    try {
      const [token, user] = await Promise.all([
        storage.getStoredToken(),
        storage.getStoredUser(),
      ]);
      tokenRef.current = token;
      setState({
        user: user ?? null,
        token,
        isLoading: false,
        isRestored: true,
      });
    } catch {
      setState((s) => ({ ...s, isLoading: false, isRestored: true }));
    }
  }, []);

  useEffect(() => {
    restoreSession();
  }, [restoreSession]);

  const login = useCallback(async (email: string, password: string) => {
    const res = await apiLogin(email, password);
    await storage.setStoredAuth(
      res.accessToken,
      res.refreshToken,
      JSON.stringify(res.user)
    );
    tokenRef.current = res.accessToken;
    setState({
      user: res.user,
      token: res.accessToken,
      isLoading: false,
      isRestored: true,
    });
  }, []);

  const register = useCallback(
    async (email: string, password: string, name?: string) => {
      const res = await apiRegister(email, password, name);
      await storage.setStoredAuth(
        res.accessToken,
        res.refreshToken,
        JSON.stringify(res.user)
      );
      tokenRef.current = res.accessToken;
      setState({
        user: res.user,
        token: res.accessToken,
        isLoading: false,
        isRestored: true,
      });
    },
    []
  );

  const value: AuthContextValue = {
    ...state,
    login,
    register,
    logout,
    isAuthenticated: !!state.token && !!state.user,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
