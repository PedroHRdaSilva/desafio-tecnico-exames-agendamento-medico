import { getDay, parse } from 'date-fns';
import { formatInTimeZone, fromZonedTime } from 'date-fns-tz';

export const TIME_ZONE = 'America/Sao_Paulo';

export function weekdayOf(date: string): number {
  return getDay(parse(date, 'yyyy-MM-dd', new Date()));
}

export function clinicDateTime(date: string, time: string): Date {
  return fromZonedTime(`${date}T${time}:00`, TIME_ZONE);
}

export function formatInClinic(value: Date, pattern: string): string {
  return formatInTimeZone(value, TIME_ZONE, pattern);
}
