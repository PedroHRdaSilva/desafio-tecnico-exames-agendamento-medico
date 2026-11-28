export type Slot = {
  time: string;
  startAt: string;
};

export type Availability = {
  doctorId: number;
  examId: number;
  date: string;
  durationMinutes: number;
  slots: Slot[];
};
