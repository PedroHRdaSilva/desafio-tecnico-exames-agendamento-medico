import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import {
  IsInt,
  IsISO8601,
  IsNotEmpty,
  IsString,
  Matches,
  MaxLength,
  Min,
} from 'class-validator';

export class CreateAppointmentDto {
  @ApiProperty({ example: 'Maria Souza' })
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @IsNotEmpty({ message: 'Informe o nome do paciente' })
  @MaxLength(100, { message: 'O nome deve ter no máximo 100 caracteres' })
  patientName: string;

  @ApiProperty({ example: 20 })
  @IsInt({ message: 'O examId deve ser um número inteiro' })
  @Min(1, { message: 'O examId deve ser maior que zero' })
  examId: number;

  @ApiProperty({ example: 1 })
  @IsInt({ message: 'O doctorId deve ser um número inteiro' })
  @Min(1, { message: 'O doctorId deve ser maior que zero' })
  doctorId: number;

  @ApiProperty({ example: '2026-12-02T08:40:00-03:00' })
  @IsISO8601({ strict: true }, { message: 'Data/hora inválida' })
  @Matches(/(Z|[+-]\d{2}:\d{2})$/, {
    message: 'Informe o fuso no startAt (ex.: 2026-12-02T08:40:00-03:00)',
  })
  startAt: string;
}
