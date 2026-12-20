import { describe, expect, it } from 'vitest';
import { extractHeadings, numberHeadings, slugify } from './headings.js';

describe('slugify', () => {
  it('makes URL-friendly ids in any script', () => {
    expect(slugify('Off-center blows')).toBe('off-center-blows');
    expect(slugify('The Kelvin–Voigt model')).toBe('the-kelvin-voigt-model');
    expect(slugify('Σφαιρικές συντεταγμένες')).toBe('σφαιρικες-συντεταγμενες');
    expect(slugify('Сферне координате')).toBe('сферне-координате');
    expect(slugify('Introdução')).toBe('introducao');
    expect(slugify('!!!')).toBe('section');
  });
});

describe('extractHeadings', () => {
  it('finds ## and ### headings, skipping code and math blocks', () => {
    const md = [
      '# Title is not listed',
      '## First',
      'text',
      '```',
      '## not a heading (code)',
      '```',
      '$$',
      '## not a heading (math)',
      '$$',
      '### Second ##',
    ].join('\n');
    expect(extractHeadings(md)).toEqual([
      { level: 2, text: 'First', id: 'first' },
      { level: 3, text: 'Second', id: 'second' },
    ]);
  });
});

describe('numberHeadings', () => {
  it('numbers sections, articles and subsections, restarting per section', () => {
    /** @param {2 | 3} level @param {string} id */
    const h = (level, id) => ({ level, text: id, id });
    expect(
      numberHeadings([[h(2, 'a'), h(3, 'a1'), h(3, 'a2'), h(2, 'b'), h(3, 'b1')], [h(2, 'c')]]),
    ).toEqual({ a: '1.1', a1: '1.1.1', a2: '1.1.2', b: '1.2', b1: '1.2.1', c: '2.1' });
  });
});
