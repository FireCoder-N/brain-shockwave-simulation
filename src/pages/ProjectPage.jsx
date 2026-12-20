import { useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate, useParams } from 'react-router-dom';
import 'katex/dist/katex.min.css';
import SectionTabs from '../components/project/SectionTabs.jsx';
import MarkdownArticle from '../components/project/MarkdownArticle.jsx';
import Sources from '../components/Sources.jsx';
import { loadSections } from '../components/project/articles.js';
import { extractHeadings, numberHeadings } from '../components/project/headings.js';
import { citationOrder, renderCitations } from '../components/project/citations.js';
import useActiveHeading from '../components/project/useActiveHeading.js';

/** The last section, after the articles: the shared bibliography. */
const REFERENCES = 'references';

/**
 * Project page: one continuous document in numbered chapters (src/content/project/<lang>/). The
 * sidebar lists the chapters, highlights the one being read and unfolds its articles; clicking
 * glides there. Each chapter's title stays pinned at the top while it is being read. Citations
 * ([@key] in the Markdown) are numbered in order of first use and link to the numbered References.
 * Each chapter has its own link, /#/project/<section>, which the address bar follows while
 * scrolling. Loaded lazily (KaTeX + Markdown are large).
 */
export default function ProjectPage() {
  const { t, i18n } = useTranslation();
  const lang = i18n.resolvedLanguage ?? 'en';
  const { section: sectionParam } = useParams();
  const navigate = useNavigate();
  const [loaded, setLoaded] = useState(
    /** @type {{ lang: string, sections: import('../components/project/articles.js').Section[] } | null} */ (
      null
    ),
  );

  useEffect(() => {
    let cancelled = false;
    loadSections(lang).then((sections) => {
      if (!cancelled) setLoaded({ lang, sections });
    });
    return () => {
      cancelled = true;
    };
  }, [lang]);

  const sections = loaded?.lang === lang ? loaded.sections : null;

  // Citations: numbered by first use over the whole page, rendered as linked "[n]".
  const { cited, rendered } = useMemo(() => {
    const all = (sections ?? []).flatMap((s) => s.articles);
    const cited = citationOrder(all.map((a) => a.markdown));
    /** @type {Record<string, number>} */
    const numbers = Object.fromEntries(cited.map((key, i) => [key, i + 1]));
    /** @type {Record<string, string>} article name → Markdown with numbered citations */
    const rendered = Object.fromEntries(
      all.map((a) => [a.name, renderCitations(a.markdown, numbers)]),
    );
    return { cited, rendered };
  }, [sections]);

  // Headings and their automatic numbers (sections 1, 2, …; articles 3.1; subsections 3.1.2).
  const { tabs, numbers, ids, sectionOf } = useMemo(() => {
    const perSection = (sections ?? []).map((s) =>
      s.articles.flatMap((a) => extractHeadings(a.markdown)),
    );
    const numbers = numberHeadings(perSection);
    const tabs = [
      ...(sections ?? []).map((s, i) => ({
        id: s.id,
        number: String(i + 1),
        title: t(`project.sections.${s.id}`),
        headings: perSection[i].map((h) => ({ ...h, number: numbers[h.id] })),
      })),
      {
        id: REFERENCES,
        number: String((sections?.length ?? 0) + 1),
        title: t(`project.sections.${REFERENCES}`),
        headings: [],
      },
    ];
    /** @type {Record<string, string>} heading or section id → section id */
    const sectionOf = {};
    for (const tab of tabs) {
      sectionOf[tab.id] = tab.id;
      for (const h of tab.headings) sectionOf[h.id] = tab.id;
    }
    const ids = tabs.flatMap((tab) => [tab.id, ...tab.headings.map((h) => h.id)]);
    return { tabs, numbers, ids, sectionOf };
  }, [sections, t]);

  const activeHeading = useActiveHeading(ids);
  const activeSection = sectionOf[activeHeading] ?? tabs[0].id;

  // Opened at /#/project/<section>: jump there once the content is in place. Until the reader
  // has arrived there, the address bar must not follow the (not yet updated) scroll position.
  const arrived = useRef(!sectionParam);
  useEffect(() => {
    if (!sections || arrived.current) return;
    const target = sectionParam ? document.getElementById(sectionParam) : null;
    if (target) target.scrollIntoView();
    else arrived.current = true; // unknown section: stay at the top
  }, [sections, sectionParam]);

  // The address bar follows the section being read (replacing, so Back leaves the page).
  useEffect(() => {
    if (!sections) return;
    if (!arrived.current) {
      if (activeSection === sectionParam) arrived.current = true;
      return;
    }
    const atStart = !sectionParam && activeSection === tabs[0].id;
    if (!atStart && activeSection !== sectionParam) {
      navigate(`/project/${activeSection}`, { replace: true });
    }
  }, [activeSection, sectionParam, sections, tabs, navigate]);

  return (
    <div className="mx-auto grid w-full max-w-6xl grid-cols-1 gap-x-12 px-4 pb-16 lg:grid-cols-[16rem_minmax(0,1fr)]">
      <aside className="contents lg:block">
        <SectionTabs
          sections={tabs}
          activeSection={activeSection}
          activeHeading={activeHeading}
          label={t('project.contents')}
        />
      </aside>

      <article className="max-w-3xl min-w-0">
        <h1 className="sr-only">{t('project.title')}</h1>
        {!sections && <p className="mt-6 text-muted">{t('common.loading')}</p>}

        {sections?.map((s, i) => (
          <section
            key={s.id}
            id={s.id}
            aria-labelledby={`${s.id}-title`}
            className="scroll-mt-28 lg:scroll-mt-14"
          >
            <SectionHeader
              id={s.id}
              number={tabs[i].number}
              title={tabs[i].title}
              first={i === 0}
            />
            {s.articles.map((a) => (
              <div key={a.name} lang={a.translated ? undefined : 'en'}>
                {!a.translated && (
                  <p className="mt-10 rounded-lg border border-dashed border-line px-3 py-2 text-xs text-muted">
                    {t('project.untranslated')}
                  </p>
                )}
                <MarkdownArticle markdown={rendered[a.name]} numbers={numbers} />
              </div>
            ))}
          </section>
        ))}

        {sections && (
          <section
            id={REFERENCES}
            aria-labelledby={`${REFERENCES}-title`}
            className="scroll-mt-28 lg:scroll-mt-14"
          >
            <SectionHeader
              id={REFERENCES}
              number={tabs[tabs.length - 1].number}
              title={tabs[tabs.length - 1].title}
            />
            <div className="mt-6">
              <Sources keys={cited} />
            </div>
          </section>
        )}
      </article>
    </div>
  );
}

/**
 * A chapter's title. On large screens it stays pinned at the top, level with the sidebar, while
 * its chapter is being read; the next chapter's title pushes it away.
 * @param {{ id: string, number: string, title: string, first?: boolean }} props
 */
function SectionHeader({ id, number, title, first = false }) {
  return (
    <div
      className={`${first ? '' : 'mt-16'} border-b border-line bg-bg pt-6 pb-3 lg:sticky lg:top-14 lg:z-10`}
    >
      <h2 id={`${id}-title`} className="font-display text-2xl font-semibold sm:text-3xl">
        <span className="mr-3 text-accent tabular-nums">{number}</span>
        {title}
      </h2>
    </div>
  );
}
