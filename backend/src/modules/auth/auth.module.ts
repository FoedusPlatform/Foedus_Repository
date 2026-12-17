import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ThrottlerModule } from '@nestjs/throttler';

import {
  USER_REPOSITORY,
  type UserRepository,
} from './domain/repositories/user.repository';
import {
  SESSION_REPOSITORY,
  type SessionRepository,
} from './domain/repositories/session.repository';

import {
  PASSWORD_HASHER,
  type PasswordHasher,
} from './application/ports/password-hasher.port';
import {
  TOKEN_SERVICE,
  type TokenService,
} from './application/ports/token-service.port';
import { RegisterUserUseCase } from './application/use-cases/register-user.use-case';
import { LoginUseCase } from './application/use-cases/login.use-case';
import { GetCurrentUserUseCase } from './application/use-cases/get-current-user.use-case';

import { UserOrmEntity } from './infrastructure/persistence/entities/user.orm-entity';
import { SessionOrmEntity } from './infrastructure/persistence/entities/session.orm-entity';
import { TypeOrmUserRepository } from './infrastructure/persistence/repositories/typeorm-user.repository';
import { TypeOrmSessionRepository } from './infrastructure/persistence/repositories/typeorm-session.repository';
import { BcryptPasswordHasher } from './infrastructure/security/bcrypt-password-hasher';
import { JwtTokenService } from './infrastructure/security/jwt-token.service';

import { AuthController } from './presentation/controllers/auth.controller';
import { AuthCookieService } from './presentation/services/auth-cookie.service';
import { LoginOriginGuard } from './presentation/guards/login-origin.guard';

@Module({
  imports: [
    TypeOrmModule.forFeature([UserOrmEntity, SessionOrmEntity]),
    JwtModule.registerAsync({
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        secret: configService.getOrThrow<string>('JWT_ACCESS_SECRET'),
      }),
    }),
    ThrottlerModule.forRoot([
      {
        name: 'default',
        ttl: 60_000,
        limit: 10,
      },
    ]),
  ],

  controllers: [AuthController],

  providers: [
    // Puertos -> Adaptadores (Infraestructura)
    {
      provide: USER_REPOSITORY,
      useClass: TypeOrmUserRepository,
    },
    {
      provide: SESSION_REPOSITORY,
      useClass: TypeOrmSessionRepository,
    },
    {
      provide: PASSWORD_HASHER,
      useClass: BcryptPasswordHasher,
    },
    {
      provide: TOKEN_SERVICE,
      useClass: JwtTokenService,
    },

    // Casos de uso (Aplicación)
    {
      provide: RegisterUserUseCase,
      inject: [USER_REPOSITORY, PASSWORD_HASHER],
      useFactory: (
        userRepository: UserRepository,
        passwordHasher: PasswordHasher,
      ) => new RegisterUserUseCase(userRepository, passwordHasher),
    },
    {
      provide: LoginUseCase,
      inject: [
        USER_REPOSITORY,
        SESSION_REPOSITORY,
        PASSWORD_HASHER,
        TOKEN_SERVICE,
      ],
      useFactory: (
        userRepository: UserRepository,
        sessionRepository: SessionRepository,
        passwordHasher: PasswordHasher,
        tokenService: TokenService,
      ) =>
        new LoginUseCase(
          userRepository,
          sessionRepository,
          passwordHasher,
          tokenService,
        ),
    },
    {
      provide: GetCurrentUserUseCase,
      inject: [USER_REPOSITORY, SESSION_REPOSITORY, TOKEN_SERVICE],
      useFactory: (
        userRepository: UserRepository,
        sessionRepository: SessionRepository,
        tokenService: TokenService,
      ) =>
        new GetCurrentUserUseCase(
          userRepository,
          sessionRepository,
          tokenService,
        ),
    },

    // Servicios y Guards (Presentación)
    AuthCookieService,
    LoginOriginGuard,
  ],
})
export class AuthModule {}
