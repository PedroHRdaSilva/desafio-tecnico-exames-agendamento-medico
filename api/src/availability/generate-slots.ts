import { addMinutes, areIntervalsOverlapping, isAfter } from 'date-fns';

// Um intervalo entre dois instantes.
// Ex.: turno de 02/12 das 08:00 às 12:00 em Brasília
// → { start: 2026-12-02T11:00:00Z, end: 2026-12-02T15:00:00Z }
export type Interval = { start: Date; end: Date };

type GenerateSlotsInput = {
  shifts: Interval[]; // turnos do médico no dia
  durationMinutes: number; // duração do exame
  busy: Interval[]; // agendamentos já marcados
  now: Date; // horários que já começaram não são oferecidos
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
    // Começa no início do turno e anda de duração em duração,
    // enquanto o exame couber inteiro até o fim do turno
    for (
      let start = shift.start;
      !isAfter(addMinutes(start, durationMinutes), shift.end);
      start = addMinutes(start, durationMinutes)
    ) {
      const slot: Interval = { start, end: addMinutes(start, durationMinutes) };

      const isPast = !isAfter(start, now);

      // Encostar não é sobrepor: 09:20–10:00 não colide com 10:00–10:40
      const isBusy = busy.some((item) => areIntervalsOverlapping(slot, item));

      if (!isPast && !isBusy) {
        slots.push(start);
      }
    }
  });

  return slots;
}
