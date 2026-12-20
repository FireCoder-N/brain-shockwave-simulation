import { describe, expect, it } from 'vitest';
import { vancouverAuthors, vancouverName, vancouverReference } from './referenceStyle.js';

describe('Vancouver references', () => {
  it('writes authors as surname and initials', () => {
    expect(vancouverName('Martland, Harrison S.')).toBe('Martland HS');
    expect(vancouverName('Keene, C. Dirk')).toBe('Keene CD');
    expect(vancouverName('de Geus, Bas')).toBe('de Geus B');
    expect(vancouverName('Dams-O’Connor, Kristen')).toBe('Dams-O’Connor K');
    expect(vancouverName('Jean-Paul Vonsattel')).toBe('Vonsattel JP');
    expect(vancouverName('{{Humanetics Innovative Solutions}}')).toBe(
      'Humanetics Innovative Solutions',
    );
  });

  it('lists up to six authors, else three and et al.', () => {
    const six = 'A, a and B, b and C, c and D, d and E, e and F, f';
    expect(vancouverAuthors(six)).toBe('A A, B B, C C, D D, E E, F F');
    expect(vancouverAuthors(`${six} and G, g`)).toBe('A A, B B, C C, et al');
  });

  it('formats a journal article like the team text', () => {
    expect(
      vancouverReference({
        author: 'Martland, Harrison S.',
        title: 'Punch drunk',
        journal: 'Journal of the American Medical Association',
        shortjournal: 'JAMA',
        year: '1928',
        volume: '91',
        number: '15',
        pages: '1103–1107',
      }),
    ).toBe('Martland HS. Punch drunk. JAMA. 1928;91(15):1103–1107.');
  });

  it('formats a document without a journal', () => {
    expect(
      vancouverReference({
        author: '{{Humanetics Innovative Solutions}}',
        title: 'Hybrid III 50th male dummy: technical product sheet',
        howpublished: 'Manufacturer product sheet',
        year: '2012',
      }),
    ).toBe(
      'Humanetics Innovative Solutions. Hybrid III 50th male dummy: technical product sheet. Manufacturer product sheet. 2012.',
    );
  });
});
