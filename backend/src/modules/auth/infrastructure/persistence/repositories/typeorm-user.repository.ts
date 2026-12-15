import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { QueryFailedError, Repository } from 'typeorm';

import { NewUser, User } from '../../../domain/entities/user.entity';
import { UserRepository, DuplicateEmailError } from '../../../domain/repositories/user.repository';
import { UserOrmEntity } from '../entities/user.orm-entity';

@Injectable()
export class TypeOrmUserRepository implements UserRepository {
  constructor(@InjectRepository(UserOrmEntity) private readonly repository: Repository<UserOrmEntity>) {}

  async findByEmail(email: string): Promise<User | null> {
    const user = await this.repository.createQueryBuilder('user').addSelect('user.passwordHash').where('user.email = :email', { email }).getOne();

    return user ? this.toDomain(user) : null;
  }

  async findById(id: string): Promise<User | null> {
    const user = await this.repository.createQueryBuilder('user').addSelect('user.passwordHash').where('user.id = :id', { id }).getOne();

    return user ? this.toDomain(user) : null;
  }

  async create(input: NewUser): Promise<User> {

    try {
      const entity = this.repository.create({
        email: input.email,
        passwordHash: input.passwordHash,
      });

      const savedUser = await this.repository.save(entity);

      return this.toDomain(savedUser);

    } catch (error: unknown) {
      if (error instanceof QueryFailedError) {
        const driverError = error.driverError as { code?: string; constraint?: string };

        if (driverError.code === '23505' && driverError.constraint === 'UQ_users_email') {
          throw new DuplicateEmailError();
        }
      }

      throw error;
    }
  }
  
  //method adapter to convert the orm entity to domain entity, the backend use all the time in its logic the domain structure.
  private toDomain(entity: UserOrmEntity): User {
    return {
      id: entity.id,
      email: entity.email,
      passwordHash: entity.passwordHash,
      createdAt: entity.createdAt,
    };
  }
}
