'use client';

import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, m, useInView, useReducedMotion } from 'framer-motion';
import { Check } from 'lucide-react';
import { EASE } from '../Reveal';

const STEPS = ['Généré', 'Envoyé', 'Ouvert', 'Signé'];
// 0..3 = contract steps, 4 = deposit received
const DURATIONS = [1500, 1500, 1700, 2200, 3600];
const SIGNATURE = 'M8 46 C 20 18, 30 14, 34 34 S 44 60, 54 30 S 70 8, 76 32 C 80 46, 86 48, 96 30 C 104 16, 112 22, 110 38 C 108 50, 120 50, 132 34 C 140 24, 150 26, 158 36 L 196 30';

export default function HeroStage() {
  const reduce = useReducedMotion();
  const root = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const inView = useInView(root, { amount: 0.25 });
  const [phase, setPhase] = useState(0);
  const shown = reduce ? 4 : phase;

  useEffect(() => {
    if (reduce || !inView) return;
    const t = setTimeout(() => setPhase((p) => (p + 1) % 5), DURATIONS[phase]);
    return () => clearTimeout(t);
  }, [phase, inView, reduce]);

  // Subtle 3D tilt that follows the pointer (desktop only, written straight to the DOM)
  useEffect(() => {
    const el = root.current;
    const p = panel.current;
    if (!el || !p || reduce) return;
    if (!window.matchMedia('(hover: hover) and (pointer: fine) and (min-width: 1040px)').matches) return;
    let raf = 0;
    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        p.style.setProperty('--ry', `${(x * 5).toFixed(2)}deg`);
        p.style.setProperty('--rx', `${(-y * 4).toFixed(2)}deg`);
      });
    };
    const onLeave = () => {
      p.style.setProperty('--ry', '0deg');
      p.style.setProperty('--rx', '0deg');
    };
    el.addEventListener('pointermove', onMove);
    el.addEventListener('pointerleave', onLeave);
    return () => {
      cancelAnimationFrame(raf);
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerleave', onLeave);
    };
  }, [reduce]);

  const signed = shown >= 3;
  const paid = shown >= 4;

  return (
    <div className="kp-stage" ref={root} aria-label="Aperçu de Kordia : un contrat passe de généré à signé, puis l'acompte est reçu" role="img">
      <div className="kp-stage-panel" ref={panel}>
        <div className="kp-island" aria-hidden />
        <AnimatePresence>
          {signed && (
            <m.div
              key="toast"
              className="kp-toast"
              aria-hidden
              initial={{ opacity: 0, x: '-50%', y: -6, scaleX: 0.4, scaleY: 0.8 }}
              animate={{ opacity: 1, x: '-50%', y: 0, scaleX: 1, scaleY: 1 }}
              exit={{ opacity: 0, x: '-50%', scaleX: 0.4, scaleY: 0.8, transition: { duration: 0.25 } }}
              transition={{ type: 'spring', stiffness: 380, damping: 26 }}
            >
              <span className="kp-toast-av">MD</span>
              <strong>{paid ? 'Acompte reçu · 420 €' : 'Martin D. a signé'}</strong>
              <span>à l&apos;instant</span>
            </m.div>
          )}
        </AnimatePresence>

        <div className="kp-stage-grid" aria-hidden>
          <div className="kp-w kp-w-light">
            <div className="kp-w-label">Contrat de location saisonnière</div>
            <div className="kp-w-title">Gîte Les Lavandes · Été</div>
            <div className="kp-contract-rows">
              <div><span>Locataire</span><strong>Martin Dupont</strong></div>
              <div><span>Séjour</span><strong className="kp-num">12 → 19 juillet</strong></div>
              <div><span>Loyer</span><strong className="kp-num">1 400 €</strong></div>
              <div><span>Acompte</span><strong className="kp-num">420 €</strong></div>
            </div>
            <div className={`kp-sig${signed ? ' is-done' : ''}`}>
              {!signed && <span className="kp-sig-hint">{shown >= 2 ? 'Le locataire lit le contrat…' : 'Signature du locataire'}</span>}
              {signed && (
                <>
                  <svg viewBox="0 0 200 64" fill="none">
                    <m.path
                      d={SIGNATURE}
                      stroke="#2C2C2A"
                      strokeWidth="2.4"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      initial={{ pathLength: reduce ? 1 : 0 }}
                      animate={{ pathLength: 1 }}
                      transition={{ duration: 1.1, ease: EASE }}
                    />
                  </svg>
                  <span className="kp-sig-stamp">eIDAS · 14:32</span>
                </>
              )}
            </div>
            <div className="kp-steps">
              <div className="kp-steps-track">
                <div
                  className={`kp-steps-fill${signed ? ' is-done' : ''}`}
                  style={{ transform: `scaleX(${Math.min(shown, 3) / 3})` }}
                />
              </div>
              {STEPS.map((s, i) => {
                const on = i <= Math.min(shown, 3);
                return (
                  <div key={s} className={`kp-step${on ? ' is-on' : ''}${signed ? ' is-done' : ''}`}>
                    <i>{on && <Check size={11} strokeWidth={3.2} />}</i>
                    {s}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="kp-stage-side">
            <div className="kp-w kp-w-glass kp-stage-cal">
              <div className="kp-w-label">Planning · juillet</div>
              <div className="kp-mini-cal">
                <div className="kp-mini-days">
                  {Array.from({ length: 14 }, (_, i) => <span key={i}>{i + 8}</span>)}
                </div>
                <div className="kp-mini-row">
                  <m.div
                    className={`kp-mini-bar ${signed ? 'kp-bar-signed' : 'kp-bar-sent'}`}
                    style={{ left: `${(4 / 14) * 100}%`, width: `${(7 / 14) * 100}%` }}
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: 1 }}
                    transition={{ duration: 0.9, ease: EASE, delay: 0.5 }}
                  >
                    Martin D.
                  </m.div>
                </div>
                <div className="kp-mini-row">
                  <m.div
                    className="kp-mini-bar kp-bar-signed"
                    style={{ left: 0, width: `${(3 / 14) * 100}%` }}
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: 1 }}
                    transition={{ duration: 0.9, ease: EASE, delay: 0.6 }}
                  >
                    Léa B.
                  </m.div>
                  <m.div
                    className="kp-mini-bar kp-bar-wait"
                    style={{ left: `${(11 / 14) * 100}%`, width: `${(3 / 14) * 100}%` }}
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: 1 }}
                    transition={{ duration: 0.9, ease: EASE, delay: 0.75 }}
                  >
                    Pierre A.
                  </m.div>
                </div>
              </div>
            </div>

            <div className="kp-w kp-w-glass kp-deposit">
              <div className="kp-deposit-top">
                <div>
                  <div className="kp-w-label">Acompte</div>
                  <div className="kp-deposit-amount">420 €</div>
                </div>
                <span className={`kp-chip ${paid ? 'kp-chip-ok' : signed ? 'kp-chip-wait' : 'kp-chip-sent'}`}>
                  {paid ? <><Check size={12} strokeWidth={3} /> Reçu</> : signed ? 'En attente' : 'Après signature'}
                </span>
              </div>
              <div className="kp-deposit-meter">
                <div className="kp-deposit-track">
                  <div className={`kp-deposit-fill${paid ? ' is-ok' : ''}`} style={{ transform: `scaleX(${paid ? 1 : signed ? 0.35 : 0.08})` }} />
                </div>
                <div className="kp-deposit-meta"><span>30 % du loyer</span><span>Solde 980 € à l&apos;arrivée</span></div>
              </div>
              <div className="kp-deposit-log">
                <div><i />Relance automatique si non signé à J+2</div>
                <div><i />{paid ? 'Contrat signé envoyé au locataire' : 'PDF archivé à la signature'}</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
