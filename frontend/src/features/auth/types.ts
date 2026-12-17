export interface RegisterRequest {
  email: string;
  password: string;
}

export interface RegisterResponse {
  id: string;
  email: string;
  createdAt: string;
}

export interface RegisterFormValues {
  email: string;
  password: string;
  confirmPassword: string;
}

export type RegisterFormErrors = Partial<
  Record<keyof RegisterFormValues, string>
>;

// HU-03 — Autenticación

export interface LoginRequest {
  email: string;
  password: string;
}

export interface CurrentUser {
  id: string;
  email: string;
}

export type LoginResponse = CurrentUser;

export type LoginFormValues = LoginRequest;

export type LoginFormErrors = Partial<
  Record<keyof LoginFormValues, string>
>;

export type AuthStatus =
  | 'loading'
  | 'authenticated'
  | 'unauthenticated'
  | 'error';

export interface AuthContextValue {
  user: CurrentUser | null;
  status: AuthStatus;
  error: string | null;

  login(data: LoginRequest): Promise<void>;

  restoreSession(): Promise<void>;
}