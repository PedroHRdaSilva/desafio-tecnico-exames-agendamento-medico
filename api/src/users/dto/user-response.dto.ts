import { ApiProperty } from '@nestjs/swagger';

export class UserResponseDto {
  @ApiProperty({ example: '6750a1b2c3d4e5f6a7b8c9d1' })
  _id: string;

  @ApiProperty({ example: 'Maria Oliveira' })
  name: string;

  @ApiProperty({ example: 'maria@email.com' })
  email: string;
}
