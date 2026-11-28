import { Controller, Get, Param, ParseIntPipe } from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiNotFoundResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { DoctorsService } from './doctors.service.js';

@ApiTags('Doctors')
@Controller('doctors')
export class DoctorsController {
  constructor(private readonly doctorsService: DoctorsService) {}

  @Get()
  @ApiOperation({
    summary: 'Lista os médicos com seus turnos de atendimento',
    description:
      'Cada turno tem weekday (0 = domingo ... 6 = sábado), start e end no formato HH:MM, no horário de Brasília.',
  })
  findAll() {
    return this.doctorsService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtém um médico pelo id' })
  @ApiBadRequestResponse({ description: 'O id não é um número' })
  @ApiNotFoundResponse({ description: 'Médico não encontrado' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.doctorsService.findOne(id);
  }
}
