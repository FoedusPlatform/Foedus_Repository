import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import {
  NewSession,
  Session,
} from '../../../domain/entities/session.entity';

import { SessionRepository } from '../../../domain/repositories/session.repository';
import { SessionOrmEntity } from '../entities/session.orm-entity';

@Injectable()
export class TypeOrmSessionRepository
  implements SessionRepository
{
  constructor(
    @InjectRepository(SessionOrmEntity)
    private readonly repository: Repository<SessionOrmEntity>,
  ) {}

  async create(input: NewSession): Promise<Session> {
    const entity = this.repository.create({
      userId: input.userId,
      refreshHash: input.refreshHash,
      expiresAt: input.expiresAt,
      revokedAt: null,
    });

    const saved = await this.repository.save(entity);

    return this.toDomain(saved);
  }

  async findById(id: string): Promise<Session | null> {
    const entity = await this.repository
      .createQueryBuilder('session')
      .addSelect('session.refreshHash')
      .where('session.id = :id', { id })
      .getOne();

    return entity ? this.toDomain(entity) : null;
  }

  private toDomain(entity: SessionOrmEntity): Session {
    return {
      id: entity.id,
      userId: entity.userId,
      refreshHash: entity.refreshHash,
      expiresAt: entity.expiresAt,
      revokedAt: entity.revokedAt,
    };
  }
}