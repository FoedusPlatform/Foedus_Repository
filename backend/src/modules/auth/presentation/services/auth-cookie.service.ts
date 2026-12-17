import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { CookieOptions, Request, Response } from 'express';

import {
  ACCESS_TOKEN_TTL_MS,
  REFRESH_TOKEN_TTL_MS,
} from '../../application/constants/auth.constants';

@Injectable()
export class AuthCookieService {
  private readonly accessCookieName = 'access_token';
  private readonly refreshCookieName = 'refresh_token';

  constructor(
    private readonly configService: ConfigService,
  ) {}

  private getBaseOptions(): CookieOptions {
    const isProduction =
      this.configService.get<string>('NODE_ENV') ===
      'production';

    return {
      httpOnly: true,
      secure:
        isProduction ||
        this.configService.get<boolean>(
          'COOKIE_SECURE',
          false,
        ),
      sameSite: 'lax',
    };
  }

  setAuthCookies(
    response: Response,
    accessToken: string,
    refreshToken: string,
  ): void {
    response.cookie(
      this.accessCookieName,
      accessToken,
      {
        ...this.getBaseOptions(),
        path: '/',
        maxAge: ACCESS_TOKEN_TTL_MS,
      },
    );

    response.cookie(
      this.refreshCookieName,
      refreshToken,
      {
        ...this.getBaseOptions(),
        path: '/api/v1/auth',
        maxAge: REFRESH_TOKEN_TTL_MS,
      },
    );
  }

  getAccessToken(request: Request): string {
    const cookies = request.cookies as
      | Record<string, unknown>
      | undefined;

    const token = cookies?.[this.accessCookieName];

    return typeof token === 'string' ? token : '';
  }
}