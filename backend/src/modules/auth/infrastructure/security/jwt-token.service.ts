import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { createHash, randomBytes } from 'node:crypto';
import { isUUID } from 'class-validator';

import type {
  AccessTokenPayload,
  TokenService,
} from '../../application/ports/token-service.port';
import { ACCESS_TOKEN_TTL_SECONDS } from '../../application/constants/auth.constants';
import { InvalidSessionError } from '../../domain/errors/auth.errors';

@Injectable()
export class JwtTokenService implements TokenService {
  constructor(private readonly jwtService: JwtService) {}

  async signAccessToken(payload: AccessTokenPayload): Promise<string> {
    return this.jwtService.signAsync(
      {
        sub: payload.sub,
        sid: payload.sid,
      },
      {
        algorithm: 'HS256',
        expiresIn: ACCESS_TOKEN_TTL_SECONDS,
      },
    );
  }

  async verifyAccessToken(token: string): Promise<AccessTokenPayload> {
    const payload = await this.jwtService.verifyAsync<Record<string, unknown>>(
      token,
      { algorithms: ['HS256'] },
    );

    const isPayloadInvalid =
      typeof payload.sub !== 'string' ||
      typeof payload.sid !== 'string' ||
      typeof payload.exp !== 'number' ||
      !isUUID(payload.sub) ||
      !isUUID(payload.sid);

    if (isPayloadInvalid) {
      throw new InvalidSessionError();
    }

    return {
      sub: payload.sub,
      sid: payload.sid,
    } as AccessTokenPayload;
  }

  generateRefreshToken(): string {
    return randomBytes(32).toString('base64url');
  }

  hashRefreshToken(token: string): string {
    return createHash('sha256').update(token).digest('hex');
  }
}
