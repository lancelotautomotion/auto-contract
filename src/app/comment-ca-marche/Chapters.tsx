'use client';

import { useEffect, useRef, useState } from 'react';

/* The same quiet bars as the homepage hero, here driven by the scroll: each
   bar fills while its step crosses the middle of the screen. Transforms are
   written straight to the bars, so scrolling never re-renders React. */
export default function Chapters({ steps }: { steps: { n: string; short: string }[] }) {
  const bars = useRef<(HTMLElement | null)[]>([]);
  const [active, setActive] = useState(-1);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const articles = steps.map((s) => document.getElementById(`etape-${Number(s.n)}`));
    let frame = 0;
    let last = -2;
    let wasShown = false;
    const measure = () => {
      frame = 0;
      const anchor = window.innerHeight * 0.45;
      let now = -1;
      articles.forEach((el, i) => {
        if (!el) return;
        const r = el.getBoundingClientRect();
        const p = Math.min(1, Math.max(0, (anchor - r.top) / r.height));
        const bar = bars.current[i];
        if (bar) bar.style.transform = `scaleX(${p})`;
        if (p > 0) now = i;
      });
      if (now !== last) { last = now; setActive(now); }
      // Show the bar once the hero index has scrolled away (first step reaching the top)
      const first = articles[0]?.getBoundingClientRect().top ?? Infinity;
      const show = first < 60;
      if (show !== wasShown) { wasShown = show; setShown(show); }
    };
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(measure); };
    measure();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [steps]);

  // The hero already lists the steps: the bar only shows once that list is gone.
  return (
    <div className={`cm-chap-slot${shown ? ' is-on' : ''}`}>
    <nav className="cm-chap" aria-label="Les 5 étapes" aria-hidden={!shown || undefined}>
      <ol>
        {steps.map((s, i) => (
          <li key={s.n} className={i === active ? 'is-now' : i < active ? 'is-done' : ''}>
            <a href={`#etape-${Number(s.n)}`} tabIndex={shown ? undefined : -1} aria-current={i === active ? 'step' : undefined}>
              <span className="cm-chap-label"><b>{s.n}</b><span>{s.short}</span></span>
              <span className="cm-chap-track"><i ref={(el) => { bars.current[i] = el; }} /></span>
            </a>
          </li>
        ))}
      </ol>
    </nav>
    </div>
  );
}
