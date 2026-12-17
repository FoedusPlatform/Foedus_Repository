import {
  INestApplication,
  ValidationPipe,
} from '@nestjs/common';

import { Test } from '@nestjs/testing';
import { randomUUID } from 'node:crypto';

import request from 'supertest';
import cookieParser from 'cookie-parser';

import { GlobalExceptionFilter } from '../src/shared/filters/http-exception.filter';

describe('Auth rate limiting (E2E)', () => {
  let app: INestApplication;

  const origin = 'http://localhost:5173';

  beforeAll(async () => {
    process.env.NODE_ENV = 'test';
    process.env.DB_NAME = 'agendaDB';
    process.env.DB_SYNCHRONIZE = 'true';
    process.env.COOKIE_SECURE = 'false';
    process.env.FRONTEND_ORIGIN = origin;

    process.env.JWT_ACCESS_SECRET ??=
      'foedus-e2e-test-secret-only-2026-123456';

    const { AppModule } =
      await import('../src/app.module');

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
  });

  afterAll(async () => {
    if (app) {
      await app.close();
    }
  });

  it(
    'rechaza el intento número once con HTTP 429',
    async () => {
      const email =
        `hu03-rate-limit-${randomUUID()}@example.com`;

      for (let attempt = 0; attempt < 10; attempt++) {
        await request(app.getHttpServer())
          .post('/api/v1/auth/login')
          .set('Origin', origin)
          .send({
            email,
            password: 'FoedusTest2026!',
          })
          .expect(401);
      }

      const response = await request(
        app.getHttpServer(),
      )
        .post('/api/v1/auth/login')
        .set('Origin', origin)
        .send({
          email,
          password: 'FoedusTest2026!',
        })
        .expect(429);

      expect(response.body.statusCode).toBe(429);

      expect(
        response.headers['set-cookie'],
      ).toBeUndefined();
    },
    30_000,
  );
});