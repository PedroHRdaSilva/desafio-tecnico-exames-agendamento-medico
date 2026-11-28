// Horário no formato "HH:MM" (00:00 a 23:59)
export const TIME_REGEX = /^([01]\d|2[0-3]):([0-5]\d)$/;

export function isValidTime(value: string): boolean {
  return TIME_REGEX.test(value);
}

export function toMinutes(time: string): number {
  const match = TIME_REGEX.exec(time);
  if (!match) {
    throw new Error(`Horário inválido: "${time}" (esperado HH:MM)`);
  }
  return Number(match[1]) * 60 + Number(match[2]);
}

export function fromMinutes(minutes: number): string {
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return `${String(hours).padStart(2, '0')}:${String(rest).padStart(2, '0')}`;
}
