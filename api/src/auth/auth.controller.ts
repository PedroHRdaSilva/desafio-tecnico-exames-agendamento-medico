import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';
import type { Response } from 'express';
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiOkResponse,
  ApiTooManyRequestsResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { AuthService } from './auth.service.js';
import { LoginDto } from './dto/login.dto.js';
import { ForgotPasswordDto } from './dto/forgot-password.dto.js';
import { ResetPasswordDto } from './dto/reset-password.dto.js';
import { SuccessResponseDto } from '../common/success-response.dto.js';
import { UserResponseDto } from '../users/dto/user-response.dto.js';
import {
  JwtAuthGuard,
  TOKEN_COOKIE,
  type AuthenticatedRequest,
} from './jwt-auth.guard.js';

const SIX_HOURS_MS = 6 * 60 * 60 * 1000;

// Rotas sensíveis: no máximo 5 tentativas por minuto por IP,
// para dificultar descobrir senha por tentativa e erro (força bruta)
const STRICT_LIMIT = { default: { ttl: 60_000, limit: 5 } };
const TOO_MANY = { description: 'Muitas tentativas. Aguarde um minuto' };

@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('login')
  @Throttle(STRICT_LIMIT)
  @ApiTooManyRequestsResponse(TOO_MANY)
  @ApiOperation({ operationId: 'login', summary: 'Realiza login do usuário' })
  @ApiOkResponse({ type: SuccessResponseDto })
  @ApiBadRequestResponse({ description: 'Dados inválidos' })
  @ApiUnauthorizedResponse({ description: 'E-mail ou senha inválidos' })
  async login(
    @Body() { email, password }: LoginDto,
    @Res({ passthrough: true }) res: Response,
  ) {
    const { token } = await this.authService.login(email, password);

    res.cookie(TOKEN_COOKIE, token, {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      maxAge: SIX_HOURS_MS,
    });

    return { success: true };
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({
    operationId: 'getMe',
    summary: 'Retorna os dados do usuário logado',
  })
  @ApiOkResponse({ type: UserResponseDto })
  @ApiUnauthorizedResponse({ description: 'Token ausente ou inválido' })
  me(@Req() req: AuthenticatedRequest) {
    return req.user;
  }

  @Post('logout')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    operationId: 'logout',
    summary: 'Encerra a sessão removendo o cookie do token',
  })
  @ApiOkResponse({ type: SuccessResponseDto })
  logout(@Res({ passthrough: true }) res: Response) {
    res.clearCookie(TOKEN_COOKIE, {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
    });

    return { success: true };
  }

  @Post('forgot-password')
  @Throttle(STRICT_LIMIT)
  @ApiTooManyRequestsResponse(TOO_MANY)
  @ApiOperation({
    operationId: 'forgotPassword',
    summary: 'Envia e-mail para redefinir a senha',
    description:
      'Responde com sucesso mesmo se o e-mail não estiver cadastrado, para não revelar quais e-mails têm conta. O e-mail só é enviado se o usuário existir.',
  })
  @ApiOkResponse({ type: Boolean })
  @ApiBadRequestResponse({ description: 'E-mail inválido' })
  forgotPassword(@Body() { email }: ForgotPasswordDto) {
    return this.authService.forgotPassword(email);
  }

  @Post('reset-password')
  @Throttle(STRICT_LIMIT)
  @ApiTooManyRequestsResponse(TOO_MANY)
  @ApiOperation({
    operationId: 'resetPassword',
    summary: 'Redefine a senha com o token recebido por e-mail',
  })
  @ApiOkResponse({ type: Boolean })
  @ApiBadRequestResponse({
    description: 'Dados inválidos ou token inválido/expirado',
  })
  resetPassword(@Body() { token, password }: ResetPasswordDto) {
    return this.authService.resetPassword(token, password);
  }
}
