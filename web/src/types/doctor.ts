export type Shift = {
  weekday: number;
  start: string;
  end: string;
};

export type Doctor = {
  _id: number;
  name: string;
  crm: string;
  shifts: Shift[];
};
