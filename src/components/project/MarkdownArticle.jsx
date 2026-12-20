import { Children, isValidElement, useMemo } from 'react';
import Markdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import { slugify } from './headings.js';
import { scrollToId } from './useActiveHeading.js';

/** Plain text of rendered children, to derive heading ids. @param {import('react').ReactNode} node @returns {string} */
function textOf(node) {
  return Children.toArray(node)
    .map((child) => {
      if (typeof child === 'string' || typeof child === 'number') return String(child);
      if (isValidElement(child)) {
        return textOf(
          /** @type {{ children?: import('react').ReactNode }} */ (child.props).children,
        );
      }
      return '';
    })
    .join('');
}

/** Heading number in front of the title (e.g. "3.2"), if it has one. @param {{ number?: string }} props */
function HeadingNumber({ number }) {
  return number ? <span className="mr-3 text-muted tabular-nums">{number}</span> : null;
}

/**
 * Elements for one article. Its ## and ### headings sit under the section's own heading (h2), so
 * they render one level lower: ## → h3, ### → h4.
 *
 * @param {Record<string, string>} numbers  Heading id → number
 * @returns {import('react-markdown').Components}
 */
const makeComponents = (numbers) => ({
  h2: ({ children }) => {
    const id = slugify(textOf(children));
    return (
      <h3
        id={id}
        className="mt-12 scroll-mt-28 border-b border-line pb-2 text-3xl font-semibold lg:scroll-mt-36"
      >
        <HeadingNumber number={numbers[id]} />
        {children}
      </h3>
    );
  },
  h3: ({ children }) => {
    const id = slugify(textOf(children));
    return (
      <h4 id={id} className="mt-8 scroll-mt-28 text-xl font-semibold lg:scroll-mt-36">
        <HeadingNumber number={numbers[id]} />
        {children}
      </h4>
    );
  },
  p: ({ children }) => <p className="mt-4 leading-relaxed">{children}</p>,
  a: ({ href = '', children }) => {
    if (href.startsWith('#')) {
      // In-page link: HashRouter owns the URL hash, so scroll instead of navigating.
      return (
        <a
          href={href}
          className="text-accent hover:underline"
          onClick={(e) => {
            e.preventDefault();
            scrollToId(href.slice(1));
          }}
        >
          {children}
        </a>
      );
    }
    const external = /^https?:/.test(href);
    return (
      <a
        href={href}
        className="text-accent hover:underline"
        {...(external ? { target: '_blank', rel: 'noreferrer' } : {})}
      >
        {children}
      </a>
    );
  },
  ul: ({ children }) => <ul className="mt-4 list-disc space-y-1.5 pl-6">{children}</ul>,
  ol: ({ children }) => <ol className="mt-4 list-decimal space-y-1.5 pl-6">{children}</ol>,
  blockquote: ({ children }) => (
    <blockquote className="mt-4 rounded-r-lg border-l-4 border-accent bg-surface px-4 py-1 text-muted">
      {children}
    </blockquote>
  ),
  table: ({ children }) => (
    <div className="mt-4 overflow-x-auto">
      <table className="w-full border-collapse text-sm">{children}</table>
    </div>
  ),
  th: ({ children }) => (
    <th className="border border-line bg-surface px-3 py-2 text-left font-semibold">{children}</th>
  ),
  td: ({ children }) => <td className="border border-line px-3 py-2">{children}</td>,
  code: ({ children }) => (
    <code className="rounded bg-surface-2 px-1.5 py-0.5 font-mono text-[0.9em]">{children}</code>
  ),
});

/**
 * Renders one Markdown article with GFM tables and KaTeX math.
 * @param {{ markdown: string, numbers?: Record<string, string> }} props
 */
export default function MarkdownArticle({ markdown, numbers = {} }) {
  const components = useMemo(() => makeComponents(numbers), [numbers]);
  return (
    <Markdown
      remarkPlugins={[remarkGfm, remarkMath]}
      rehypePlugins={[rehypeKatex]}
      components={components}
    >
      {markdown}
    </Markdown>
  );
}
