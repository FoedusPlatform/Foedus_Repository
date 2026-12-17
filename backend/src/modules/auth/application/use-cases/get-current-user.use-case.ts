import type { UserRepository } from '../../domain/repositories/user.repository';
import type { SessionRepository } from '../../domain/repositories/session.repository';
import { InvalidSessionError } from '../../domain/errors/auth.errors';
import type {
  AccessTokenPayload,
  TokenService,
} from '../ports/token-service.port';
import type { CurrentUser } from '../types/current-user.type';

export class GetCurrentUserUseCase {
  constructor(
    private readonly userRepository: UserRepository,
    private readonly sessionRepository: SessionRepository,
    private readonly tokenService: TokenService,
  ) {}

  async execute(accessToken: string): Promise<CurrentUser> {
    if (!accessToken) {
      throw new InvalidSessionError();
    }

    let payload: AccessTokenPayload;

    try {
      payload = await this.tokenService.verifyAccessToken(accessToken);
    } catch {
      throw new InvalidSessionError();
    }

    const session = await this.sessionRepository.findById(payload.sid);

    const isSessionInvalid =
      !session || session.userId !== payload.sub || session.revokedAt !== null || session.expiresAt.getTime() <= Date.now();

    if (isSessionInvalid) {
      throw new InvalidSessionError();
    }

    const user = await this.userRepository.findById(payload.sub);

    if (!user) {
      throw new InvalidSessionError();
    }

    return {
      id: user.id,
      email: user.email,
    };
  }
}
