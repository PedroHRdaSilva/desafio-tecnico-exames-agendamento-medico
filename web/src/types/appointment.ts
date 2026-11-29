export type Appointment = {
  _id: string;
  patientId: string;
  patientName: string;
  examId: number;
  doctorId: number;
  durationMinutes: number;
  startAt: string; // ISO em UTC, ex.: "2026-12-02T11:40:00.000Z"
  endAt: string;
};

export type CreateAppointmentInput = {
  patientName: string;
  examId: number;
  doctorId: number;
  startAt: string; // o "startAt" que veio da agenda
};
