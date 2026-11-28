import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsDateString, IsInt, Matches, Min } from 'class-validator';

export class QueryAvailabilityDto {
  @ApiProperty({
    example: '2026-12-02',
    description: 'Data no formato YYYY-MM-DD',
  })
  @Matches(/^\d{4}-\d{2}-\d{2}$/, {
    message: 'A data deve estar no formato YYYY-MM-DD',
  })
  @IsDateString({ strict: true }, { message: 'Data inválida' })
  date: string;

  @ApiProperty({ example: 20, description: 'Id do exame' })
  @Type(() => Number)
  @IsInt({ message: 'O examId deve ser um número inteiro' })
  @Min(1, { message: 'O examId deve ser maior que zero' })
  examId: number;
}
