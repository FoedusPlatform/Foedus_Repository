const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || '/api/v1').replace(/\/+$/, '');

interface ApiErrorResponse {
  statusCode: number;
  code: string;
  message: string | string[];
  details?: unknown;
}

export class ApiError extends Error {
  readonly statusCode: number;
  readonly code: string;
  readonly details?: unknown;

  constructor(response: ApiErrorResponse) {
    super(Array.isArray(response.message) ? response.message.join('. ') : response.message);

    this.name = 'ApiError';
    this.statusCode = response.statusCode;
    this.code = response.code;
    this.details = response.details;
  }
}

export async function apiRequest<T>(path: string, options: RequestInit = {}): Promise<T> {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  const headers = new Headers(options.headers);

  headers.set('Accept', 'application/json');

  if (typeof options.body === 'string' && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  let response: Response;

  try {
    response = await fetch(`${API_BASE_URL}${normalizedPath}`, {
      ...options,
      headers,
      credentials: 'include',
    });
  } catch {
    throw new ApiError({
      statusCode: 0,
      code: 'NETWORK_ERROR',
      message: 'No fue posible conectar con el servidor.',
    });
  }

  if (!response.ok) {
    const error = (await response.json().catch(() => null)) as Partial<ApiErrorResponse> | null;

    throw new ApiError({
      statusCode: response.status,
      code: error?.code || 'REQUEST_ERROR',
      message: error?.message || 'No fue posible completar la solicitud.',
      details: error?.details,
    });
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return (await response.json()) as T;
}
