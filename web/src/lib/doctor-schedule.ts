import type { DoctorResponseDto } from "@/api/generated/model";

const WEEKDAYS = ["dom", "seg", "ter", "qua", "qui", "sex", "sáb"];

// Data de hoje no fuso da clínica, no formato "YYYY-MM-DD"
export function todayInBrasilia() {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Sao_Paulo",
  }).format(new Date());
}

// Dias da semana em que o médico atende (0 = domingo)
export function workDays(doctor: DoctorResponseDto) {
  return new Set(doctor.shifts.map((shift) => shift.weekday));
}

// Ex.: "seg, qua, sex"
export function workDaysLabel(days: Set<number>) {
  return WEEKDAYS.filter((_, index) => days.has(index)).join(", ");
}
