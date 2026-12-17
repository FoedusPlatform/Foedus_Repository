import { ConfigService } from '@nestjs/config';
import type { Request, Response } from 'express';

import { AuthCookieService } from './auth-cookie.service';

describe('AuthCookieService', () => {
  function createService(
    environment: string,
    cookieSecure: boolean,
  ): AuthCookieService {
    const configService = new ConfigService({
      NODE_ENV: environment,
      COOKIE_SECURE: cookieSecure,
    });

    return new AuthCookieService(configService);
  }

  function createResponse() {
    const cookie = jest.fn();

    const response = {
      cookie,
    } as unknown as Response;

    return {
      response,
      cookie,
    };
  }

  it('configura correctamente las cookies en desarrollo', () => {
    const service = createService(
      'development',
      false,
    );

    const { response, cookie } = createResponse();

    service.setAuthCookies(
      response,
      'test-access-token',
      'test-refresh-token',
    );

    expect(cookie).toHaveBeenCalledTimes(2);

    expect(cookie).toHaveBeenCalledWith(
      'access_token',
      'test-access-token',
      {
        httpOnly: true,
        secure: false,
        sameSite: 'lax',
        path: '/',
        maxAge: 900_000,
      },
    );

    expect(cookie).toHaveBeenCalledWith(
      'refresh_token',
      'test-refresh-token',
      {
        httpOnly: true,
        secure: false,
        sameSite: 'lax',
        path: '/api/v1/auth',
        maxAge: 604_800_000,
      },
    );
  });

  it('fuerza cookies Secure en producción', () => {
    const service = createService(
      'production',
      false,
    );

    const { response, cookie } = createResponse();

    service.setAuthCookies(
      response,
      'test-access-token',
      'test-refresh-token',
    );

    expect(cookie).toHaveBeenCalledTimes(2);

    expect(cookie).toHaveBeenCalledWith(
      'access_token',
      'test-access-token',
      expect.objectContaining({
        httpOnly: true,
        secure: true,
        sameSite: 'lax',
      }),
    );

    expect(cookie).toHaveBeenCalledWith(
      'refresh_token',
      'test-refresh-token',
      expect.objectContaining({
        httpOnly: true,
        secure: true,
        sameSite: 'lax',
      }),
    );
  });

  it('permite activar Secure explícitamente en desarrollo', () => {
    const service = createService(
      'development',
      true,
    );

    const { response, cookie } = createResponse();

    service.setAuthCookies(
      response,
      'test-access-token',
      'test-refresh-token',
    );

    expect(cookie).toHaveBeenCalledTimes(2);

    for (const call of cookie.mock.calls) {
      expect(call[2]).toEqual(
        expect.objectContaining({
          secure: true,
        }),
      );
    }
  });

  it('recupera el access token de las cookies', () => {
    const service = createService(
      'development',
      false,
    );

    const request = {
      cookies: {
        access_token: 'test-access-token',
      },
    } as unknown as Request;

    expect(
      service.getAccessToken(request),
    ).toBe('test-access-token');
  });

  it('retorna un string vacío cuando no existen cookies', () => {
    const service = createService(
      'development',
      false,
    );

    const request = {} as Request;

    expect(
      service.getAccessToken(request),
    ).toBe('');
  });

  it('rechaza valores de cookie que no sean strings', () => {
    const service = createService(
      'development',
      false,
    );

    const request = {
      cookies: {
        access_token: 123,
      },
    } as unknown as Request;

    expect(
      service.getAccessToken(request),
    ).toBe('');
  });
});