import { ApiProperty } from '@nestjs/swagger';

export class SlotResponseDto {
  @ApiProperty({ example: '08:40', description: 'Horário de Brasília' })
  time: string;

  @ApiProperty({
    example: '2026-12-02T08:40:00-03:00',
    description: 'Enviar de volta no agendamento',
  })
  startAt: string;
}

export class AvailabilityResponseDto {
  @ApiProperty({ example: 1 })
  doctorId: number;

  @ApiProperty({ example: 1 })
  examId: number;

  @ApiProperty({ example: '2026-12-02' })
  date: string;

  @ApiProperty({ example: 20 })
  durationMinutes: number;

  @ApiProperty({ type: [SlotResponseDto] })
  slots: SlotResponseDto[];
}
