import {
  Body,
  ConflictException,
  Controller,
  Get,
  Header,
  HttpCode,
  HttpStatus,
  Post,
  Req,
  Res,
  UnauthorizedException,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiConflictResponse,
  ApiCookieAuth,
  ApiCreatedResponse,
  ApiForbiddenResponse,
  ApiOkResponse,
  ApiOperation,
  ApiResponse,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { Throttle, ThrottlerGuard } from '@nestjs/throttler';
import type { Request, Response } from 'express';

import { RegisterUserUseCase } from '../../application/use-cases/register-user.use-case';
import { LoginUseCase } from '../../application/use-cases/login.use-case';
import { GetCurrentUserUseCase } from '../../application/use-cases/get-current-user.use-case';

import { DuplicateEmailError } from '../../domain/repositories/user.repository';
import {
  InvalidCredentialsError,
  InvalidSessionError,
} from '../../domain/errors/auth.errors';

import { RegisterUserDto } from '../dto/register-user.dto';
import { UserResponseDto } from '../dto/user-response.dto';
import { LoginDto } from '../dto/login.dto';
import { CurrentUserResponseDto } from '../dto/current-user-response.dto';

import { AuthCookieService } from '../services/auth-cookie.service';
import { LoginOriginGuard } from '../guards/login-origin.guard';

@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  constructor(
    private readonly registerUserUseCase: RegisterUserUseCase,
    private readonly loginUseCase: LoginUseCase,
    private readonly getCurrentUserUseCase: GetCurrentUserUseCase,
    private readonly authCookieService: AuthCookieService,
  ) {}

  @Post('register')
  @ApiOperation({ summary: 'Registrar un usuario' })
  @ApiCreatedResponse({ type: UserResponseDto })
  @ApiBadRequestResponse({ description: 'Datos de registro inválidos' })
  @ApiConflictResponse({ description: 'El correo ya está registrado' })
  async register(@Body() dto: RegisterUserDto): Promise<UserResponseDto> {
    try {
      return await this.registerUserUseCase.execute(dto);
    } catch (error) {
      if (error instanceof DuplicateEmailError) {
        throw new ConflictException({
          code: 'EMAIL_ALREADY_EXISTS',
          message: 'El correo ya está registrado',
        });
      }

      throw error;
    }
  }

  @Post('login')
  @HttpCode(HttpStatus.OK)
  @Header('Cache-Control', 'no-store') //evita que el navegador almacene en caché la respuesta de autenticación
  @UseGuards(LoginOriginGuard, ThrottlerGuard)
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  @ApiOperation({
    summary: 'Iniciar sesión',
    description:
      'Valida las credenciales, crea una sesión y establece cookies HttpOnly.',
  })
  @ApiOkResponse({
    type: CurrentUserResponseDto,
    description: 'Autenticación exitosa',
  })
  @ApiBadRequestResponse({ description: 'Datos de autenticación inválidos' })
  @ApiUnauthorizedResponse({ description: 'Credenciales incorrectas' })
  @ApiForbiddenResponse({ description: 'Origen no permitido' })
  @ApiResponse({
    status: 429,
    description: 'Demasiados intentos de autenticación',
  })
  async login(
    @Body() dto: LoginDto,
    @Res({ passthrough: true }) response: Response,
  ): Promise<CurrentUserResponseDto> {
    try {
      if (Buffer.byteLength(dto.password, 'utf8') > 72) {
        throw new InvalidCredentialsError();
      }

      const result = await this.loginUseCase.execute(dto);

      this.authCookieService.setAuthCookies(
        response,
        result.accessToken,
        result.refreshToken,
      );

      return result.user;
    } catch (error) {
      if (error instanceof InvalidCredentialsError) {
        throw new UnauthorizedException({
          code: 'INVALID_CREDENTIALS',
          message: 'Correo o contraseña incorrectos',
        });
      }

      throw error;
    }
  }

  @Get('me')
  @Header('Cache-Control', 'no-store')
  @ApiCookieAuth('access_token')
  @ApiOperation({
    summary: 'Obtener el usuario autenticado',
    description:
      'Verifica el access token y comprueba que la sesión permanezca activa.',
  })
  @ApiOkResponse({ type: CurrentUserResponseDto })
  @ApiUnauthorizedResponse({ description: 'Sesión inválida o expirada' })
  async me(@Req() request: Request): Promise<CurrentUserResponseDto> {
    try {
      const accessToken = this.authCookieService.getAccessToken(request);

      return await this.getCurrentUserUseCase.execute(accessToken);
    } catch (error) {
      if (error instanceof InvalidSessionError) {
        throw new UnauthorizedException({
          code: 'INVALID_SESSION',
          message: 'La sesión no es válida o ha expirado',
        });
      }

      throw error;
    }
  }
}
