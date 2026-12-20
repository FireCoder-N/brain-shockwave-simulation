/**
 * URL fragment for a heading. Keeps letters of any script (Greek, Cyrillic, ...),
 * strips accents and punctuation: "Off-center blows" → "off-center-blows".
 * @param {string} text
 */
export function slugify(text) {
  return (
    text
      .toLowerCase()
      .normalize('NFKD')
      .replace(/[̀-ͯ]/g, '')
      .replace(/[^\p{L}\p{N}]+/gu, '-')
      .replace(/^-+|-+$/g, '') || 'section'
  );
}

/** @typedef {{ level: 2 | 3, text: string, id: string }} Heading */

/**
 * The ## and ### headings of a Markdown document (ignoring code and display-math blocks),
 * used to build the table of contents.
 * @param {string} markdown
 * @returns {Heading[]}
 */
export function extractHeadings(markdown) {
  /** @type {Heading[]} */
  const headings = [];
  let inFence = false;
  let inMath = false;
  for (const line of markdown.split(/\r?\n/)) {
    if (/^\s*```/.test(line)) inFence = !inFence;
    else if (/^\s*\$\$\s*$/.test(line)) inMath = !inMath;
    if (inFence || inMath) continue;
    const m = /^(#{2,3})\s+(.+?)\s*#*\s*$/.exec(line);
    if (m) {
      const text = m[2].trim();
      headings.push({ level: /** @type {2 | 3} */ (m[1].length), text, id: slugify(text) });
    }
  }
  return headings;
}

/**
 * Automatic numbers for the Project page: section n, its articles' ## headings n.1, n.2, …, and
 * their ### headings n.1.1, n.1.2, … Counting runs across all articles of a section.
 *
 * @param {Heading[][]} sections  The headings of each section, in order.
 * @returns {Record<string, string>}  Heading id → number, e.g. "3.2" or "5.1.4".
 */
export function numberHeadings(sections) {
  /** @type {Record<string, string>} */
  const numbers = {};
  sections.forEach((headings, s) => {
    let article = 0;
    let sub = 0;
    for (const h of headings) {
      if (h.level === 2) {
        article++;
        sub = 0;
        numbers[h.id] = `${s + 1}.${article}`;
      } else {
        sub++;
        numbers[h.id] = `${s + 1}.${article}.${sub}`;
      }
    }
  });
  return numbers;
}
