import { occupiedBlocks } from './occupied-blocks.js';

function at(time: string) {
  return new Date(`2026-12-02T${time}:00-03:00`);
}

describe('occupiedBlocks', () => {
  it('divide o agendamento em blocos de 10 minutos', () => {
    expect(occupiedBlocks(at('08:00'), at('08:40'))).toEqual([
      at('08:00'),
      at('08:10'),
      at('08:20'),
      at('08:30'),
    ]);
  });

  it('começa no bloco anterior quando o início não é múltiplo de 10', () => {
    expect(occupiedBlocks(at('08:05'), at('08:25'))).toEqual([
      at('08:00'),
      at('08:10'),
      at('08:20'),
    ]);
  });

  it('agendamentos que se cruzam têm blocos em comum', () => {
    const longo = occupiedBlocks(at('08:00'), at('08:40'));
    const curto = occupiedBlocks(at('08:20'), at('08:40'));

    const emComum = curto.filter((block) =>
      longo.some((other) => other.getTime() === block.getTime()),
    );

    expect(emComum).toEqual([at('08:20'), at('08:30')]);
  });
});
