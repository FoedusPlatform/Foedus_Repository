import {
  INestApplication,
  ValidationPipe,
} from '@nestjs/common';

import { GlobalExceptionFilter } from '../src/shared/filters/http-exception.filter';

import { Test } from '@nestjs/testing';
import { DataSource } from 'typeorm';
import { randomUUID, createHash } from 'node:crypto';

import request from 'supertest';
import cookieParser from 'cookie-parser';

import { UserOrmEntity } from '../src/modules/auth/infrastructure/persistence/entities/user.orm-entity';
import { SessionOrmEntity } from '../src/modules/auth/infrastructure/persistence/entities/session.orm-entity';

// Añadir aquí el import de GlobalExceptionFilter
// utilizando la ruta de auth.e2e-spec.ts.

describe('Auth sessions (E2E)', () => {
  let app: INestApplication;
  let dataSource: DataSource;

  const origin = 'http://localhost:5173';

  const email = `hu03-${randomUUID()}@example.com`;
  const password = 'FoedusTest2026!';

  let userId: string;

  beforeAll(async () => {
    process.env.NODE_ENV = 'test';
    process.env.DB_NAME = 'agendaDB';
    process.env.DB_SYNCHRONIZE = 'true';
    process.env.COOKIE_SECURE = 'false';
    process.env.FRONTEND_ORIGIN = origin;

    process.env.JWT_ACCESS_SECRET ??=
      'foedus-e2e-test-secret-only-2026-123456';

    const { AppModule } = await import('../src/app.module');

    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleRef.createNestApplication();

    app.setGlobalPrefix('api/v1');

    app.use(cookieParser());

    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );

    app.useGlobalFilters(
      new GlobalExceptionFilter(),
    );

    await app.init();

    dataSource = app.get(DataSource);

    const response = await request(app.getHttpServer())
      .post('/api/v1/auth/register')
      .send({
        email,
        password,
      })
      .expect(201);

    userId = response.body.id as string;
  });

  afterAll(async () => {
    try {
      if (dataSource?.isInitialized && userId) {
        await dataSource
          .getRepository(SessionOrmEntity)
          .delete({ userId });

        await dataSource
          .getRepository(UserOrmEntity)
          .delete({ id: userId, email });
      }
    } finally {
      if (app) {
        await app.close();
      }
    }
  });

  function login() {
    return request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .set('Origin', origin)
      .send({
        email,
        password,
      });
  }

  function getCookies(response: {
    headers: Record<string, unknown>;
  }): string[] {
    const cookies = response.headers['set-cookie'];

    if (!Array.isArray(cookies)) {
      throw new Error('No se recibieron cookies');
    }

    return cookies as string[];
  }

  function getCookie(
    cookies: string[],
    name: string,
  ): string {
    const cookie = cookies.find((value) =>
      value.startsWith(`${name}=`),
    );

    if (!cookie) {
      throw new Error(`Cookie ${name} no encontrada`);
    }

    return cookie;
  }

  it('inicia sesión y establece cookies HttpOnly', async () => {
    const response = await login().expect(200);

    expect(response.body).toEqual({
      id: userId,
      email,
    });

    expect(response.body).not.toHaveProperty('accessToken');
    expect(response.body).not.toHaveProperty('refreshToken');
    expect(response.body).not.toHaveProperty('passwordHash');

    const cookies = getCookies(response);

    const accessCookie = getCookie(
      cookies,
      'access_token',
    );

    const refreshCookie = getCookie(
      cookies,
      'refresh_token',
    );

    expect(accessCookie).toContain('HttpOnly');
    expect(accessCookie).toContain('SameSite=Lax');
    expect(accessCookie).toContain('Path=/;');
    expect(accessCookie).toContain('Max-Age=900');

    expect(refreshCookie).toContain('HttpOnly');
    expect(refreshCookie).toContain('SameSite=Lax');
    expect(refreshCookie).toContain('Path=/api/v1/auth');
    expect(refreshCookie).toContain('Max-Age=604800');

    expect(response.headers['cache-control']).toBe(
      'no-store',
    );
  });

  it('persiste únicamente el hash del refresh token', async () => {
    const response = await login().expect(200);

    const refreshCookie = getCookie(
      getCookies(response),
      'refresh_token',
    );

    const refreshToken = refreshCookie
      .split(';')[0]
      .slice('refresh_token='.length);

    const expectedHash = createHash('sha256')
      .update(refreshToken)
      .digest('hex');

    const session = await dataSource
      .getRepository(SessionOrmEntity)
      .createQueryBuilder('session')
      .addSelect('session.refreshHash')
      .where('session.userId = :userId', { userId })
      .andWhere('session.refreshHash = :hash', {
        hash: expectedHash,
      })
      .getOne();

    expect(session).not.toBeNull();
    expect(session?.refreshHash).toBe(expectedHash);
    expect(session?.refreshHash).not.toBe(refreshToken);
    expect(session?.revokedAt).toBeNull();

    expect(
      session?.expiresAt.getTime(),
    ).toBeGreaterThan(Date.now());
  });

  it('rechaza credenciales incorrectas sin crear sesiones', async () => {
    const repository =
      dataSource.getRepository(SessionOrmEntity);

    const before = await repository.countBy({ userId });

    const response = await request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .set('Origin', origin)
      .send({
        email,
        password: 'Incorrecta123!',
      })
      .expect(401);

    expect(response.body.code).toBe(
      'INVALID_CREDENTIALS',
    );

    expect(response.headers['set-cookie']).toBeUndefined();

    const after = await repository.countBy({ userId });

    expect(after).toBe(before);
  });

  it('rechaza un usuario inexistente con el mismo error', async () => {
    const response = await request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .set('Origin', origin)
      .send({
        email: `${randomUUID()}@example.com`,
        password,
      })
      .expect(401);

    expect(response.body.code).toBe(
      'INVALID_CREDENTIALS',
    );

    expect(response.body.message).toBe(
      'Correo o contraseña incorrectos',
    );
  });

  it('rechaza datos adicionales no permitidos', async () => {
    await request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .set('Origin', origin)
      .send({
        email,
        password,
        role: 'admin',
      })
      .expect(400);
  });

  it('rechaza peticiones de un origen no permitido', async () => {
    const response = await request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .set('Origin', 'https://invalid.example.com')
      .send({
        email,
        password,
      })
      .expect(403);

    expect(response.body.code).toBe('INVALID_ORIGIN');
  });

  it('obtiene el usuario mediante la cookie de acceso', async () => {
    const response = await login().expect(200);

    const accessCookie = getCookie(
      getCookies(response),
      'access_token',
    ).split(';')[0];

    const me = await request(app.getHttpServer())
      .get('/api/v1/auth/me')
      .set('Cookie', accessCookie)
      .expect(200);

    expect(me.body).toEqual({
      id: userId,
      email,
    });
  });

  it('rechaza una consulta sin autenticación', async () => {
    const response = await request(app.getHttpServer())
      .get('/api/v1/auth/me')
      .expect(401);

    expect(response.body.code).toBe('INVALID_SESSION');
  });

  it('rechaza una cookie con un token inválido', async () => {
    await request(app.getHttpServer())
      .get('/api/v1/auth/me')
      .set('Cookie', 'access_token=invalid-token')
      .expect(401);
  });

  it('rechaza una sesión revocada en PostgreSQL', async () => {
    const response = await login().expect(200);

    const accessCookie = getCookie(
      getCookies(response),
      'access_token',
    ).split(';')[0];

    const refreshToken = getCookie(
      getCookies(response),
      'refresh_token',
    )
      .split(';')[0]
      .slice('refresh_token='.length);

    const refreshHash = createHash('sha256')
      .update(refreshToken)
      .digest('hex');

    await dataSource
      .getRepository(SessionOrmEntity)
      .update(
        { userId, refreshHash },
        { revokedAt: new Date() },
      );

    await request(app.getHttpServer())
      .get('/api/v1/auth/me')
      .set('Cookie', accessCookie)
      .expect(401);
  });
});