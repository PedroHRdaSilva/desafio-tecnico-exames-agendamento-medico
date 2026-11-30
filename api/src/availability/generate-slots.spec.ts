import { generateSlots, Interval } from './generate-slots.js';

function at(time: string) {
  return new Date(`2026-12-02T${time}:00-03:00`);
}

function interval(start: string, end: string): Interval {
  return { start: at(start), end: at(end) };
}

const YESTERDAY = new Date('2026-12-01T12:00:00-03:00');

describe('generateSlots', () => {
  it('divide o turno em horários do tamanho do exame', () => {
    const slots = generateSlots({
      shifts: [interval('08:00', '09:00')],
      durationMinutes: 20,
      busy: [],
      now: YESTERDAY,
    });

    expect(slots).toEqual([at('08:00'), at('08:20'), at('08:40')]);
  });

  it('não oferece horário em que o exame não cabe até o fim do turno', () => {
    const slots = generateSlots({
      shifts: [interval('08:00', '09:00')],
      durationMinutes: 40,
      busy: [],
      now: YESTERDAY,
    });

    expect(slots).toEqual([at('08:00')]);
  });

  it('gera horários para cada turno do dia', () => {
    const slots = generateSlots({
      shifts: [interval('08:00', '08:40'), interval('14:00', '14:40')],
      durationMinutes: 20,
      busy: [],
      now: YESTERDAY,
    });

    expect(slots).toEqual([at('08:00'), at('08:20'), at('14:00'), at('14:20')]);
  });

  it('remove o horário já agendado', () => {
    const slots = generateSlots({
      shifts: [interval('08:00', '09:00')],
      durationMinutes: 20,
      busy: [interval('08:20', '08:40')],
      now: YESTERDAY,
    });

    expect(slots).toEqual([at('08:00'), at('08:40')]);
  });

  it('remove horários que se cruzam com um agendamento de outra duração', () => {
    const slots = generateSlots({
      shifts: [interval('08:00', '09:00')],
      durationMinutes: 20,
      busy: [interval('08:10', '08:30')],
      now: YESTERDAY,
    });

    expect(slots).toEqual([at('08:40')]);
  });

  it('aceita horário que começa exatamente quando outro termina', () => {
    const slots = generateSlots({
      shifts: [interval('08:00', '09:00')],
      durationMinutes: 20,
      busy: [interval('08:00', '08:20')],
      now: YESTERDAY,
    });

    expect(slots).toEqual([at('08:20'), at('08:40')]);
  });

  it('não oferece horário que já começou', () => {
    const slots = generateSlots({
      shifts: [interval('08:00', '09:00')],
      durationMinutes: 20,
      busy: [],
      now: at('08:20'),
    });

    expect(slots).toEqual([at('08:40')]);
  });

  it('devolve lista vazia quando não há turno', () => {
    const slots = generateSlots({
      shifts: [],
      durationMinutes: 20,
      busy: [],
      now: YESTERDAY,
    });

    expect(slots).toEqual([]);
  });

  it('lança erro se a duração não for maior que zero', () => {
    expect(() =>
      generateSlots({
        shifts: [interval('08:00', '09:00')],
        durationMinutes: 0,
        busy: [],
        now: YESTERDAY,
      }),
    ).toThrow('A duração do exame precisa ser maior que zero');
  });
});
