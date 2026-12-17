import { apiRequest } from '../../lib/api';

import type {
  RegisterRequest,
  RegisterResponse,
  LoginRequest,
  LoginResponse,
  CurrentUser,
} from './types';

export function registerUser(
  data: RegisterRequest,
): Promise<RegisterResponse> {
  return apiRequest<RegisterResponse>(
    '/auth/register',
    {
      method: 'POST',
      body: JSON.stringify(data),
    },
  );
}

export function loginUser(
  data: LoginRequest,
): Promise<LoginResponse> {
  return apiRequest<LoginResponse>(
    '/auth/login',
    {
      method: 'POST',
      body: JSON.stringify(data),
    },
  );
}

export function getCurrentUser(
  signal?: AbortSignal,
): Promise<CurrentUser> {
  return apiRequest<CurrentUser>(
    '/auth/me',
    {
      method: 'GET',
      signal,
    },
  );
}