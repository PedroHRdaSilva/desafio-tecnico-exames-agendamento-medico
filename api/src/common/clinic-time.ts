import { fromMinutes } from './time.js';

export const CLINIC_UTC_OFFSET = '-03:00';
const OFFSET_MS = -3 * 60 * 60 * 1000;

export function weekdayOf(date: string): number {
  return new Date(`${date}T00:00:00Z`).getUTCDay();
}

export function toClinicIso(date: string, minutes: number): string {
  return `${date}T${fromMinutes(minutes)}:00${CLINIC_UTC_OFFSET}`;
}

export function toClinicDate(date: string, minutes: number): Date {
  return new Date(toClinicIso(date, minutes));
}

export function toClinicParts(value: Date): { date: string; minutes: number } {
  const shifted = new Date(value.getTime() + OFFSET_MS);
  return {
    date: shifted.toISOString().slice(0, 10),
    minutes: shifted.getUTCHours() * 60 + shifted.getUTCMinutes(),
  };
}

export function nowInClinic(): { date: string; minutes: number } {
  return toClinicParts(new Date());
}
