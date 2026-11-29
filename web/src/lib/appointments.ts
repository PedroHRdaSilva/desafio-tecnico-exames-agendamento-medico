import { api } from "@/lib/api";
import type { Appointment, CreateAppointmentInput } from "@/types/appointment";

export function createAppointment(input: CreateAppointmentInput) {
  return api<Appointment>("/appointments", {
    method: "POST",
    body: JSON.stringify(input),
  });
}
