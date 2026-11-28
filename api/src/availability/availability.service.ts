import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Appointment } from '../appointments/entities/appointment.entity.js';
import {
  nowInClinic,
  toClinicDate,
  toClinicIso,
  toClinicParts,
  weekdayOf,
} from '../common/clinic-time.js';
import { fromMinutes, toMinutes } from '../common/time.js';
import { DoctorsService } from '../doctors/doctors.service.js';
import { ExamsService } from '../exams/exams.service.js';
import { generateSlots, Interval } from './generate-slots.js';

const ONE_DAY_MS = 24 * 60 * 60 * 1000;

@Injectable()
export class AvailabilityService {
  constructor(
    private readonly doctorsService: DoctorsService,
    private readonly examsService: ExamsService,
    @InjectModel(Appointment.name)
    private readonly appointmentModel: Model<Appointment>,
  ) {}

  async getAvailability(doctorId: number, date: string, examId: number) {
    const doctor = await this.doctorsService.findOne(doctorId);
    const exam = await this.examsService.findOne(examId);

    const now = nowInClinic();
    const result = {
      doctorId,
      examId,
      date,
      durationMinutes: exam.durationMinutes,
      slots: [] as { time: string; startAt: string }[],
    };

    if (date < now.date) {
      return result;
    }

    const weekday = weekdayOf(date);
    const shifts: Interval[] = doctor.shifts
      .filter((shift) => shift.weekday === weekday)
      .map((shift) => ({
        start: toMinutes(shift.start),
        end: toMinutes(shift.end),
      }));

    if (shifts.length === 0) {
      return result;
    }

    const dayStart = toClinicDate(date, 0);
    const dayEnd = new Date(dayStart.getTime() + ONE_DAY_MS);
    const appointments = await this.appointmentModel.find({
      doctorId,
      startAt: { $lt: dayEnd },
      endAt: { $gt: dayStart },
    });
    const busy: Interval[] = appointments.map((appointment) => ({
      start: toClinicParts(appointment.startAt).minutes,
      end: toClinicParts(appointment.endAt).minutes,
    }));

    const slots = generateSlots({
      shifts,
      durationMinutes: exam.durationMinutes,
      busy,
      // Só limita pelo horário atual se a data for hoje
      nowMinutes: date === now.date ? now.minutes : undefined,
    });

    // O front mostra "time" e envia "startAt" de volta no agendamento
    result.slots = slots.map((minutes) => ({
      time: fromMinutes(minutes),
      startAt: toClinicIso(date, minutes),
    }));

    return result;
  }
}
