import {
  Controller,
  Get,
  Param,
  ParseIntPipe,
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
import { DoctorsService } from './doctors.service.js';
import { DoctorResponseDto } from './dto/doctor-response.dto.js';

@ApiTags('Doctors')
@Controller('doctors')
export class DoctorsController {
  constructor(private readonly doctorsService: DoctorsService) {}

  @Get()
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({
    operationId: 'listDoctors',
    summary: 'Lista os médicos com seus turnos de atendimento',
    description:
      'Cada turno tem weekday (0 = domingo ... 6 = sábado), start e end no formato HH:MM, no horário de Brasília.',
  })
  @ApiOkResponse({ type: [DoctorResponseDto] })
  @ApiUnauthorizedResponse({ description: 'Token ausente ou inválido' })
  findAll() {
    return this.doctorsService.findAll();
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({
    operationId: 'getDoctor',
    summary: 'Obtém um médico pelo id',
  })
  @ApiOkResponse({ type: DoctorResponseDto })
  @ApiBadRequestResponse({ description: 'O id não é um número' })
  @ApiUnauthorizedResponse({ description: 'Token ausente ou inválido' })
  @ApiNotFoundResponse({ description: 'Médico não encontrado' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.doctorsService.findOne(id);
  }
}
