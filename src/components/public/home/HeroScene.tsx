'use client';

import { useEffect, useState } from 'react';
import { m, useReducedMotion } from 'framer-motion';
import { CalendarDays, Check, FileText, Home, KeyRound, PenLine, Send } from 'lucide-react';
import { EASE } from '../Reveal';

/* The handover: the host's phone (left) sends the contract, the guest's phone (right) signs it.
   Between them float what changes hands in a seasonal rental: contract, key, dates, deposit. */

function HostPhone() {
  return (
    <div className="kp-hp-screen">
      <div className="kp-hp-island" />
      <div className="kp-hp-label">Nouvelle réservation</div>
      <div className="kp-hp-name">Martin Dupont</div>
      <div className="kp-hp-rows">
        <span><CalendarDays size={12} strokeWidth={2} />12 → 19 juillet</span>
        <span><Home size={12} strokeWidth={2} />Gîte Les Lavandes</span>
      </div>
      <div className="kp-hp-amount"><span>Loyer</span><strong>1 400 €</strong></div>
      <div className="kp-hp-btn is-v"><Send size={12} strokeWidth={2.2} />Envoyer le contrat</div>
    </div>
  );
}

function GuestPhone() {
  return (
    <div className="kp-hp-screen">
      <div className="kp-hp-island" />
      <div className="kp-hp-label">Gîte Les Lavandes</div>
      <div className="kp-hp-name">Signez votre contrat</div>
      <div className="kp-hp-pad">
        <svg viewBox="0 0 120 40" fill="none">
          <path d="M6 28 C 14 10, 20 8, 23 22 S 30 38, 36 18 S 48 4, 52 20 C 55 30, 60 30, 66 20 C 71 12, 76 15, 75 25 C 74 32, 82 32, 90 22 L 114 18" stroke="#2C2C2A" strokeWidth="2" strokeLinecap="round" />
        </svg>
      </div>
      <div className="kp-hp-btn is-g"><Check size={12} strokeWidth={2.6} />Contrat signé</div>
      <div className="kp-hp-foot">eIDAS · horodaté 14:32</div>
    </div>
  );
}

const TOKENS = [
  { key: 'doc', r: -8, d: 0 },
  { key: 'key', r: 10, d: 0.6 },
  { key: 'cal', r: -4, d: 1.2 },
  { key: 'eur', r: 8, d: 0.3 },
  { key: 'sig', r: -3, d: 0.9 },
];

/* Paths are in % of the scene: on desktop the scene covers the whole card and the
   tokens arc above the headline; below it the scene is a band above the headline. */
const PATHS = {
  wide: {
    out: { left: ['20%', '20%', '50%', '80%', '80%'], top: ['44%', '10%', '5%', '10%', '38%'] },
    back: { left: ['80%', '80%', '50%', '20%', '20%'], top: ['62%', '13%', '9%', '13%', '64%'] },
  },
  narrow: {
    out: { left: ['24%', '30%', '50%', '70%', '76%'], top: ['72%', '30%', '8%', '30%', '62%'] },
    back: { left: ['76%', '66%', '50%', '34%', '24%'], top: ['82%', '90%', '92%', '90%', '84%'] },
  },
};

function useWide() {
  const [wide, setWide] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1040px)');
    const on = () => setWide(mq.matches);
    on();
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);
  return wide;
}

function Token({ k }: { k: string }) {
  if (k === 'doc') return <><FileText size={16} strokeWidth={1.9} /><span>Contrat.pdf</span></>;
  if (k === 'key') return <KeyRound size={22} strokeWidth={1.8} />;
  if (k === 'cal') return <><CalendarDays size={15} strokeWidth={1.9} /><span>12 → 19 juil.</span></>;
  if (k === 'eur') return <span className="kp-eur">€</span>;
  return <><PenLine size={15} strokeWidth={1.9} /><span>Signé</span></>;
}

export default function HeroScene() {
  const reduce = useReducedMotion();
  const path = PATHS[useWide() ? 'wide' : 'narrow'];
  return (
    <div className="kp-scene" aria-hidden>
      <m.div
        className="kp-hp is-left"
        initial={{ opacity: 0, x: -60, rotate: -22 }}
        animate={{ opacity: 1, x: 0, rotate: -14 }}
        transition={{ duration: 1.1, ease: EASE, delay: 0.15 }}
      >
        <HostPhone />
      </m.div>
      <m.div
        className="kp-hp is-right"
        initial={{ opacity: 0, x: 60, rotate: 22 }}
        animate={{ opacity: 1, x: 0, rotate: 13 }}
        transition={{ duration: 1.1, ease: EASE, delay: 0.25 }}
      >
        <GuestPhone />
      </m.div>

      {TOKENS.map((t) => (
        <m.div
          key={t.key}
          className={`kp-token kp-static is-${t.key}`}
          initial={{ opacity: 0, scale: 0.6, rotate: t.r }}
          animate={reduce ? { opacity: 1, scale: 1, rotate: t.r } : { opacity: 1, scale: 1, rotate: t.r, y: [0, -10, 0] }}
          transition={{
            opacity: { duration: 0.6, delay: 0.5 + t.d * 0.4 },
            scale: { type: 'spring', stiffness: 260, damping: 18, delay: 0.5 + t.d * 0.4 },
            y: { duration: 4 + t.d, repeat: Infinity, ease: 'easeInOut', delay: t.d },
          }}
        >
          <Token k={t.key} />
        </m.div>
      ))}

      {/* What travels: the contract goes out, the deposit comes back */}
      {!reduce && (
        <>
          <m.div
            key={`out-${path === PATHS.wide ? 'w' : 'n'}`}
            className="kp-token is-doc kp-travel"
            initial={{ left: path.out.left[0], top: path.out.top[0], opacity: 0, rotate: -12 }}
            animate={{ ...path.out, opacity: [0, 1, 1, 0], rotate: [-12, -4, 4, 8, 10] }}
            transition={{ default: { duration: 3.2, ease: ['easeIn', 'linear', 'linear', 'easeOut'], repeat: Infinity, repeatDelay: 3.4, delay: 1.6, times: [0, 0.3, 0.5, 0.7, 1] }, opacity: { duration: 3.2, repeat: Infinity, repeatDelay: 3.4, delay: 1.6, times: [0, 0.15, 0.85, 1] } }}
          >
            <Send size={14} strokeWidth={2} /><span>Contrat envoyé</span>
          </m.div>
          <m.div
            key={`back-${path === PATHS.wide ? 'w' : 'n'}`}
            className="kp-token is-eur kp-travel"
            initial={{ left: path.back.left[0], top: path.back.top[0], opacity: 0 }}
            animate={{ ...path.back, opacity: [0, 1, 1, 0], rotate: [0, -6, -10, -6, 0] }}
            transition={{ default: { duration: 3, ease: ['easeIn', 'linear', 'linear', 'easeOut'], repeat: Infinity, repeatDelay: 3.6, delay: 5, times: [0, 0.3, 0.5, 0.7, 1] }, opacity: { duration: 3, repeat: Infinity, repeatDelay: 3.6, delay: 5, times: [0, 0.15, 0.85, 1] } }}
          >
            <span className="kp-eur">€</span>
          </m.div>
        </>
      )}
    </div>
  );
}
