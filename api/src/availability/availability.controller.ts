import {
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { AvailabilityService } from './availability.service.js';
import { QueryAvailabilityDto } from './dto/query-availability.dto.js';
import { AvailabilityResponseDto } from './dto/availability-response.dto.js';

@ApiTags('Doctors')
@Controller('doctors')
export class AvailabilityController {
  constructor(private readonly availabilityService: AvailabilityService) {}

  @Get(':id/availability')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({
    operationId: 'getDoctorAvailability',
    summary: 'Horários livres de um médico em uma data, para um exame',
    description:
      'Horários no horário de Brasília (UTC-3). Lista vazia quando o médico não atende no dia, a data já passou ou não há horário livre.',
  })
  @ApiOkResponse({ type: AvailabilityResponseDto })
  @ApiBadRequestResponse({ description: 'Id, data ou examId inválidos' })
  @ApiUnauthorizedResponse({ description: 'Token ausente ou inválido' })
  @ApiNotFoundResponse({ description: 'Médico ou exame não encontrado' })
  getAvailability(
    @Param('id', ParseIntPipe) id: number,
    @Query() { date, examId }: QueryAvailabilityDto,
  ) {
    return this.availabilityService.getAvailability(id, date, examId);
  }
}
