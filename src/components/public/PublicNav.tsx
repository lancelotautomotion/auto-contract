'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { AnimatePresence, m } from 'framer-motion';
import { ArrowRight, ArrowUpRight, Menu, Moon, Sun, X } from 'lucide-react';
import { useTheme } from '@/providers/ThemeProvider';
import { EASE } from './Reveal';

const LINKS = [
  { href: '/comment-ca-marche', label: 'Comment ça marche' },
  { href: '/#fonctionnalites', label: 'Fonctionnalités' },
  { href: '/#tarifs', label: 'Tarifs' },
  { href: '/a-propos', label: 'À propos' },
  { href: '/contact', label: 'Contact' },
];

function ThemeButton() {
  const { toggle } = useTheme();
  return (
    <button type="button" className="kp-icon-btn kp-theme" onClick={toggle} aria-label="Basculer entre mode clair et mode sombre">
      <Moon className="kp-moon" size={18} strokeWidth={1.8} />
      <Sun className="kp-sun" size={18} strokeWidth={1.8} />
    </button>
  );
}

export default function PublicNav({ solid = false }: { solid?: boolean }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const firstLink = useRef<HTMLAnchorElement>(null);
  const burger = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    firstLink.current?.focus();
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    window.addEventListener('keydown', onKey);
    const trigger = burger.current;
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
      trigger?.focus();
    };
  }, [open]);

  const close = () => setOpen(false);
  const current = (href: string) => (pathname === href ? 'page' : undefined);

  return (
    <>
      <a className="kp-skip" href="#contenu">Aller au contenu</a>
      <header className={`kp-nav${scrolled ? ' is-scrolled' : ''}${solid ? ' is-solid' : ''}`}>
        <nav className="kp-nav-bar" aria-label="Navigation principale">
          <Link className="kp-nav-logo" href="/" aria-label="Kordia, accueil">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="kp-logo-ink" src="/logotype_KORDIA.svg" alt="Kordia" width={113} height={30} />
          </Link>
          <ul className="kp-nav-links">
            {LINKS.map((l) => (
              <li key={l.href}><Link href={l.href} aria-current={current(l.href)}>{l.label}</Link></li>
            ))}
          </ul>
          <div className="kp-nav-actions">
            <ThemeButton />
            <Link className="kp-btn kp-btn-ghost kp-btn-sm kp-nav-signin" href="/sign-in">Se connecter</Link>
            <Link className="kp-btn kp-btn-violet kp-btn-sm kp-nav-cta" href="/sign-up">Essai gratuit</Link>
            <button
              ref={burger}
              type="button"
              className="kp-icon-btn kp-burger"
              aria-label="Ouvrir le menu"
              aria-expanded={open}
              aria-controls="kp-menu"
              onClick={() => setOpen(true)}
            >
              <Menu size={20} strokeWidth={2} />
            </button>
          </div>
        </nav>
      </header>

      <AnimatePresence>
        {open && (
          <m.div
            id="kp-menu"
            className="kp-sheet"
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.2 } }}
            transition={{ duration: 0.25 }}
          >
            <div className="kp-sheet-head">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img className="kp-logo-ink" src="/logotype_KORDIA.svg" alt="Kordia" width={113} height={30} />
              <div className="kp-nav-actions">
                <ThemeButton />
                <button type="button" className="kp-icon-btn kp-burger" aria-label="Fermer le menu" onClick={close}>
                  <X size={20} strokeWidth={2} />
                </button>
              </div>
            </div>
            <m.ul
              className="kp-sheet-links"
              initial="hidden"
              animate="show"
              variants={{ hidden: {}, show: { transition: { staggerChildren: 0.045, delayChildren: 0.05 } } }}
            >
              {[{ href: '/', label: 'Accueil' }, ...LINKS, { href: '/#temoignages', label: 'Avis' }].map((l, i) => (
                <m.li
                  key={l.href}
                  variants={{ hidden: { opacity: 0, y: 18 }, show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: EASE } } }}
                >
                  <Link ref={i === 0 ? firstLink : undefined} href={l.href} onClick={close} aria-current={current(l.href)}>
                    {l.label}
                    <ArrowUpRight size={20} strokeWidth={1.8} />
                  </Link>
                </m.li>
              ))}
            </m.ul>
            <m.div
              className="kp-sheet-cta"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: EASE, delay: 0.25 }}
            >
              <Link className="kp-btn kp-btn-violet kp-btn-lg kp-btn-block" href="/sign-up" onClick={close}>
                Démarrer l&apos;essai gratuit <ArrowRight size={18} strokeWidth={2} />
              </Link>
              <Link className="kp-btn kp-btn-ghost kp-btn-lg kp-btn-block" href="/sign-in" onClick={close}>
                Se connecter
              </Link>
            </m.div>
          </m.div>
        )}
      </AnimatePresence>
    </>
  );
}
