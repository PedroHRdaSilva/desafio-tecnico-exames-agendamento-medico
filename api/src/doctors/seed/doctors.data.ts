export const Weekday = {
  DOM: 0,
  SEG: 1,
  TER: 2,
  QUA: 3,
  QUI: 4,
  SEX: 5,
  SAB: 6,
} as const;

const { SEG, TER, QUA, QUI, SEX, SAB } = Weekday;

export type ScheduleRow = {
  weekdays: number[];
  start: string;
  end: string;
};

export type DoctorSeed = {
  id: number;
  name: string;
  crm: string;
  schedule: ScheduleRow[];
};

export const DOCTORS: DoctorSeed[] = [
  {
    id: 1,
    name: 'Dra. Helena Marques',
    crm: 'CRM-MG 11111',
    schedule: [
      { weekdays: [SEG, TER, QUA, QUI, SEX], start: '08:00', end: '12:00' },
      { weekdays: [SEG, TER, QUA, QUI, SEX], start: '14:00', end: '18:00' },
    ],
  },
  {
    id: 2,
    name: 'Dr. Rafael Teixeira',
    crm: 'CRM-MG 22222',
    schedule: [
      { weekdays: [SEG, QUA, SEX], start: '07:00', end: '13:00' },
      { weekdays: [TER, QUI], start: '13:00', end: '19:00' },
    ],
  },
  {
    id: 3,
    name: 'Dra. Beatriz Nogueira',
    crm: 'CRM-MG 33333',
    schedule: [
      { weekdays: [SEG, TER, QUA, QUI], start: '09:00', end: '12:00' },
      { weekdays: [SEG, TER, QUA, QUI], start: '18:00', end: '22:00' },
    ],
  },
  {
    id: 4,
    name: 'Dr. Thiago Fontes',
    crm: 'CRM-MG 44444',
    schedule: [
      { weekdays: [TER, QUA, QUI, SEX, SAB], start: '08:00', end: '12:00' },
      { weekdays: [QUA, SEX], start: '19:00', end: '22:00' },
    ],
  },
  {
    id: 5,
    name: 'Dra. Camila Andrade',
    crm: 'CRM-MG 55555',
    schedule: [
      { weekdays: [SEG, TER, QUA, QUI, SEX], start: '10:00', end: '14:00' },
      { weekdays: [SAB], start: '08:00', end: '12:00' },
    ],
  },
];
