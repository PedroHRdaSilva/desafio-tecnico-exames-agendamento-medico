import { addMinutes, areIntervalsOverlapping, isAfter } from 'date-fns';

export type Interval = { start: Date; end: Date };

type GenerateSlotsInput = {
  shifts: Interval[];
  durationMinutes: number;
  busy: Interval[];
  now: Date;
};

export function generateSlots({
  shifts,
  durationMinutes,
  busy,
  now,
}: GenerateSlotsInput): Date[] {
  if (durationMinutes <= 0) {
    throw new Error('A duração do exame precisa ser maior que zero');
  }

  const slots: Date[] = [];

  shifts.forEach((shift) => {
    for (
      let start = shift.start;
      !isAfter(addMinutes(start, durationMinutes), shift.end);
      start = addMinutes(start, durationMinutes)
    ) {
      const slot: Interval = { start, end: addMinutes(start, durationMinutes) };

      const isPast = !isAfter(start, now);

      0;
      const isBusy = busy.some((item) => areIntervalsOverlapping(slot, item));

      if (!isPast && !isBusy) {
        slots.push(start);
      }
    }
  });

  return slots;
}
