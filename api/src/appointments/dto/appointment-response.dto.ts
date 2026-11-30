import { ApiProperty } from '@nestjs/swagger';

export class AppointmentResponseDto {
  @ApiProperty({ example: '6750a1b2c3d4e5f6a7b8c9d0' })
  _id: string;

  @ApiProperty({ example: '6750a1b2c3d4e5f6a7b8c9d1' })
  patientId: string;

  @ApiProperty({ example: 'Maria Oliveira' })
  patientName: string;

  @ApiProperty({ example: 1 })
  examId: number;

  @ApiProperty({ example: 1 })
  doctorId: number;

  @ApiProperty({ example: 20 })
  durationMinutes: number;

  @ApiProperty({ example: '2026-12-02T11:40:00.000Z', description: 'UTC' })
  startAt: string;

  @ApiProperty({ example: '2026-12-02T12:00:00.000Z', description: 'UTC' })
  endAt: string;
}
