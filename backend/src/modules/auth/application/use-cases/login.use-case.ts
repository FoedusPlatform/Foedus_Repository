import { UserRepository } from '../../domain/repositories/user.repository';
import { SessionRepository } from '../../domain/repositories/session.repository';
import { InvalidCredentialsError } from '../../domain/errors/auth.errors';

import { PasswordHasher } from '../ports/password-hasher.port';
import { TokenService } from '../ports/token-service.port';
import { CurrentUser } from '../types/current-user.type';

import {
  DUMMY_PASSWORD_HASH,
  REFRESH_TOKEN_TTL_MS,
} from '../constants/auth.constants';

export interface LoginInput {
  email: string;
  password: string;
}

export interface LoginResult {
  user: CurrentUser;
  accessToken: string;
  refreshToken: string;
}

export class LoginUseCase {
  constructor(
    private readonly userRepository: UserRepository,
    private readonly sessionRepository: SessionRepository,
    private readonly passwordHasher: PasswordHasher,
    private readonly tokenService: TokenService,
  ) {}

  async execute(input: LoginInput): Promise<LoginResult> {
    const email = input.email.trim().toLowerCase();

    const user =
      await this.userRepository.findByEmail(email);

    const passwordHash =
      user?.passwordHash ?? DUMMY_PASSWORD_HASH;

    const passwordMatches =
      await this.passwordHasher.compare(
        input.password,
        passwordHash,
      );

    if (!user || !passwordMatches) {
      throw new InvalidCredentialsError();
    }

    const refreshToken =
      this.tokenService.generateRefreshToken();

    const refreshHash =
      this.tokenService.hashRefreshToken(refreshToken);

    const expiresAt = new Date(
      Date.now() + REFRESH_TOKEN_TTL_MS,
    );

    const session =
      await this.sessionRepository.create({
        userId: user.id,
        refreshHash,
        expiresAt,
      });

    const accessToken =
      await this.tokenService.signAccessToken({
        sub: user.id,
        sid: session.id,
      });

    return {
      user: {
        id: user.id,
        email: user.email,
      },
      accessToken,
      refreshToken,
    };
  }
}