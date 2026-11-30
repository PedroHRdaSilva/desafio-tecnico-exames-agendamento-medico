import type { DoctorResponseDto } from "@/api/generated/model";

const WEEKDAYS = ["dom", "seg", "ter", "qua", "qui", "sex", "sáb"];

export function todayInBrasilia() {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Sao_Paulo",
  }).format(new Date());
}

export function workDays(doctor: DoctorResponseDto) {
  return new Set(doctor.shifts.map((shift) => shift.weekday));
}

export function workDaysLabel(days: Set<number>) {
  return WEEKDAYS.filter((_, index) => days.has(index)).join(", ");
}
