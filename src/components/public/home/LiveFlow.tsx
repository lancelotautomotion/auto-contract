'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { AnimatePresence, m, useInView } from 'framer-motion';
import { BellRing, Check, Eye, FileText, Inbox, Mail, Pause, PenLine, Play, Wallet } from 'lucide-react';
import { EASE, Reveal } from '../Reveal';
import { useReduced } from '../useReduced';

/* One booking followed live, from the request to the deposit. The steps on the left drive
   the stage on the right; it plays by itself while visible and stops as soon as someone clicks. */

const STEPS = [
  { icon: Inbox, time: '14:02', title: 'Demande reçue', text: 'Martin remplit votre lien de réservation : dates, voyageurs, coordonnées.', toast: 'Nouvelle demande · Martin D.' },
  { icon: FileText, time: '14:03', title: 'Contrat généré', text: 'Les balises de votre modèle se remplissent avec sa réservation.', toast: 'Contrat prêt · Gîte Les Lavandes' },
  { icon: Mail, time: '14:03', title: 'Envoyé par email', text: 'Il reçoit le contrat au nom de votre gîte, avec un lien pour signer.', toast: 'Contrat envoyé à Martin D.' },
  { icon: Eye, time: '14:28', title: 'Ouvert par le locataire', text: 'Vous savez quand il l’a lu. S’il traîne, la relance part seule à J+2.', toast: 'Martin D. lit le contrat' },
  { icon: PenLine, time: '14:32', title: 'Signé, horodaté', text: 'Signature eIDAS du doigt, sur son téléphone. Le PDF signé vous arrive aussi.', toast: 'Martin D. a signé' },
  { icon: Wallet, time: 'J+2', title: 'Acompte reçu', text: 'Un clic sur « Acompte reçu » et la réservation passe au vert.', toast: 'Acompte reçu · 420 €' },
];
const DURATION = 2800;
const SIGNATURE = 'M8 46 C 20 18, 30 14, 34 34 S 44 60, 54 30 S 70 8, 76 32 C 80 46, 86 48, 96 30 C 104 16, 112 22, 110 38 C 108 50, 120 50, 132 34 C 140 24, 150 26, 158 36 L 196 30';

const ROWS = [
  { label: 'Locataire', tag: '[Nom client]', value: 'Martin Dupont' },
  { label: 'Séjour', tag: '[Dates]', value: '12 → 19 juillet' },
  { label: 'Loyer', tag: '[Loyer €]', value: '1 400 €' },
  { label: 'Acompte', tag: '[Acompte €]', value: '420 €' },
];

function Swap({ k, children, className }: { k: string; children: React.ReactNode; className?: string }) {
  return (
    <AnimatePresence mode="popLayout" initial={false}>
      <m.span
        key={k}
        className={className}
        initial={{ opacity: 0, y: 8, filter: 'blur(4px)' }}
        animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
        exit={{ opacity: 0, y: -8, filter: 'blur(4px)' }}
        transition={{ duration: 0.35, ease: EASE }}
      >
        {children}
      </m.span>
    </AnimatePresence>
  );
}

