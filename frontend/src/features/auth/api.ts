import { apiRequest } from '../../lib/api';
import type { RegisterRequest, RegisterResponse } from './types';

export function registerUser(data: RegisterRequest): Promise<RegisterResponse> {
  return apiRequest<RegisterResponse>('/auth/register', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}
