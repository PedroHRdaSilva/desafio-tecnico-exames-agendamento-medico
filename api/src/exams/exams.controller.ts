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
import { ExamsService } from './exams.service.js';
import { QueryExamDto } from './dto/query-exam.dto.js';
import { ExamResponseDto } from './dto/exam-response.dto.js';

@ApiTags('Exams')
@Controller('exams')
export class ExamsController {
  constructor(private readonly examsService: ExamsService) {}

  @Get()
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({
    operationId: 'listExams',
    summary: 'Lista os exames, com busca opcional pelo nome',
    description:
      'Sem "search", retorna todos. Com "search", ignora acentos, maiúsculas e hífen, e exige que todas as palavras apareçam no nome (em qualquer ordem).',
  })
  @ApiOkResponse({ type: [ExamResponseDto] })
  @ApiBadRequestResponse({ description: 'Busca inválida (ex.: muito longa)' })
  @ApiUnauthorizedResponse({ description: 'Token ausente ou inválido' })
  findAll(@Query() { search }: QueryExamDto) {
    return this.examsService.findAll(search);
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ operationId: 'getExam', summary: 'Obtém um exame pelo id' })
  @ApiOkResponse({ type: ExamResponseDto })
  @ApiBadRequestResponse({ description: 'O id não é um número' })
  @ApiUnauthorizedResponse({ description: 'Token ausente ou inválido' })
  @ApiNotFoundResponse({ description: 'Exame não encontrado' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.examsService.findOne(id);
  }
}
