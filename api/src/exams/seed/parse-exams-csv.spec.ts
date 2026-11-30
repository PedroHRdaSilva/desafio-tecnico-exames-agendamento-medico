import { parseExamsCsv } from './parse-exams-csv.js';

const HEADER = 'id,nome,duracao_minutos';

describe('parseExamsCsv', () => {
  it('lê os exames, aceitando BOM, quebra de linha do Windows e linha vazia', () => {
    const csv = `﻿${HEADER}\r\n1,Hemograma,20\r\n\r\n2, Raio-X ,30\r\n`;

    expect(parseExamsCsv(csv)).toEqual([
      { id: 1, name: 'Hemograma', durationMinutes: 20 },
      { id: 2, name: 'Raio-X', durationMinutes: 30 },
    ]);
  });

  it('recusa cabeçalho diferente do esperado', () => {
    expect(() => parseExamsCsv('id,name,duration\n1,Hemograma,20')).toThrow(
      'Cabeçalho inválido',
    );
  });

  it.each([
    ['coluna faltando', '1,Hemograma', 'esperado 3 colunas'],
    ['id inválido', 'abc,Hemograma,20', 'id inválido'],
    ['id repetido', '1,Hemograma,20\n1,Raio-X,30', 'id 1 repetido'],
    ['nome vazio', '1, ,20', 'nome vazio'],
    ['duração inválida', '1,Hemograma,0', 'duração inválida'],
  ])('recusa %s', (_caso, rows, error) => {
    expect(() => parseExamsCsv(`${HEADER}\n${rows}`)).toThrow(error);
  });

  it('informa a linha do erro', () => {
    expect(() =>
      parseExamsCsv(`${HEADER}\n1,Hemograma,20\n2,Raio-X,abc`),
    ).toThrow('linha 3');
  });
});
