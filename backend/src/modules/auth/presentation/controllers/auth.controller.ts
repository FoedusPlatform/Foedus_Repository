import { Body, ConflictException, Controller, Post } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiCreatedResponse, ApiBadRequestResponse, ApiConflictResponse } from '@nestjs/swagger';

import { RegisterUserUseCase } from '../../application/use-cases/register-user.use-case';
import { DuplicateEmailError } from '../../domain/repositories/user.repository';
import { RegisterUserDto } from '../dto/register-user.dto';
import { UserResponseDto } from '../dto/user-response.dto';

@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly registerUserUseCase: RegisterUserUseCase) {}

  @Post('register')
  @ApiOperation({ summary: 'Registrar un usuario', description: 'Crea una cuenta sin permisos empresariales.' })
  @ApiCreatedResponse({ type: UserResponseDto })
  @ApiBadRequestResponse({ description: 'Datos inválidos' })
  @ApiConflictResponse({ description: 'Correo ya registrado' })
  async register(@Body() dto: RegisterUserDto): Promise<UserResponseDto> {
    try {
        
      return await this.registerUserUseCase.execute(dto);

    } catch (error: unknown) {
      if (error instanceof DuplicateEmailError) {
        throw new ConflictException({
          code: 'EMAIL_ALREADY_EXISTS',
          message: 'El correo ya está registrado',
        });
      }

      throw error;
    }
  }
}
