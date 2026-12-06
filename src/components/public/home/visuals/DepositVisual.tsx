'use client';

import { useState } from 'react';
import { AnimatePresence, m } from 'framer-motion';
import { BellRing, Check, PenLine, Send } from 'lucide-react';
import { EASE } from '../../Reveal';

const LOG = [
  { icon: Send, title: 'Contrat envoyé', sub: 'Email au nom de votre gîte', time: 'Lun. 09:12' },
  { icon: BellRing, title: 'Relance automatique', sub: 'Contrat non signé à J+2', time: 'Mer. 09:00' },
  { icon: PenLine, title: 'Contrat signé', sub: 'Depuis un téléphone, en 28 s', time: 'Mer. 14:32' },
];

export default function DepositVisual() {
  const [paid, setPaid] = useState(false);
  return (
    <div className="kp-tl">
      {LOG.map((l, i) => (
        <m.div
          key={l.title}
          className="kp-tl-item"
          initial={{ opacity: 0, x: -16 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6, ease: EASE, delay: 0.1 + i * 0.12 }}
          aria-hidden
        >
          <span className="kp-tl-ico"><l.icon size={17} strokeWidth={1.9} /></span>
          <span><strong>{l.title}</strong><small>{l.sub}</small></span>
          <span className="kp-tl-time">{l.time}</span>
        </m.div>
      ))}
      <m.div
        className="kp-tl-item kp-tl-final"
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: EASE, delay: 0.5 }}
      >
        <span>
          <strong>Acompte · 420 €</strong>
          <AnimatePresence mode="wait" initial={false}>
            <m.small key={paid ? 'p' : 'w'} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.22 }} role="status">
              {paid ? 'Contrat signé envoyé au locataire' : 'Virement attendu'}
            </m.small>
          </AnimatePresence>
        </span>
        <button type="button" className={`kp-deposit-btn${paid ? ' is-done' : ''}`} onClick={() => setPaid((p) => !p)} aria-pressed={paid}>
          {paid ? <><Check size={15} strokeWidth={2.6} /> Reçu</> : 'Acompte reçu'}
        </button>
      </m.div>
    </div>
  );
}
