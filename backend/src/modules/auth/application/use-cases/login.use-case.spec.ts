import { LoginUseCase } from './login.use-case';

import { UserRepository } from '../../domain/repositories/user.repository';
import { SessionRepository } from '../../domain/repositories/session.repository';

import { PasswordHasher } from '../ports/password-hasher.port';
import { TokenService } from '../ports/token-service.port';

import { InvalidCredentialsError } from '../../domain/errors/auth.errors';

import { User } from '../../domain/entities/user.entity';
import { Session } from '../../domain/entities/session.entity';

import { DUMMY_PASSWORD_HASH ,REFRESH_TOKEN_TTL_MS } from '../constants/auth.constants';



describe('LoginUseCase', () => {
  let useCase: LoginUseCase;

  let userRepository: jest.Mocked<UserRepository>;
  let sessionRepository: jest.Mocked<SessionRepository>;
  let passwordHasher: jest.Mocked<PasswordHasher>;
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
      now.getTime() + REFRESH_TOKEN_TTL_MS,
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

    passwordHasher = {
      hash: jest.fn(),
      compare: jest.fn(),
    };

    tokenService = {
      signAccessToken: jest.fn(),
      verifyAccessToken: jest.fn(),
      generateRefreshToken: jest.fn(),
      hashRefreshToken: jest.fn(),
    };

    userRepository.findByEmail.mockResolvedValue(user);

    passwordHasher.compare.mockResolvedValue(true);

    tokenService.generateRefreshToken.mockReturnValue(
      'raw-refresh-token',
    );

    tokenService.hashRefreshToken.mockReturnValue(
      'hashed-refresh-token',
    );

    sessionRepository.create.mockResolvedValue(session);

    tokenService.signAccessToken.mockResolvedValue(
      'signed-access-token',
    );

    useCase = new LoginUseCase(
      userRepository,
      sessionRepository,
      passwordHasher,
      tokenService,
    );
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('autentica al usuario con credenciales correctas', async () => {
    const result = await useCase.execute({
      email: user.email,
      password: 'Password123!',
    });

    expect(result).toEqual({
      user: {
        id: user.id,
        email: user.email,
      },
      accessToken: 'signed-access-token',
      refreshToken: 'raw-refresh-token',
    });

    expect(passwordHasher.compare).toHaveBeenCalledWith(
      'Password123!',
      user.passwordHash,
    );

    expect(result.user).not.toHaveProperty('passwordHash');
  });

  it('normaliza el correo antes de buscar al usuario', async () => {
    await useCase.execute({
      email: '  USUARIO@EXAMPLE.COM  ',
      password: 'Password123!',
    });

    expect(
      userRepository.findByEmail,
    ).toHaveBeenCalledWith('usuario@example.com');
  });

  it('rechaza un usuario inexistente', async () => {
    userRepository.findByEmail.mockResolvedValue(null);

    await expect(
      useCase.execute({
        email: 'noexiste@example.com',
        password: 'Password123!',
      }),
    ).rejects.toBeInstanceOf(InvalidCredentialsError);

    expect(sessionRepository.create).not.toHaveBeenCalled();

    expect(
      tokenService.signAccessToken,
    ).not.toHaveBeenCalled();
  });

  it('rechaza una contraseña incorrecta', async () => {
    passwordHasher.compare.mockResolvedValue(false);

    await expect(
      useCase.execute({
        email: user.email,
        password: 'Incorrecta123!',
      }),
    ).rejects.toBeInstanceOf(InvalidCredentialsError);

    expect(sessionRepository.create).not.toHaveBeenCalled();

    expect(
      tokenService.generateRefreshToken,
    ).not.toHaveBeenCalled();
  });

  it('almacena el hash del refresh token y no el token original', async () => {
    await useCase.execute({
      email: user.email,
      password: 'Password123!',
    });

    expect(
      tokenService.hashRefreshToken,
    ).toHaveBeenCalledWith('raw-refresh-token');

    expect(sessionRepository.create).toHaveBeenCalledWith({
      userId: user.id,
      refreshHash: 'hashed-refresh-token',
      expiresAt: session.expiresAt,
    });
  });

  it('establece una expiración de siete días', async () => {
    await useCase.execute({
      email: user.email,
      password: 'Password123!',
    });

    expect(sessionRepository.create).toHaveBeenCalledWith(
      expect.objectContaining({
        expiresAt: new Date(
          now.getTime() + 7 * 24 * 60 * 60 * 1000,
        ),
      }),
    );
  });

  it('firma el access token con el usuario y la sesión', async () => {
    await useCase.execute({
      email: user.email,
      password: 'Password123!',
    });

    expect(
      tokenService.signAccessToken,
    ).toHaveBeenCalledWith({
      sub: user.id,
      sid: session.id,
    });
  });

  it('realiza una comparación bcrypt incluso cuando el usuario no existe', async () => {
    userRepository.findByEmail.mockResolvedValue(null);

    passwordHasher.compare.mockResolvedValue(false);

    await expect(
        useCase.execute({
        email: 'noexiste@example.com',
        password: 'Password123!',
        }),
    ).rejects.toBeInstanceOf(InvalidCredentialsError);

    expect(passwordHasher.compare).toHaveBeenCalledWith(
        'Password123!',
        DUMMY_PASSWORD_HASH,
    );

    expect(
        sessionRepository.create,
    ).not.toHaveBeenCalled();
  });
});