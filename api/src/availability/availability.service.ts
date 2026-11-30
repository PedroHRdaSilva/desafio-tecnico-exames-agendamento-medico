import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { addDays } from 'date-fns';
import { Appointment } from '../appointments/entities/appointment.entity.js';
import {
  clinicDateTime,
  formatInClinic,
  weekdayOf,
} from '../common/clinic-time.js';
import { DoctorsService } from '../doctors/doctors.service.js';
import { ExamsService } from '../exams/exams.service.js';
import { generateSlots, Interval } from './generate-slots.js';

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

    const result = {
      doctorId,
      examId,
      date,
      durationMinutes: exam.durationMinutes,
      slots: [] as { time: string; startAt: string }[],
    };

    const weekday = weekdayOf(date);
    const shifts: Interval[] = doctor.shifts
      .filter((shift) => shift.weekday === weekday)
      .map((shift) => ({
        start: clinicDateTime(date, shift.start),
        end: clinicDateTime(date, shift.end),
      }));

    if (shifts.length === 0) {
      return result;
    }

    const dayStart = clinicDateTime(date, '00:00');
    const dayEnd = addDays(dayStart, 1);

    const appointments = await this.appointmentModel.find({
      doctorId,
      startAt: { $lt: dayEnd },
      endAt: { $gt: dayStart },
    });

    const busy: Interval[] = appointments.map((appointment) => ({
      start: appointment.startAt,
      end: appointment.endAt,
    }));

    const slots = generateSlots({
      shifts,
      durationMinutes: exam.durationMinutes,
      busy,
      now: new Date(),
    });

    result.slots = slots.map((slot) => ({
      time: formatInClinic(slot, 'HH:mm'),
      startAt: formatInClinic(slot, "yyyy-MM-dd'T'HH:mm:ssXXX"),
    }));

    return result;
  }
}
