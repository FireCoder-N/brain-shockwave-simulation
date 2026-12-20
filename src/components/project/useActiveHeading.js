import { useEffect, useState } from 'react';

/**
 * Distance below the viewport top at which a heading counts as "current": the sticky site header,
 * plus the pinned chapter title (large screens) or the chapter strip (small screens), plus a gap.
 */
export function activeOffset() {
  return window.innerWidth >= 1024 ? 150 : 140;
}

/** Smooth scrolling, unless the visitor prefers reduced motion. @returns {ScrollBehavior} */
export function scrollBehavior() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
}

/** Scroll to an element by id (HashRouter owns the URL hash, so no #anchor navigation). @param {string} id */
export function scrollToId(id) {
  document.getElementById(id)?.scrollIntoView({ behavior: scrollBehavior() });
}

/**
 * The heading currently being read: the last one scrolled past activeOffset().
 * @param {string[]} ids  In page order. Must keep its identity while the headings don't change.
 */
export default function useActiveHeading(ids) {
  const [active, setActive] = useState('');
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const offset = activeOffset();
      let current = ids[0] ?? '';
      for (const id of ids) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= offset) current = id;
      }
      // At the very bottom, the last heading is current even if it can't reach the top.
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) {
        current = ids.at(-1) ?? current;
      }
      setActive(current);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [ids]);
  return active;
}
