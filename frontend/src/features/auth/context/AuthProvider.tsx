import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from 'react';

import type { ReactNode } from 'react';

import { AuthContext } from './AuthContext';

import {
  getCurrentUser,
  loginUser,
} from '../api';

import { ApiError } from '../../../lib/api';

import type {
  AuthContextValue,
  AuthStatus,
  CurrentUser,
  LoginRequest,
} from '../types';

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({
  children,
}: AuthProviderProps) {
  const [user, setUser] =
    useState<CurrentUser | null>(null);

  const [status, setStatus] =
    useState<AuthStatus>('loading');

  const [error, setError] =
    useState<string | null>(null);

  const loadSession = useCallback(
    async (signal?: AbortSignal): Promise<void> => {
      setStatus('loading');
      setError(null);

      try {
        const currentUser =
          await getCurrentUser(signal);

        if (signal?.aborted) {
          return;
        }

        setUser(currentUser);
        setStatus('authenticated');
      } catch (requestError) {
        if (signal?.aborted) {
          return;
        }

        setUser(null);

        if (
          requestError instanceof ApiError &&
          requestError.statusCode === 401
        ) {
          setStatus('unauthenticated');
          return;
        }

        setError(
          requestError instanceof ApiError
            ? requestError.message
            : 'No fue posible verificar la sesión.',
        );

        setStatus('error');
      }
    },
    [],
  );

  useEffect(() => {
    const controller = new AbortController();

    void loadSession(controller.signal);

    return () => {
      controller.abort();
    };
  }, [loadSession]);

  const restoreSession = useCallback(
    async (): Promise<void> => {
      await loadSession();
    },
    [loadSession],
  );

  const login = useCallback(
    async (data: LoginRequest): Promise<void> => {
      const authenticatedUser =
        await loginUser(data);

      setUser(authenticatedUser);
      setError(null);
      setStatus('authenticated');
    },
    [],
  );

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      status,
      error,
      login,
      restoreSession,
    }),
    [
      user,
      status,
      error,
      login,
      restoreSession,
    ],
  );

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}