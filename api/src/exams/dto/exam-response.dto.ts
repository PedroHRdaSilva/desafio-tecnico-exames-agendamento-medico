import { ApiProperty } from '@nestjs/swagger';

export class ExamResponseDto {
  @ApiProperty({ example: 1 })
  _id: number;

  @ApiProperty({ example: 'Hemograma completo' })
  name: string;

  @ApiProperty({ example: 20 })
  durationMinutes: number;
}
