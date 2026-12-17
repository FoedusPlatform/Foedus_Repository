import 'reflect-metadata';

import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import helmet from 'helmet';

import { AppModule } from './app.module.js';
import { GlobalExceptionFilter } from './shared/filters/http-exception.filter';

import cookieParser from 'cookie-parser';

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule);
  const config = app.get(ConfigService);
  app.use(cookieParser());

  app.setGlobalPrefix('api/v1');
  app.use(helmet());

  app.enableCors({
    origin: config.getOrThrow<string>('FRONTEND_ORIGIN'), //here we define the exactly frontend oirigin if its other one it won't work
    credentials: true,
  });

  app.useGlobalPipes(new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
  }));

  app.useGlobalFilters(new GlobalExceptionFilter());

  if (config.get<string>('NODE_ENV') !== 'production') {
    const swaggerConfig = new DocumentBuilder().setTitle('API de agendamiento').setDescription('Plataforma multiempresa de agendamiento').setVersion('1.0').addCookieAuth('accessToken', { type: 'apiKey', in: 'cookie' }, 'access_token').build();
    const document = SwaggerModule.createDocument(app, swaggerConfig);

    SwaggerModule.setup('api/docs', app, document);
  }

  const port = config.getOrThrow<number>('PORT');

  await app.listen(port, '0.0.0.0', () => {
    console.log(`Servidor escuchando en http://localhost:${port}`);
  });
}

void bootstrap();
