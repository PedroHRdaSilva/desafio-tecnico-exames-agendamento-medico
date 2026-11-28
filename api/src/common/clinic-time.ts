import { formatInTimeZone, fromZonedTime } from 'date-fns-tz';
import { fromMinutes, toMinutes } from './time.js';

// Fuso da clínica. O date-fns-tz cuida do deslocamento (hoje -03:00)
// e de um eventual horário de verão, se voltar a existir.
export const TIME_ZONE = 'America/Sao_Paulo';

// Dia da semana (0 = domingo) de uma data "YYYY-MM-DD".
// É só calendário, não depende de fuso.
export function weekdayOf(date: string): number {
  return new Date(`${date}T00:00:00Z`).getUTCDay();
}

// "2026-12-02" + 520 min -> Date do instante 08:40 em Brasília
export function toClinicDate(date: string, minutes: number): Date {
  return fromZonedTime(`${date}T${fromMinutes(minutes)}:00`, TIME_ZONE);
}

// "2026-12-02" + 520 min -> "2026-12-02T08:40:00-03:00"
export function toClinicIso(date: string, minutes: number): string {
  return formatInTimeZone(
    toClinicDate(date, minutes),
    TIME_ZONE,
    "yyyy-MM-dd'T'HH:mm:ssXXX",
  );
}

// Date -> { date: "2026-12-02", minutes: 520 } no horário de Brasília
export function toClinicParts(value: Date): { date: string; minutes: number } {
  return {
    date: formatInTimeZone(value, TIME_ZONE, 'yyyy-MM-dd'),
    minutes: toMinutes(formatInTimeZone(value, TIME_ZONE, 'HH:mm')),
  };
}

export function nowInClinic(): { date: string; minutes: number } {
  return toClinicParts(new Date());
}
