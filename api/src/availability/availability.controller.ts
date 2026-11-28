import { Controller, Get, Param, ParseIntPipe, Query } from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiNotFoundResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { AvailabilityService } from './availability.service.js';
import { QueryAvailabilityDto } from './dto/query-availability.dto.js';

@ApiTags('Doctors')
@Controller('doctors')
export class AvailabilityController {
  constructor(private readonly availabilityService: AvailabilityService) {}

  @Get(':id/availability')
  @ApiOperation({
    summary: 'Horários livres de um médico em uma data, para um exame',
    description:
      'Horários no horário de Brasília (UTC-3). Lista vazia quando o médico não atende no dia, a data já passou ou não há horário livre.',
  })
  @ApiBadRequestResponse({ description: 'Id, data ou examId inválidos' })
  @ApiNotFoundResponse({ description: 'Médico ou exame não encontrado' })
  getAvailability(
    @Param('id', ParseIntPipe) id: number,
    @Query() { date, examId }: QueryAvailabilityDto,
  ) {
    return this.availabilityService.getAvailability(id, date, examId);
  }
}
