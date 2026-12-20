/**
 * Numbered citations for the Project page.
 *
 * In the Markdown, cite with the reference's key from references.bib: `[@walilko2005biomechanics]`,
 * or several at once: `[@holbourn1943mechanics; @kleiven2013why]`. References are numbered in the
 * order they are first cited on the whole page, and each citation is shown as "[n]" (or "[n, m]"),
 * every number linking to its entry in the numbered References list.
 */

/** A citation: "[@key]" or "[@key1; @key2]". */
const CITATION = /\[@([^\]\s;]+(?:\s*;\s*@[^\]\s;]+)*)\]/g;

/** Keys inside one citation's brackets. @param {string} inner */
const keysOf = (inner) => inner.split(';').map((k) => k.trim().replace(/^@/, ''));

/**
 * All cited keys, in order of first citation.
 * @param {string[]} markdowns  The articles, in page order.
 * @returns {string[]}
 */
export function citationOrder(markdowns) {
  /** @type {string[]} */
  const order = [];
  for (const md of markdowns) {
    for (const [, inner] of md.matchAll(CITATION)) {
      for (const key of keysOf(inner)) if (!order.includes(key)) order.push(key);
    }
  }
  return order;
}

/**
 * Replace every citation by its numbers, each a link to its entry: "[@a; @b]" → "[4, 5]".
 * @param {string} markdown
 * @param {Record<string, number>} numbers  Key → reference number.
 */
export function renderCitations(markdown, numbers) {
  return markdown.replace(CITATION, (_, inner) => {
    const links = keysOf(inner).map((key) => `[${numbers[key] ?? '?'}](#ref-${key})`);
    return `\\[${links.join(', ')}\\]`;
  });
}
