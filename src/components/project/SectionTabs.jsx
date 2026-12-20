import { useLayoutEffect, useRef, useState } from 'react';
import { scrollBehavior, scrollToId } from './useActiveHeading.js';

/**
 * @typedef {object} TabSection
 * @property {string} id
 * @property {string} number   "3"
 * @property {string} title
 * @property {(import('./headings.js').Heading & { number: string })[]} headings
 */

/**
 * Desktop: vertical tabs, one per section. A highlight slides to the section being read, and that
 * section's headings unfold beneath its tab.
 *
 * @param {{ sections: TabSection[], activeSection: string, activeHeading: string, label: string }} props
 */
function VerticalTabs({ sections, activeSection, activeHeading, label }) {
  const listRef = useRef(/** @type {HTMLOListElement | null} */ (null));
  const [indicator, setIndicator] = useState({ top: 0, height: 0 });

  // Keep the sliding highlight on the active tab, also while the heading lists fold and unfold.
  useLayoutEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const measure = () => {
      const tab = /** @type {HTMLElement | null} */ (
        list.querySelector(`[data-tab="${CSS.escape(activeSection)}"]`)
      );
      if (tab) setIndicator({ top: tab.offsetTop, height: tab.offsetHeight });
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(list);
    return () => observer.disconnect();
  }, [activeSection, sections]);

  return (
    <nav
      aria-label={label}
      className="sticky top-14 hidden max-h-[calc(100dvh-3.5rem)] overflow-y-auto pt-6 pb-6 lg:block"
    >
      <ol ref={listRef} className="relative space-y-1">
        <li
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 rounded-lg border-l-4 border-accent bg-accent-soft transition-[top,height] duration-300 ease-out motion-reduce:transition-none"
          style={{ top: indicator.top, height: indicator.height }}
        />
        {sections.map((s) => {
          const open = s.id === activeSection;
          return (
            <li key={s.id}>
              <a
                href={`#${s.id}`}
                data-tab={s.id}
                onClick={(e) => {
                  e.preventDefault();
                  scrollToId(s.id);
                }}
                aria-current={open ? 'true' : undefined}
                className={`relative flex items-baseline gap-2 rounded-lg px-3 py-2 font-display font-semibold transition-colors ${
                  open ? 'text-accent' : 'text-muted hover:text-fg'
                }`}
              >
                <span className="tabular-nums">{s.number}</span>
                {s.title}
              </a>
              {/* The headings unfold (grid rows 0fr → 1fr) when the section becomes active. */}
              <div
                className={`grid transition-[grid-template-rows] duration-300 ease-out motion-reduce:transition-none ${
                  open ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'
                }`}
              >
                <ol className="overflow-hidden text-sm" inert={!open}>
                  {s.headings.map((h) => (
                    <li key={h.id}>
                      <a
                        href={`#${h.id}`}
                        onClick={(e) => {
                          e.preventDefault();
                          scrollToId(h.id);
                        }}
                        aria-current={activeHeading === h.id ? 'location' : undefined}
                        className={`flex gap-2 rounded-md py-1 pr-2 transition-colors ${
                          h.level === 3 ? 'pl-10' : 'pl-5'
                        } ${
                          activeHeading === h.id
                            ? 'font-medium text-accent'
                            : 'text-muted hover:text-fg'
                        }`}
                      >
                        <span className="shrink-0 tabular-nums">{h.number}</span>
                        <span>{h.text}</span>
                      </a>
                    </li>
                  ))}
                </ol>
              </div>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

/**
 * Small screens: a horizontal strip of section tabs under the site header, swipeable, with the
 * active tab kept in view.
 *
 * @param {{ sections: TabSection[], activeSection: string, label: string }} props
 */
function TabStrip({ sections, activeSection, label }) {
  const stripRef = useRef(/** @type {HTMLDivElement | null} */ (null));

  useLayoutEffect(() => {
    const strip = stripRef.current;
    const tab = /** @type {HTMLElement | null} */ (
      strip?.querySelector(`[data-tab="${CSS.escape(activeSection)}"]`)
    );
    // Scroll the strip only (not the page) so the active tab is centered.
    if (strip && tab) {
      strip.scrollTo({
        left: tab.offsetLeft - (strip.clientWidth - tab.offsetWidth) / 2,
        behavior: scrollBehavior(),
      });
    }
  }, [activeSection]);

  return (
    <nav
      aria-label={label}
      className="sticky top-14 z-10 -mx-4 border-b border-line bg-bg/90 backdrop-blur lg:hidden"
    >
      <div ref={stripRef} className="flex gap-1 overflow-x-auto px-4 py-2">
        {sections.map((s) => {
          const active = s.id === activeSection;
          return (
            <a
              key={s.id}
              href={`#${s.id}`}
              data-tab={s.id}
              onClick={(e) => {
                e.preventDefault();
                scrollToId(s.id);
              }}
              aria-current={active ? 'true' : undefined}
              className={`shrink-0 rounded-lg px-3 py-1.5 text-sm font-medium whitespace-nowrap transition-colors ${
                active ? 'bg-accent-soft text-accent' : 'text-muted hover:text-fg'
              }`}
            >
              <span className="mr-1.5 tabular-nums">{s.number}</span>
              {s.title}
            </a>
          );
        })}
      </div>
    </nav>
  );
}

/**
 * The Project page's section tabs: vertical on large screens, a horizontal strip on small ones.
 * Both follow the reader's scroll position; clicking a tab glides to its section.
 *
 * @param {{ sections: TabSection[], activeSection: string, activeHeading: string, label: string }} props
 */
export default function SectionTabs(props) {
  return (
    <>
      <TabStrip sections={props.sections} activeSection={props.activeSection} label={props.label} />
      <VerticalTabs {...props} />
    </>
  );
}
