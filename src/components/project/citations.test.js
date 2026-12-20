import { describe, expect, it } from 'vitest';
import { citationOrder, renderCitations } from './citations.js';

describe('citations', () => {
  const pages = ['First [@b], then [@a; @c].', 'Again [@a], and new [@d].'];

  it('numbers references in order of first citation across the page', () => {
    expect(citationOrder(pages)).toEqual(['b', 'a', 'c', 'd']);
  });

  it('shows each citation as linked numbers in brackets', () => {
    const numbers = { b: 1, a: 2, c: 3, d: 4 };
    expect(renderCitations(pages[0], numbers)).toBe(
      'First \\[[1](#ref-b)\\], then \\[[2](#ref-a), [3](#ref-c)\\].',
    );
  });

  it('leaves ordinary links and brackets alone', () => {
    const md = 'See [Spherical coordinates](#spherical-coordinates) and [0, 1].';
    expect(citationOrder([md])).toEqual([]);
    expect(renderCitations(md, {})).toBe(md);
  });
});
