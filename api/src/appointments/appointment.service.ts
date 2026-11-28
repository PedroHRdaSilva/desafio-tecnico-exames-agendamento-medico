import { ConflictException, Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';

import { AvailabilityService } from '../availability/availability.service.js';
import { toClinicParts } from '../common/clinic-time.js';
import { DoctorsService } from '../doctors/doctors.service.js';
import { CreateAppointmentDto } from './dto/create-appointment.dto.js';
import { Appointment } from './entities/appointment.entity.js';

@Injectable()
export class AppointmentService {
  constructor(
    @InjectModel(Appointment.name)
    private readonly appointmentModel: Model<Appointment>,

    private readonly availabilityService: AvailabilityService,

    private readonly doctorsService: DoctorsService,
  ) {}

  async create(dto: CreateAppointmentDto, patientId: string) {
    const startAt = new Date(dto.startAt);

    const lock = await this.doctorsService.lock(dto.doctorId);

    try {
      const { date } = toClinicParts(startAt);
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

      return await this.appointmentModel.create({
        patientId: new Types.ObjectId(patientId),
        patientName: dto.patientName,
        examId: dto.examId,
        doctorId: dto.doctorId,
        durationMinutes,
        startAt,
        endAt: new Date(startAt.getTime() + durationMinutes * 60 * 1000),
      });
    } finally {
      await this.doctorsService.unlock(dto.doctorId, lock);
    }
  }
}
