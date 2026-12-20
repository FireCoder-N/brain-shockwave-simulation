import { useTranslation } from 'react-i18next';
import bibText from '../../references/references.bib?raw';
import { parseEntries, plain } from '../../scripts/lib/bibtex.mjs';
import { vancouverReference } from './project/referenceStyle.js';

/** references/references.bib, parsed at build time: key → fields. */
const ENTRIES = new Map(parseEntries(bibText).map((e) => [e.key, e.fields]));

/**
 * Numbered reference list in the style of the team's medical text, one entry per cited key, in
 * citation order: entry n is what the "[n]" markers in the text link to.
 *
 * @param {{ keys: string[] }} props  Cited keys, in order of first citation.
 */
export default function Sources({ keys }) {
  const { t } = useTranslation();
  const cited = keys.filter((key) => ENTRIES.has(key));
  if (cited.length === 0) {
    return <p className="text-muted">{t('project.noSources')}</p>;
  }
  return (
    <ol className="space-y-3 text-sm">
      {cited.map((key, i) => {
        const fields = /** @type {Record<string, string>} */ (ENTRIES.get(key));
        const doi = plain(fields.doi);
        const url = plain(fields.url);
        return (
          <li
            key={key}
            id={`ref-${key}`}
            className="grid scroll-mt-28 grid-cols-[2.5rem_minmax(0,1fr)] lg:scroll-mt-36"
          >
            <span className="text-muted tabular-nums">[{i + 1}]</span>
            <span>
              {vancouverReference(fields)}{' '}
              {doi ? (
                <a
                  href={`https://doi.org/${doi}`}
                  className="break-all text-accent hover:underline"
                  target="_blank"
                  rel="noreferrer"
                >
                  doi:{doi}
                </a>
              ) : (
                url && (
                  <a
                    href={url}
                    className="break-all text-accent hover:underline"
                    target="_blank"
                    rel="noreferrer"
                  >
                    {url}
                  </a>
                )
              )}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
