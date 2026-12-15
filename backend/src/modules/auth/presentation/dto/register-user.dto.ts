
import { ApiProperty } from '@nestjs/swagger';

import {
  IsEmail,
  IsString,
  MinLength,
  MaxLength
} from 'class-validator';

import { Transform } from 'class-transformer';

export class RegisterUserDto {
  @ApiProperty({
    example: 'cliente@example.com',
    maxLength: 254,
  })
  @Transform(({ value }) =>
    typeof value === 'string'
      ? value.trim().toLowerCase()
      : value,
  )
  @IsEmail()
  @MaxLength(254)
  email!: string;

  @ApiProperty({
    example: 'EjemploSeguro2026!',
    minLength: 12,
    maxLength: 72,
    writeOnly: true,
    format: 'password',
  })
  @IsString()
  @MinLength(12)
  @MaxLength(72)
  password!: string;
}
