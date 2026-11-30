import { toSearchName, toSearchTerms } from './normalize-search.js';

describe('toSearchTerms', () => {
  it('separa o texto em palavras sem acento, maiúscula ou hífen', () => {
    expect(toSearchTerms('  Ressonância  Crânio-RX ')).toEqual([
      'ressonancia',
      'cranio',
      'rx',
    ]);
  });

  it('devolve lista vazia quando só tem espaço ou símbolo', () => {
    expect(toSearchTerms(' - ')).toEqual([]);
  });
});

describe('toSearchName', () => {
  it('junta tudo sem espaço, para a busca achar as palavras em qualquer ordem', () => {
    expect(toSearchName('Raio-X de Tórax (PA)')).toBe('raioxdetoraxpa');
  });
});
