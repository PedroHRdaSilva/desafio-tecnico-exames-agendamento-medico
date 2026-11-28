import { api } from "@/lib/api";
import type { Availability } from "@/types/availability";
import type { Doctor } from "@/types/doctor";

export function getDoctors() {
  return api<Doctor[]>("/doctors");
}

export function getAvailability(
  doctorId: number,
  date: string,
  examId: number,
) {
  const params = new URLSearchParams({ date, examId: String(examId) });
  return api<Availability>(`/doctors/${doctorId}/availability?${params}`);
}
