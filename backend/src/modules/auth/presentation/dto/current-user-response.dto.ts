import { ApiProperty } from '@nestjs/swagger';
import { CurrentUser } from '../../application/types/current-user.type';

export class CurrentUserResponseDto implements CurrentUser {
  @ApiProperty({
    format: 'uuid',
    example: '550e8400-e29b-41d4-a716-446655440000',
  })
  id!: string;

  @ApiProperty({
    example: 'usuario@example.com',
  })
  email!: string;
}