import { ArgumentsHost, Catch, ExceptionFilter, HttpException, HttpStatus, Logger } from '@nestjs/common';
import { Response } from 'express';

interface ExceptionBody {
  code?: string;
  message?: string | string[];
  details?: unknown;
}

@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(GlobalExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const response = host.switchToHttp().getResponse<Response>();

    if (!(exception instanceof HttpException)) {
      this.logger.error('Error interno no controlado');

      response.status(HttpStatus.INTERNAL_SERVER_ERROR).json({
        statusCode: 500,
        code: 'INTERNAL_SERVER_ERROR',
        message: 'Ha ocurrido un error interno',
      });

      return;
    }

    const statusCode = exception.getStatus();
    const body = exception.getResponse();

    const payload: ExceptionBody = typeof body === 'string' ? { message: body } : (body as ExceptionBody);
    const isValidationError = Array.isArray(payload.message);

    response.status(statusCode).json({
      statusCode,
      code: payload.code ?? (isValidationError ? 'VALIDATION_ERROR' : (HttpStatus[statusCode] ?? 'HTTP_ERROR')),
      message: isValidationError ? 'Los datos enviados no son válidos' : (payload.message ?? exception.message),
      ...(isValidationError ? { details: payload.message } : payload.details !== undefined ? { details: payload.details } : {}),
    });
  }
}
