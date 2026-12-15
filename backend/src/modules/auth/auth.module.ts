import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { USER_REPOSITORY, UserRepository } from './domain/repositories/user.repository';
import { PASSWORD_HASHER, PasswordHasher } from './application/ports/password-hasher.port';
import { RegisterUserUseCase } from './application/use-cases/register-user.use-case';
import { UserOrmEntity } from './infrastructure/persistence/entities/user.orm-entity';
import { TypeOrmUserRepository } from './infrastructure/persistence/repositories/typeorm-user.repository';
import { BcryptPasswordHasher } from './infrastructure/security/bcrypt-password-hasher';
import { AuthController } from './presentation/controllers/auth.controller';

@Module({
  imports: [TypeOrmModule.forFeature([UserOrmEntity])],
  controllers: [AuthController],
  providers: [
    {
      provide: USER_REPOSITORY,
      useClass: TypeOrmUserRepository,
    },
    {
      provide: PASSWORD_HASHER,
      useClass: BcryptPasswordHasher,
    },
    {
      provide: RegisterUserUseCase,
      inject: [USER_REPOSITORY, PASSWORD_HASHER],
      useFactory: (repository: UserRepository, passwordHasher: PasswordHasher) => {
        return new RegisterUserUseCase(repository, passwordHasher);
      },
    },
  ],
})
export class AuthModule {}
