/**
 * Project-page content: one folder per section, one Markdown file per article:
 *
 *   src/content/project/<lang>/NN-<section>/NN-<article>.md
 *
 * Sections and articles are shown in file-name order; the section id is the folder name without
 * its number ("03-medicine" → "medicine"), its title the translation `project.sections.<id>`.
 * English defines the list; a missing translation falls back to English.
 */
const FILES = import.meta.glob('../../content/project/*/*/*.md', {
  query: '?raw',
  import: 'default',
});

/** @type {Record<string, Record<string, () => Promise<unknown>>>} "NN-section/NN-article" → lang → loader */
const INDEX = {};
for (const [path, load] of Object.entries(FILES)) {
  const [, lang, name] = /\/([^/]+)\/([^/]+\/[^/]+)\.md$/.exec(path) ?? [];
  if (lang && name) (INDEX[name] ??= {})[lang] = load;
}

/** @typedef {{ name: string, markdown: string, translated: boolean }} Article */
/** @typedef {{ id: string, articles: Article[] }} Section */

/** "03-medicine" → "medicine" @param {string} folder */
export function sectionId(folder) {
  return folder.replace(/^\d+-/, '');
}

/**
 * @param {string} lang
 * @returns {Promise<Section[]>}
 */
export async function loadSections(lang) {
  const names = Object.keys(INDEX)
    .filter((name) => INDEX[name].en)
    .sort();
  const articles = await Promise.all(
    names.map(async (name) => {
      const translated = lang === 'en' || Boolean(INDEX[name][lang]);
      const load = INDEX[name][translated ? lang : 'en'];
      return { name, markdown: /** @type {string} */ (await load()), translated };
    }),
  );
  /** @type {Section[]} */
  const sections = [];
  for (const article of articles) {
    const id = sectionId(article.name.split('/')[0]);
    if (sections.at(-1)?.id !== id) sections.push({ id, articles: [] });
    /** @type {Section} */ (sections.at(-1)).articles.push(article);
  }
  return sections;
}
