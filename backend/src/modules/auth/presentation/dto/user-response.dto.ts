import { ApiProperty } from '@nestjs/swagger';

export class UserResponseDto {
  @ApiProperty({
    format: 'uuid',
  })
  id!: string;

  @ApiProperty({
    example: 'cliente@example.com',
  })
  email!: string;

  @ApiProperty({
    type: String,
    format: 'date-time',
  })
  createdAt!: Date;
}