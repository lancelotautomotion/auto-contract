'use client';

import { useEffect } from 'react';

/* Last resort so the page never scrolls: when Clerk's form (whose height we
   do not control) is taller than the card, the form zooms out just enough to
   fit. Zoom changes layout size, unlike transform, so nothing overflows. */
export default function AuthFit() {
  useEffect(() => {
    const card = document.querySelector<HTMLElement>('.ka-card');
    const main = document.querySelector<HTMLElement>('.ka-main');
    const form = document.querySelector<HTMLElement>('.ka-form');
    if (!card || !main || !form) return;

    let raf = 0;
    const fit = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const active = document.activeElement;
        if (active instanceof HTMLInputElement && form.contains(active) && window.innerWidth < 720) return;
        main.style.setProperty('--ka-zoom', '1');
        const over = card.scrollHeight - card.clientHeight;
        if (over <= 0) return;
        const h = form.getBoundingClientRect().height;
        const z = Math.max(0.72, Math.min(1, (h - over - 2) / h));
        main.style.setProperty('--ka-zoom', z.toFixed(3));
      });
    };

    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(card);
    const mo = new MutationObserver(fit);
    mo.observe(form, { childList: true, subtree: true });
    document.fonts?.ready.then(fit);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); mo.disconnect(); };
  }, []);

  return null;
}
