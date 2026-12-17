
import { randomUUID } from 'node:crypto';

import {
  INestApplication,
  ValidationPipe,
} from '@nestjs/common';

import { Test } from '@nestjs/testing';
import { DataSource } from 'typeorm';
import request from 'supertest';
import * as bcrypt from 'bcryptjs';

import { GlobalExceptionFilter } from '../src/shared/filters/http-exception.filter';

describe('Auth register (E2E)', () => {
  let app: INestApplication;
  let dataSource: DataSource;

  const emails: string[] = [];

  const password = 'EjemploSeguro2026!';
  const testDatabaseName = 'agendaDB';

  function newEmail(): string {
    const email = `${randomUUID()}@example.com`;
    emails.push(email);
    return email;
  }

  beforeAll(async () => {
    process.env.NODE_ENV = 'test';
    process.env.DB_NAME = testDatabaseName;
    process.env.DB_SYNCHRONIZE = 'true';
    process.env.JWT_ACCESS_SECRET ??= 'foedus-e2e-test-secret-only-2026-123456';
    process.env.COOKIE_SECURE = 'false';
    process.env.FRONTEND_ORIGIN ??= 'http://localhost:5173';

    const { AppModule } = await import('../src/app.module');

    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleRef.createNestApplication();

    app.setGlobalPrefix('api/v1');

    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );

    app.useGlobalFilters(new GlobalExceptionFilter());

    await app.init();

    dataSource = app.get(DataSource);
  });

  afterAll(async () => {
    if (dataSource?.isInitialized && emails.length > 0) {
      await dataSource.query(
        'DELETE FROM users WHERE email = ANY($1::text[])',
        [emails],
      );
    }

    if (app) {
      await app.close();
    }
  });

  it('registra y almacena un hash válido', async () => {
    const email = newEmail();

    const response = await request(app.getHttpServer())
      .post('/api/v1/auth/register')
      .send({ email, password })
      .expect(201);

    expect(response.body.email).toBe(email);
    expect(response.body.id).toBeDefined();
    expect(response.body).not.toHaveProperty('passwordHash');
    expect(response.body).not.toHaveProperty('password');

    const rows = await dataSource.query(
      'SELECT password_hash FROM users WHERE email = $1',
      [email],
    ) as Array<{ password_hash: string }>;

    expect(rows).toHaveLength(1);

    expect(
      await bcrypt.compare(
        password,
        rows[0].password_hash,
      ),
    ).toBe(true);
  });

  it('rechaza correos duplicados', async () => {
    const email = newEmail();

    await request(app.getHttpServer())
      .post('/api/v1/auth/register')
      .send({ email, password })
      .expect(201);

    await request(app.getHttpServer())
      .post('/api/v1/auth/register')
      .send({
        email: email.toUpperCase(),
        password,
      })
      .expect(409);
  });

  it('rechaza correos inválidos', async () => {
    await request(app.getHttpServer())
      .post('/api/v1/auth/register')
      .send({
        email: 'invalid-email',
        password,
      })
      .expect(400);
  });

  it('rechaza contraseñas cortas', async () => {
    await request(app.getHttpServer())
      .post('/api/v1/auth/register')
      .send({
        email: newEmail(),
        password: '123',
      })
      .expect(400);
  });

  it('rechaza permisos empresariales enviados por el cliente', async () => {
    await request(app.getHttpServer())
      .post('/api/v1/auth/register')
      .send({
        email: newEmail(),
        password,
        role: 'ADMIN',
      })
      .expect(400);
  });

  it('solo permite un registro concurrente por correo', async () => {
    const email = newEmail();

    const responses = await Promise.all([
      request(app.getHttpServer())
        .post('/api/v1/auth/register')
        .send({ email, password }),

      request(app.getHttpServer())
        .post('/api/v1/auth/register')
        .send({ email, password }),
    ]);

    expect(
      responses.map((response) => response.status).sort(),
    ).toEqual([201, 409]);
  });
});
