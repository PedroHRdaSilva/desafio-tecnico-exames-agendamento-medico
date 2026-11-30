import { ApiProperty } from '@nestjs/swagger';

export class ShiftResponseDto {
  @ApiProperty({ example: 1, description: '0 = domingo ... 6 = sábado' })
  weekday: number;

  @ApiProperty({ example: '08:00' })
  start: string;

  @ApiProperty({ example: '12:00' })
  end: string;
}

export class DoctorResponseDto {
  @ApiProperty({ example: 1 })
  _id: number;

  @ApiProperty({ example: 'Dra. Ana Souza' })
  name: string;

  @ApiProperty({ example: 'CRM/SP 123456' })
  crm: string;

  @ApiProperty({ type: [ShiftResponseDto] })
  shifts: ShiftResponseDto[];
}
