import { UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { Model } from 'mongoose';

import { MailService } from '../email/mail.service.js';
import { User } from '../users/entities/user.entity.js';
import { AuthService } from './auth.service.js';

const SECRET = 'segredo-de-teste';

describe('AuthService.login', () => {
  let select: ReturnType<typeof vi.fn>;
  let userModel: { findOne: ReturnType<typeof vi.fn> };
  let service: AuthService;

  beforeEach(async () => {
    const user = {
      _id: 'user-1',
      name: 'Pedro',
      email: 'pedro@email.com',
      password: await bcrypt.hash('senha123', 4),
    };

    select = vi.fn().mockResolvedValue(user);
    userModel = { findOne: vi.fn().mockReturnValue({ select }) };
    const config = { getOrThrow: vi.fn().mockReturnValue(SECRET) };

    service = new AuthService(
      userModel as unknown as Model<User>,
      config as unknown as ConfigService,
      {} as MailService,
    );
  });

  it('devolve um token com os dados do usuário quando a senha está certa', async () => {
    const { token } = await service.login(' Pedro@Email.com ', 'senha123');

    expect(userModel.findOne).toHaveBeenCalledWith({
      email: 'pedro@email.com',
      deletedAt: null,
    });

    const payload = jwt.verify(token, SECRET, { algorithms: ['HS512'] });
    expect(payload).toMatchObject({
      type: 'access',
      user: { _id: 'user-1', name: 'Pedro', email: 'pedro@email.com' },
    });
  });

  it('recusa com 401 quando a senha está errada', async () => {
    await expect(service.login('pedro@email.com', 'errada')).rejects.toThrow(
      UnauthorizedException,
    );
  });

  it('recusa com 401 quando o e-mail não existe', async () => {
    select.mockResolvedValue(null);

    await expect(
      service.login('ninguem@email.com', 'senha123'),
    ).rejects.toThrow(UnauthorizedException);
  });
});
