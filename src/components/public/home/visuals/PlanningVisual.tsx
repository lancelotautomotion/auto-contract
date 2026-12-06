'use client';

import { m } from 'framer-motion';
import { EASE } from '../../Reveal';

const DOW = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];
// July 2026 starts on a Wednesday: weeks rendered Monday-first.
const WEEKS = [
  [29, 30, 1, 2, 3, 4, 5],
  [6, 7, 8, 9, 10, 11, 12],
  [13, 14, 15, 16, 17, 18, 19],
  [20, 21, 22, 23, 24, 25, 26],
];
const STATUS = {
  signed: { bg: '#D1EDD4', ink: '#2D6A31', label: 'Signé' },
  sent: { bg: '#DAD7F0', ink: '#5B52B5', label: 'Contrat envoyé' },
  wait: { bg: '#FCE3B0', ink: '#7A5C00', label: 'En attente' },
  ical: { bg: '#E4E2DE', ink: '#5E5E5B', label: 'Airbnb (iCal)' },
} as const;
type S = keyof typeof STATUS;
// [week, startCol, span, name, status]
const BARS: [number, number, number, string, S][] = [
  [0, 2, 4, 'Léa B.', 'signed'],
  [0, 6, 1, '', 'ical'],
  [1, 0, 3, 'Airbnb', 'ical'],
  [1, 4, 3, 'Martin D.', 'signed'],
  [2, 0, 3, 'Martin D.', 'signed'],
  [2, 4, 3, 'Charline L.', 'sent'],
  [3, 0, 2, '', 'sent'],
  [3, 3, 4, 'Pierre A.', 'wait'],
];

export default function PlanningVisual() {
  return (
    <div className="kp-plan" aria-hidden>
      <div className="kp-plan-head">
        <strong>Juillet 2026</strong>
        <span>Gîte Les Lavandes</span>
      </div>
      <div className="kp-plan-dow">{DOW.map((d, i) => <span key={i}>{d}</span>)}</div>
      {WEEKS.map((w, wi) => (
        <div key={wi} className="kp-plan-week">
          {w.map((d, di) => <span key={di} style={wi === 0 && di < 2 ? { opacity: 0.35 } : undefined}>{d}</span>)}
          {BARS.filter((b) => b[0] === wi).map(([, col, span, name, st], bi) => (
            <m.span
              key={bi}
              className="kp-plan-bar"
              style={{
                left: `calc(${(col / 7) * 100}% + 3px)`,
                width: `calc(${(span / 7) * 100}% - 6px)`,
                background: STATUS[st].bg,
                color: STATUS[st].ink,
              }}
              initial={{ scaleX: 0, opacity: 0 }}
              animate={{ scaleX: 1, opacity: 1 }}
              transition={{ duration: 0.8, ease: EASE, delay: 0.15 + wi * 0.12 + bi * 0.06 }}
            >
              {name}
            </m.span>
          ))}
        </div>
      ))}
      <div className="kp-plan-legend">
        {(Object.keys(STATUS) as S[]).map((k) => (
          <span key={k}><i style={{ background: STATUS[k].bg }} />{STATUS[k].label}</span>
        ))}
      </div>
    </div>
  );
}