export default function LiveFlow() {
  const reduce = useReduced();
  const uid = useId();
  const root = useRef<HTMLDivElement>(null);
  const inView = useInView(root, { amount: 0.35 });
  const [step, setStep] = useState(0);
  const [auto, setAuto] = useState(true);
  const playing = auto && !reduce;

  useEffect(() => {
    if (!playing || !inView) return;
    const t = setTimeout(() => setStep((s) => (s + 1) % STEPS.length), step === STEPS.length - 1 ? DURATION * 1.6 : DURATION);
    return () => clearTimeout(t);
  }, [step, playing, inView]);

  const pick = (i: number) => {
    setAuto(false);
    setStep(i);
  };

  const filled = step >= 1;
  const sent = step >= 2;
  const opened = step >= 3;
  const signed = step >= 4;
  const paid = step >= 5;
  const current = STEPS[step];

  return (
    <section className="kp-section kp-flow-sec" aria-labelledby={`${uid}-title`}>
      <div className="kp-wrap">
        <Reveal className="kp-head">
          <p className="kp-eyebrow is-v">En direct</p>
          <h2 id={`${uid}-title`} className="kp-h2">Une réservation, <span className="kp-v">de la demande à l&apos;acompte.</span></h2>
          <p className="kp-lead">Suivez Martin, qui réserve une semaine au Gîte Les Lavandes. Chaque étape se passe sans vous, et vous voyez tout.</p>
        </Reveal>

        <Reveal className="kp-flow" delay={0.05}>
          <div className="kp-flow-steps" ref={root}>
            <ol className="kp-flow-list">
              {STEPS.map((s, i) => {
                const Icon = s.icon;
                const state = i < step ? 'is-done' : i === step ? 'is-now' : '';
                return (
                  <li key={s.title}>
                    <button
                      type="button"
                      className={`kp-flow-step ${state}`}
                      aria-current={i === step ? 'step' : undefined}
                      aria-controls={`${uid}-stage`}
                      onClick={() => pick(i)}
                    >
                      <span className="kp-flow-dot" aria-hidden>
                        {i < step ? <Check size={14} strokeWidth={3} /> : <Icon size={15} strokeWidth={2} />}
                      </span>
                      <span className="kp-flow-txt">
                        <span className="kp-flow-row"><strong>{s.title}</strong><time>{s.time}</time></span>
                        <span className="kp-flow-desc">{s.text}</span>
                      </span>
                      {i === step && playing && inView && (
                        <m.span
                          key={`bar-${step}`}
                          className="kp-flow-timer"
                          aria-hidden
                          initial={{ scaleX: 0 }}
                          animate={{ scaleX: 1 }}
                          transition={{ duration: (step === STEPS.length - 1 ? DURATION * 1.6 : DURATION) / 1000, ease: 'linear' }}
                        />
                      )}
                    </button>
                  </li>
                );
              })}
            </ol>
            {!reduce && (
              <button type="button" className="kp-flow-play" onClick={() => setAuto((a) => !a)} aria-pressed={auto}>
                {auto ? <Pause size={14} strokeWidth={2.4} /> : <Play size={14} strokeWidth={2.4} />}
                {auto ? 'Mettre en pause' : 'Lecture automatique'}
              </button>
            )}
          </div>

          <div className="kp-flow-stage" id={`${uid}-stage`}>
            <p className="kp-sr" aria-live="polite">{`${current.title} : ${current.text}`}</p>

            <div className="kp-flow-toast-slot" aria-hidden>
              <AnimatePresence mode="popLayout" initial={false}>
                <m.div
                  key={step}
                  className="kp-flow-toast"
                  initial={{ opacity: 0, y: -10, scale: 0.9 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -10, scale: 0.9 }}
                  transition={{ type: 'spring', stiffness: 380, damping: 28 }}
                >
                  <span className={`kp-flow-toast-ico${paid ? ' is-g' : signed ? ' is-g' : ''}`}>
                    {paid ? <Wallet size={14} strokeWidth={2.2} /> : signed ? <Check size={14} strokeWidth={3} /> : <BellRing size={14} strokeWidth={2.2} />}
                  </span>
                  <strong>{current.toast}</strong>
                  <span>{current.time === 'J+2' ? 'jeudi' : current.time}</span>
                </m.div>
              </AnimatePresence>
            </div>

            <div className="kp-flow-grid" aria-hidden>
              {/* Contract */}
              <div className="kp-fw kp-fw-doc">
                <div className="kp-fw-head">
                  <div>
                    <div className="kp-fw-label">Contrat de location saisonnière</div>
                    <div className="kp-fw-title">Gîte Les Lavandes · Été</div>
                  </div>
                  <Swap k={paid ? 'p' : signed ? 's' : sent ? 'e' : filled ? 'g' : 'd'} className={`kp-chip ${signed ? 'kp-chip-ok' : sent ? 'kp-chip-sent' : 'kp-chip-wait'}`}>
                    {paid ? 'Soldé' : signed ? 'Signé' : opened ? 'Ouvert' : sent ? 'Envoyé' : filled ? 'Prêt' : 'Brouillon'}
                  </Swap>
                </div>
                <div className="kp-contract-rows">
                  {ROWS.map((r, i) => (
                    <div key={r.label}>
                      <span>{r.label}</span>
                      <Swap k={filled ? 'v' : 't'} className={filled ? 'kp-num kp-fw-val' : 'kp-fw-tag'}>
                        {filled ? r.value : r.tag}
                      </Swap>
                      {filled && step === 1 && !reduce && (
                        <m.i className="kp-fw-flash" initial={{ opacity: 0.9 }} animate={{ opacity: 0 }} transition={{ duration: 0.9, delay: i * 0.12 }} />
                      )}
                    </div>
                  ))}
                </div>
                <div className={`kp-sig${signed ? ' is-done' : ''}`}>
                  {!signed && <span className="kp-sig-hint">{opened ? 'Martin lit le contrat…' : 'Signature du locataire'}</span>}
                  {signed && (
                    <>
                      <svg viewBox="0 0 200 64" fill="none">
                        <m.path
                          d={SIGNATURE}
                          stroke="#2C2C2A"
                          strokeWidth="2.4"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          initial={{ pathLength: reduce || step > 4 ? 1 : 0 }}
                          animate={{ pathLength: 1 }}
                          transition={{ duration: 1.1, ease: EASE }}
                        />
                      </svg>
                      <span className="kp-sig-stamp">eIDAS · 14:32 · IP enregistrée</span>
                    </>
                  )}
                </div>
              </div>

              {/* Email as the guest receives it */}
              <div className={`kp-fw kp-fw-mail${sent ? ' is-on' : ''}`}>
                <div className="kp-fw-mail-top">
                  <span className="kp-fw-av">GL</span>
                  <div>
                    <strong>Gîte Les Lavandes</strong>
                    <small>à martin.dupont@email.fr</small>
                  </div>
                  <Swap k={opened ? 'o' : sent ? 's' : 'n'} className="kp-fw-mail-state">
                    {opened ? <><Eye size={12} strokeWidth={2.2} />Lu à 14:28</> : sent ? 'Envoyé 14:03' : 'En attente'}
                  </Swap>
                </div>
                <div className="kp-fw-mail-subj">Votre contrat de location · 12 → 19 juillet</div>
                <div className="kp-fw-mail-lines"><i /><i /><i style={{ width: '62%' }} /></div>
                <div className={`kp-fw-mail-btn${signed ? ' is-done' : ''}`}>
                  {signed ? <><Check size={13} strokeWidth={3} />Contrat signé</> : <><PenLine size={13} strokeWidth={2.2} />Signer le contrat</>}
                </div>
              </div>

              {/* Deposit */}
              <div className="kp-fw kp-deposit">
                <div className="kp-deposit-top">
                  <div>
                    <div className="kp-fw-label">Acompte · 30 %</div>
                    <div className="kp-deposit-amount">420 €</div>
                  </div>
                  <Swap k={paid ? 'p' : signed ? 'w' : 'a'} className={`kp-chip ${paid ? 'kp-chip-ok' : signed ? 'kp-chip-wait' : 'kp-chip-sent'}`}>
                    {paid ? <><Check size={12} strokeWidth={3} />Reçu</> : signed ? 'En attente' : 'Après signature'}
                  </Swap>
                </div>
                <div className="kp-deposit-meter">
                  <div className="kp-deposit-track">
                    <div className={`kp-deposit-fill${paid ? ' is-ok' : ''}`} style={{ transform: `scaleX(${paid ? 1 : signed ? 0.35 : 0.06})` }} />
                  </div>
                  <div className="kp-deposit-meta"><span>Solde 980 € à l&apos;arrivée</span><span>{paid ? 'Reçu jeudi' : 'Virement ou chèque'}</span></div>
                </div>
              </div>

              {/* Planning */}
              <div className="kp-fw kp-fw-cal">
                <div className="kp-fw-label">Planning · juillet</div>
                <div className="kp-mini-cal">
                  <div className="kp-mini-days">
                    {Array.from({ length: 14 }, (_, i) => <span key={i}>{i + 8}</span>)}
                  </div>
                  <div className="kp-mini-row">
                    <div
                      className={`kp-mini-bar ${paid || signed ? 'kp-bar-signed' : sent ? 'kp-bar-sent' : 'kp-bar-wait'}`}
                      style={{ left: `${(4 / 14) * 100}%`, width: `${(7 / 14) * 100}%` }}
                    >
                      Martin D. · {paid ? 'acompte reçu' : signed ? 'signé' : sent ? 'envoyé' : 'demande'}
                    </div>
                  </div>
                  <div className="kp-mini-row">
                    <div className="kp-mini-bar kp-bar-signed" style={{ left: 0, width: `${(3 / 14) * 100}%` }}>Léa B.</div>
                    <div className="kp-mini-bar kp-bar-ical" style={{ left: `${(11 / 14) * 100}%`, width: `${(3 / 14) * 100}%` }}>Airbnb</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
