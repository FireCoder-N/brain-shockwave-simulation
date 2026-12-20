import { useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate, useParams } from 'react-router-dom';
import 'katex/dist/katex.min.css';
import SectionTabs from '../components/project/SectionTabs.jsx';
import MarkdownArticle from '../components/project/MarkdownArticle.jsx';
import Sources from '../components/Sources.jsx';
import { loadSections } from '../components/project/articles.js';
import { extractHeadings, numberHeadings } from '../components/project/headings.js';
import useActiveHeading from '../components/project/useActiveHeading.js';

/** The last section, after the articles: the shared bibliography. */
const REFERENCES = 'references';

/**
 * Project page: one continuous document in numbered sections (src/content/project/<lang>/), shown
 * like browser tabs. The tab of the section being read is highlighted and its headings unfold;
 * clicking a tab glides to it. Each section has its own link, /#/project/<section>, which the
 * address bar follows while scrolling. Loaded lazily (KaTeX + Markdown are large).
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
    <div className="mx-auto grid w-full max-w-6xl grid-cols-1 gap-x-12 px-4 pb-16 lg:grid-cols-[16rem_minmax(0,1fr)] lg:pt-14">
      <aside className="contents lg:block">
        <SectionTabs
          sections={tabs}
          activeSection={activeSection}
          activeHeading={activeHeading}
          label={t('project.contents')}
        />
      </aside>

      <article className="max-w-3xl min-w-0 pt-8 lg:pt-0">
        <h1 className="text-4xl font-bold sm:text-5xl">{t('project.title')}</h1>
        {!sections && <p className="mt-6 text-muted">{t('common.loading')}</p>}

        {sections?.map((s, i) => (
          <section key={s.id} aria-labelledby={s.id}>
            <SectionHeader id={s.id} number={tabs[i].number} title={tabs[i].title} />
            {s.articles.map((a) => (
              <div key={a.name} lang={a.translated ? undefined : 'en'}>
                {!a.translated && (
                  <p className="mt-10 rounded-lg border border-dashed border-line px-3 py-2 text-xs text-muted">
                    {t('project.untranslated')}
                  </p>
                )}
                <MarkdownArticle markdown={a.markdown} numbers={numbers} />
              </div>
            ))}
          </section>
        ))}

        {sections && (
          <section aria-labelledby={REFERENCES}>
            <SectionHeader
              id={REFERENCES}
              number={tabs[tabs.length - 1].number}
              title={tabs[tabs.length - 1].title}
            />
            <div className="mt-6">
              <Sources />
            </div>
          </section>
        )}
      </article>
    </div>
  );
}

/**
 * A section's heading, drawn as a folder tab standing on a line, so each section reads like a
 * page of its own.
 * @param {{ id: string, number: string, title: string }} props
 */
function SectionHeader({ id, number, title }) {
  return (
    <div className="mt-16 flex items-end">
      <h2
        id={id}
        className="scroll-mt-32 rounded-t-xl border border-b-0 border-line bg-surface px-5 pt-3 pb-2 font-display text-2xl font-semibold sm:text-3xl lg:scroll-mt-20"
      >
        <span className="mr-3 text-accent tabular-nums">{number}</span>
        {title}
      </h2>
      <div className="flex-1 border-b border-line" />
    </div>
  );
}
