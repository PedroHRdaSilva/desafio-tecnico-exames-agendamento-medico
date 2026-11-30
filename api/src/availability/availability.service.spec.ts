import { Model } from 'mongoose';

import { Appointment } from '../appointments/entities/appointment.entity.js';
import { DoctorsService } from '../doctors/doctors.service.js';
import { ExamsService } from '../exams/exams.service.js';
import { AvailabilityService } from './availability.service.js';

// 02/12/2026 é uma quarta-feira (weekday 3)
const DATE = '2026-12-02';
const WEDNESDAY = 3;

function at(time: string) {
  return new Date(`${DATE}T${time}:00-03:00`);
}

describe('AvailabilityService', () => {
  let appointmentModel: { find: ReturnType<typeof vi.fn> };
  let service: AvailabilityService;

  beforeEach(() => {
    // Fixa o "agora" no dia anterior, para nenhum horário ser passado
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-12-01T12:00:00-03:00'));

    // Médico atende quarta das 08:00 às 12:00; exame dura 40 min
    const doctorsService = {
      findOne: vi.fn().mockResolvedValue({
        shifts: [{ weekday: WEDNESDAY, start: '08:00', end: '12:00' }],
      }),
    };
    const examsService = {
      findOne: vi.fn().mockResolvedValue({ durationMinutes: 40 }),
    };
    appointmentModel = { find: vi.fn().mockResolvedValue([]) };

    service = new AvailabilityService(
      doctorsService as unknown as DoctorsService,
      examsService as unknown as ExamsService,
      appointmentModel as unknown as Model<Appointment>,
    );
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('gera os horários do turno no horário de Brasília (exemplo do enunciado)', async () => {
    const result = await service.getAvailability(1, DATE, 1);

    expect(result.slots.map((slot) => slot.time)).toEqual([
      '08:00',
      '08:40',
      '09:20',
      '10:00',
      '10:40',
      '11:20',
    ]);
    expect(result.slots[0].startAt).toBe('2026-12-02T08:00:00-03:00');
  });

  it('não oferece horário que colide com agendamento já marcado', async () => {
    appointmentModel.find.mockResolvedValue([
      { startAt: at('09:20'), endAt: at('10:00') },
    ]);

    const result = await service.getAvailability(1, DATE, 1);

    expect(result.slots.map((slot) => slot.time)).toEqual([
      '08:00',
      '08:40',
      '10:00',
      '10:40',
      '11:20',
    ]);
  });

  it('devolve lista vazia quando o médico não atende no dia da semana', async () => {
    // 03/12/2026 é quinta: o médico só atende quarta
    const result = await service.getAvailability(1, '2026-12-03', 1);

    expect(result.slots).toEqual([]);
    expect(appointmentModel.find).not.toHaveBeenCalled();
  });
});
