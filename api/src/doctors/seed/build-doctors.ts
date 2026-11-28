import { isValidTime, toMinutes } from '../../common/time.js';
import type { DoctorSeed } from './doctors.data.js';

export type ShiftSeed = { weekday: number; start: string; end: string };

export type DoctorToSave = {
  id: number;
  name: string;
  crm: string;
  shifts: ShiftSeed[];
};

export function buildDoctors(doctors: DoctorSeed[]): DoctorToSave[] {
  const ids = new Set<number>();
  const crms = new Set<string>();

  return doctors.map((doctor) => {
    const label = `Médico ${doctor.id} (${doctor.name})`;

    if (!Number.isInteger(doctor.id) || doctor.id < 1) {
      throw new Error(`${label}: id inválido`);
    }
    if (ids.has(doctor.id)) {
      throw new Error(`${label}: id repetido`);
    }
    if (crms.has(doctor.crm)) {
      throw new Error(`${label}: CRM ${doctor.crm} repetido`);
    }
    ids.add(doctor.id);
    crms.add(doctor.crm);

    const shifts = doctor.schedule.flatMap(({ weekdays, start, end }) =>
      weekdays.map((weekday) => ({ weekday, start, end })),
    );

    for (const shift of shifts) {
      const where = `${label}, turno ${shift.start}–${shift.end} (dia ${shift.weekday})`;

      if (
        !Number.isInteger(shift.weekday) ||
        shift.weekday < 0 ||
        shift.weekday > 6
      ) {
        throw new Error(
          `${where}: dia da semana deve ser de 0 (domingo) a 6 (sábado)`,
        );
      }
      if (!isValidTime(shift.start) || !isValidTime(shift.end)) {
        throw new Error(`${where}: horário deve estar no formato HH:MM`);
      }
      if (toMinutes(shift.start) >= toMinutes(shift.end)) {
        throw new Error(`${where}: o fim precisa ser depois do início`);
      }
    }

    shifts.sort(
      (a, b) =>
        a.weekday - b.weekday || toMinutes(a.start) - toMinutes(b.start),
    );

    shifts.forEach((shift, index) => {
      const previous = shifts[index - 1];
      if (
        previous?.weekday === shift.weekday &&
        toMinutes(previous.end) > toMinutes(shift.start)
      ) {
        throw new Error(
          `${label}, dia ${shift.weekday}: o turno ${shift.start}–${shift.end} sobrepõe ${previous.start}–${previous.end}`,
        );
      }
    });

    return { id: doctor.id, name: doctor.name, crm: doctor.crm, shifts };
  });
}
