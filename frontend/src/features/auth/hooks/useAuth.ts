import { useContext } from 'react';

import { AuthContext } from '../context/AuthContext';

import type {
  AuthContextValue,
} from '../types';

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);

  if (context === undefined) {
    throw new Error(
      'useAuth debe utilizarse dentro de AuthProvider.',
    );
  }

  return context;
}