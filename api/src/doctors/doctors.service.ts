import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Doctor, DoctorDocument } from './entities/doctor.entity.js';

// Tempo máximo do cadeado. Se a API cair no meio, ele vence sozinho.
const LOCK_MS = 5000;

@Injectable()
export class DoctorsService {
  constructor(
    @InjectModel(Doctor.name) private readonly doctorModel: Model<Doctor>,
  ) {}

  async findAll(): Promise<DoctorDocument[]> {
    return this.doctorModel.find().sort({ _id: 1 });
  }

  async findOne(id: number): Promise<DoctorDocument> {
    const doctor = await this.doctorModel.findById(id);

    if (!doctor) {
      throw new NotFoundException('Médico não encontrado');
    }

    return doctor;
  }

  // Pega o cadeado do médico. Retorna a "chave" (a data de vencimento),
  // usada depois para devolver o cadeado.
  async lock(id: number): Promise<Date> {
    const now = new Date();
    const lockedUntil = new Date(now.getTime() + LOCK_MS);

    // Operação atômica: só um pedido por vez consegue fazer este update
    const doctor = await this.doctorModel.findOneAndUpdate(
      {
        _id: id,
        $or: [{ lockedUntil: null }, { lockedUntil: { $lt: now } }],
      },
      { $set: { lockedUntil } },
    );

    if (!doctor) {
      await this.findOne(id); // médico não existe -> 404
      throw new ConflictException(
        'A agenda deste médico está ocupada, tente novamente',
      );
    }

    return lockedUntil;
  }

  // Devolve o cadeado. Só limpa se ainda for o nosso: se ele venceu e
  // outro pedido já pegou, não mexe no cadeado do outro.
  async unlock(id: number, lockedUntil: Date): Promise<void> {
    await this.doctorModel.updateOne(
      { _id: id, lockedUntil },
      { $set: { lockedUntil: null } },
    );
  }
}
