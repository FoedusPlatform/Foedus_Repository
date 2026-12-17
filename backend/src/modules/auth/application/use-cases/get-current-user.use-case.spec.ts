import { GetCurrentUserUseCase } from './get-current-user.use-case';

import { UserRepository } from '../../domain/repositories/user.repository';
import { SessionRepository } from '../../domain/repositories/session.repository';
import { TokenService } from '../ports/token-service.port';

import { InvalidSessionError } from '../../domain/errors/auth.errors';

import { User } from '../../domain/entities/user.entity';
import { Session } from '../../domain/entities/session.entity';

describe('GetCurrentUserUseCase', () => {
  let useCase: GetCurrentUserUseCase;

  let userRepository: jest.Mocked<UserRepository>;
  let sessionRepository: jest.Mocked<SessionRepository>;
  let tokenService: jest.Mocked<TokenService>;

  const now = new Date('2026-12-17T12:00:00.000Z');

  const user: User = {
    id: '550e8400-e29b-41d4-a716-446655440000',
    email: 'usuario@example.com',
    passwordHash: 'hashed-password',
    createdAt: now,
  };

  const session: Session = {
    id: '550e8400-e29b-41d4-a716-446655440001',
    userId: user.id,
    refreshHash: 'hashed-refresh-token',
    expiresAt: new Date(
      now.getTime() + 60_000,
    ),
    revokedAt: null,
  };

  beforeEach(() => {
    jest.useFakeTimers();
    jest.setSystemTime(now);

    userRepository = {
      findByEmail: jest.fn(),
      findById: jest.fn(),
      create: jest.fn(),
    };

    sessionRepository = {
      create: jest.fn(),
      findById: jest.fn(),
    };

    tokenService = {
      signAccessToken: jest.fn(),
      verifyAccessToken: jest.fn(),
      generateRefreshToken: jest.fn(),
      hashRefreshToken: jest.fn(),
    };

    tokenService.verifyAccessToken.mockResolvedValue({
      sub: user.id,
      sid: session.id,
    });

    sessionRepository.findById.mockResolvedValue(session);

    userRepository.findById.mockResolvedValue(user);

    useCase = new GetCurrentUserUseCase(
      userRepository,
      sessionRepository,
      tokenService,
    );
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('retorna la identidad pública de un usuario autenticado', async () => {
    const result = await useCase.execute(
      'valid-access-token',
    );

    expect(result).toEqual({
      id: user.id,
      email: user.email,
    });

    expect(
      tokenService.verifyAccessToken,
    ).toHaveBeenCalledWith('valid-access-token');

    expect(
      sessionRepository.findById,
    ).toHaveBeenCalledWith(session.id);

    expect(result).not.toHaveProperty('passwordHash');
  });

  it('rechaza una petición sin access token', async () => {
    await expect(
      useCase.execute(''),
    ).rejects.toBeInstanceOf(InvalidSessionError);

    expect(
      tokenService.verifyAccessToken,
    ).not.toHaveBeenCalled();
  });

  it('rechaza un access token inválido o expirado', async () => {
    tokenService.verifyAccessToken.mockRejectedValue(
      new Error('Invalid token'),
    );

    await expect(
      useCase.execute('invalid-token'),
    ).rejects.toBeInstanceOf(InvalidSessionError);

    expect(
      sessionRepository.findById,
    ).not.toHaveBeenCalled();
  });

  it('rechaza una sesión inexistente', async () => {
    sessionRepository.findById.mockResolvedValue(null);

    await expect(
      useCase.execute('valid-access-token'),
    ).rejects.toBeInstanceOf(InvalidSessionError);
  });

  it('rechaza una sesión revocada', async () => {
    sessionRepository.findById.mockResolvedValue({
      ...session,
      revokedAt: now,
    });

    await expect(
      useCase.execute('valid-access-token'),
    ).rejects.toBeInstanceOf(InvalidSessionError);
  });

  it('rechaza una sesión expirada', async () => {
    sessionRepository.findById.mockResolvedValue({
      ...session,
      expiresAt: new Date(now.getTime() - 1000),
    });

    await expect(
      useCase.execute('valid-access-token'),
    ).rejects.toBeInstanceOf(InvalidSessionError);
  });

  it('rechaza una sesión que pertenece a otro usuario', async () => {
    sessionRepository.findById.mockResolvedValue({
      ...session,
      userId: '550e8400-e29b-41d4-a716-446655440099',
    });

    await expect(
      useCase.execute('valid-access-token'),
    ).rejects.toBeInstanceOf(InvalidSessionError);

    expect(
      userRepository.findById,
    ).not.toHaveBeenCalled();
  });

  it('rechaza una sesión cuyo usuario ya no existe', async () => {
    userRepository.findById.mockResolvedValue(null);

    await expect(
      useCase.execute('valid-access-token'),
    ).rejects.toBeInstanceOf(InvalidSessionError);
  });
});