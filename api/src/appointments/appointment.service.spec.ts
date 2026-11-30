import { ConflictException } from '@nestjs/common';
import { Model, mongo } from 'mongoose';

import { AvailabilityService } from '../availability/availability.service.js';
import { AppointmentService } from './appointment.service.js';
import { Appointment } from './entities/appointment.entity.js';

const PATIENT_ID = '6750a1b2c3d4e5f6a7b8c9d1';

const dto = {
  patientName: 'Maria Oliveira',
  examId: 1,
  doctorId: 1,
  startAt: '2026-12-02T08:00:00-03:00',
};

describe('AppointmentService', () => {
  let appointmentModel: { create: ReturnType<typeof vi.fn> };
  let availabilityService: { getAvailability: ReturnType<typeof vi.fn> };
  let service: AppointmentService;

  beforeEach(() => {
    appointmentModel = { create: vi.fn() };
    availabilityService = {
      getAvailability: vi.fn().mockResolvedValue({
        durationMinutes: 40,
        slots: [{ time: '08:00', startAt: dto.startAt }],
      }),
    };

    service = new AppointmentService(
      appointmentModel as unknown as Model<Appointment>,
      availabilityService as unknown as AvailabilityService,
    );
  });

  it('grava o agendamento com o término e os blocos ocupados', async () => {
    await service.create(dto, PATIENT_ID);

    expect(availabilityService.getAvailability).toHaveBeenCalledWith(
      1,
      '2026-12-02',
      1,
    );

    expect(appointmentModel.create).toHaveBeenCalledWith(
      expect.objectContaining({
        startAt: new Date('2026-12-02T08:00:00-03:00'),
        endAt: new Date('2026-12-02T08:40:00-03:00'),
        blocks: [
          new Date('2026-12-02T08:00:00-03:00'),
          new Date('2026-12-02T08:10:00-03:00'),
          new Date('2026-12-02T08:20:00-03:00'),
          new Date('2026-12-02T08:30:00-03:00'),
        ],
      }),
    );
  });

  it('recusa com 409 quando o horário não está livre', async () => {
    availabilityService.getAvailability.mockResolvedValue({
      durationMinutes: 40,
      slots: [],
    });

    await expect(service.create(dto, PATIENT_ID)).rejects.toThrow(
      ConflictException,
    );
    expect(appointmentModel.create).not.toHaveBeenCalled();
  });

  it('recusa com 409 quando o banco acusa horário duplicado (erro 11000)', async () => {
    appointmentModel.create.mockRejectedValue(
      new mongo.MongoServerError({ message: 'duplicate key', code: 11000 }),
    );

    await expect(service.create(dto, PATIENT_ID)).rejects.toThrow(
      ConflictException,
    );
  });
});
