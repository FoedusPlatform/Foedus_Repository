import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { Request } from 'express';

@Injectable()
export class LoginOriginGuard implements CanActivate {
  constructor(private readonly configService: ConfigService) {}

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<Request>();
    const origin = request.get('origin');

    const frontendOrigin =
      this.configService.getOrThrow<string>('FRONTEND_ORIGIN');
    const isProduction =
      this.configService.get<string>('NODE_ENV') === 'production';
    const port = this.configService.get<number>('PORT', 3000);

    const allowedOrigins = new Set([frontendOrigin]);

    if (!isProduction) {
      allowedOrigins.add(`http://localhost:${port}`);
      allowedOrigins.add(`http://127.0.0.1:${port}`);
    }

    if (!origin || !allowedOrigins.has(origin)) {
      throw new ForbiddenException({
        code: 'INVALID_ORIGIN',
        message: 'Origen de la petición no permitido',
      });
    }

    return true;
  }
}
