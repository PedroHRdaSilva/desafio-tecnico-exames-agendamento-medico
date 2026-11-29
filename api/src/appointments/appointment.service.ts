import { ConflictException, Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { addMinutes } from 'date-fns';
import { Model, mongo, Types } from 'mongoose';

import { AvailabilityService } from '../availability/availability.service.js';
import { formatInClinic } from '../common/clinic-time.js';
import { CreateAppointmentDto } from './dto/create-appointment.dto.js';
import { Appointment } from './entities/appointment.entity.js';
import { occupiedBlocks } from './occupied-blocks.js';

const DUPLICATE_KEY = 11000;

@Injectable()
export class AppointmentService {
  constructor(
    @InjectModel(Appointment.name)
    private readonly appointmentModel: Model<Appointment>,

    private readonly availabilityService: AvailabilityService,
  ) {}

  async create(dto: CreateAppointmentDto, patientId: string) {
    const startAt = new Date(dto.startAt);

    const date = formatInClinic(startAt, 'yyyy-MM-dd');
    const availability = await this.availabilityService.getAvailability(
      dto.doctorId,
      date,
      dto.examId,
    );

    const isFree = availability.slots.some(
      (slot) => new Date(slot.startAt).getTime() === startAt.getTime(),
    );

    if (!isFree) {
      throw new ConflictException('Horário indisponível para agendamento');
    }

    const { durationMinutes } = availability;
    const endAt = addMinutes(startAt, durationMinutes);

    try {
      return await this.appointmentModel.create({
        patientId: new Types.ObjectId(patientId),
        patientName: dto.patientName,
        examId: dto.examId,
        doctorId: dto.doctorId,
        durationMinutes,
        startAt,
        endAt,
        blocks: occupiedBlocks(startAt, endAt),
      });
    } catch (error) {
      if (
        error instanceof mongo.MongoServerError &&
        error.code === DUPLICATE_KEY
      ) {
        throw new ConflictException('Horário indisponível para agendamento');
      }
      throw error;
    }
  }
}
