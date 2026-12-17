import { JwtService } from '@nestjs/jwt';
import { JwtTokenService } from './jwt-token.service';

describe('JwtTokenService', () => {
  let jwtService: JwtService;
  let tokenService: JwtTokenService;

  const payload = {
    sub: '550e8400-e29b-41d4-a716-446655440000',
    sid: '550e8400-e29b-41d4-a716-446655440001',
  };

  beforeEach(() => {
    jwtService = new JwtService({
      secret: 'foedus-unit-test-secret-only-2026',
    });

    tokenService = new JwtTokenService(jwtService);
  });

  it('genera y verifica un access token válido', async () => {
    const token =
      await tokenService.signAccessToken(payload);

    const result =
      await tokenService.verifyAccessToken(token);

    expect(result).toEqual(payload);
  });

  it('genera un access token con duración de 15 minutos', async () => {
    const token =
      await tokenService.signAccessToken(payload);

    const decoded = jwtService.decode<{
      iat: number;
      exp: number;
    }>(token);

    expect(decoded.exp - decoded.iat).toBe(900);
  });

  it('rechaza un token inválido', async () => {
    await expect(
      tokenService.verifyAccessToken('invalid-token'),
    ).rejects.toThrow();
  });

  it('rechaza un token expirado', async () => {
    const token = await jwtService.signAsync(payload, {
      algorithm: 'HS256',
      expiresIn: -1,
    });

    await expect(
      tokenService.verifyAccessToken(token),
    ).rejects.toThrow();
  });

  it('rechaza un token firmado con otro secreto', async () => {
    const otherJwtService = new JwtService({
      secret: 'another-test-secret-not-used-in-production',
    });

    const token = await otherJwtService.signAsync(
      payload,
      {
        algorithm: 'HS256',
        expiresIn: 900,
      },
    );

    await expect(
      tokenService.verifyAccessToken(token),
    ).rejects.toThrow();
  });

  it('rechaza un token sin identificador de sesión', async () => {
    const token = await jwtService.signAsync(
      {
        sub: payload.sub,
      },
      {
        algorithm: 'HS256',
        expiresIn: 900,
      },
    );

    await expect(
      tokenService.verifyAccessToken(token),
    ).rejects.toThrow();
  });

  it('genera refresh tokens diferentes', () => {
    const first = tokenService.generateRefreshToken();
    const second = tokenService.generateRefreshToken();

    expect(first).not.toBe(second);
    expect(first).toHaveLength(43);
    expect(second).toHaveLength(43);
  });

  it('genera hashes SHA-256 de 64 caracteres', () => {
    const token = tokenService.generateRefreshToken();
    const hash = tokenService.hashRefreshToken(token);

    expect(hash).toMatch(/^[a-f0-9]{64}$/);
    expect(hash).not.toBe(token);
  });

  it('genera el mismo hash para el mismo refresh token', () => {
    const token = tokenService.generateRefreshToken();

    expect(
      tokenService.hashRefreshToken(token),
    ).toBe(
      tokenService.hashRefreshToken(token),
    );
  });
});