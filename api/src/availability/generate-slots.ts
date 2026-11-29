// Um intervalo de tempo dentro de um dia, em minutos desde a meia-noite.
// Ex.: 08:00–12:00 → { start: 480, end: 720 }
export type Interval = {
  start: number;
  end: number;
};

type GenerateSlotsInput = {
  shifts: Interval[];
  durationMinutes: number;
  busy: Interval[];
  nowMinutes?: number;
};

export function generateSlots({
  shifts,
  durationMinutes,
  busy,
  nowMinutes,
}: GenerateSlotsInput): number[] {
  if (durationMinutes <= 0) {
    throw new Error('A duração do exame precisa ser maior que zero');
  }

  const slots: number[] = [];

  shifts.forEach((shift) => {
    for (
      let start = shift.start;
      start + durationMinutes <= shift.end;
      start += durationMinutes
    ) {
      const end = start + durationMinutes;

      const isPast = nowMinutes !== undefined && start <= nowMinutes;

      const isBusy = busy.some((item) => start < item.end && item.start < end);

      if (!isPast && !isBusy) {
        slots.push(start);
      }
    }
  });

  return slots;
}
