'use client';

import { AnimatePresence, m } from 'framer-motion';
import { Bell, Check, Clock3, FileCheck2, FileText, Send, ShieldCheck } from 'lucide-react';
import { EASE } from '../Reveal';
import { SIGNATURE } from '../signature';

/* ── Le gérant et le locataire, à distance ─────────────────────────────────
   A still: both phones as they look at the end of Kordia's real flow (sent,
   signed, deposit marked, signed PDF delivered). The screens are written
   against a cue time so the state stays consistent between the two. */

const CUE = {
  sendTap: 1100,
  sent: 1400,
  guestGets: 2200,
  padFocus: 3700,
  ink: 4000,
  signTap: 5600,
  signed: 5850,
  hostGets: 6400,
  depositTap: 8300,
  deposit: 8600,
  guestPaid: 9300,
  pdfSent: 10600,
  pdfGets: 11300,
  end: 14600,
} as const;



const SPRING = { type: 'spring', stiffness: 420, damping: 34 } as const;

/* ── Pieces ──────────────────────────────────────────────────────────────── */

function StatusBar() {
  return (
    <div className="kp-ph-bar">
      <span>14:32</span>
      <span className="kp-ph-bar-icons"><i /><i /><i /><b /></span>
    </div>
  );
}

/** Touch indicator, like a screen recording: shows where the finger lands. */
function Tap({ at }: { at: boolean }) {
  return (
    <AnimatePresence>
      {at && (
        <m.span
          className="kp-ph-tap"
          initial={{ opacity: 0, scale: 0.5 }}
          animate={{ opacity: [0, 1, 0], scale: [0.5, 1, 1.5] }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.7, times: [0, 0.3, 1], ease: 'easeOut' }}
        />
      )}
    </AnimatePresence>
  );
}

function Swap({ k, children }: { k: string; children: React.ReactNode }) {
  return (
    <AnimatePresence mode="popLayout" initial={false}>
      <m.span
        key={k}
        className="kp-ph-swap"
        initial={{ opacity: 0, y: 6, filter: 'blur(2px)' }}
        animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
        exit={{ opacity: 0, y: -6, filter: 'blur(2px)' }}
        transition={{ duration: 0.22, ease: EASE }}
      >
        {children}
      </m.span>
    </AnimatePresence>
  );
}

function Appear({ on, delay = 0, className, children }: { on: boolean; delay?: number; className: string; children: React.ReactNode }) {
  return (
    <m.div
      className={className}
      initial={false}
      animate={on ? { opacity: 1, y: 0, scale: 1 } : { opacity: 0, y: 10, scale: 0.98 }}
      transition={on ? { ...SPRING, delay } : { duration: 0.35, ease: EASE }}
    >
      {children}
    </m.div>
  );
}

/* ── Host ────────────────────────────────────────────────────────────────── */

const HOST_STEPS = [
  { label: 'Contrat envoyé', at: CUE.sent },
  { label: 'Signé · eIDAS', at: CUE.hostGets },
  { label: 'Acompte reçu', at: CUE.deposit },
  { label: 'PDF signé envoyé', at: CUE.pdfSent },
];

function hostCta(t: number) {
  if (t >= CUE.pdfSent) return { k: 'done', tone: 'is-g', icon: <FileCheck2 size={11} strokeWidth={2.4} />, label: 'Contrat signé envoyé' };
  if (t >= CUE.deposit) return { k: 'dep', tone: 'is-g', icon: <Check size={11} strokeWidth={3} />, label: 'Acompte reçu' };
  if (t >= CUE.hostGets) return { k: 'mark', tone: '', icon: <Check size={11} strokeWidth={3} />, label: 'Marquer l’acompte reçu' };
  if (t >= CUE.sent) return { k: 'wait', tone: 'is-mute', icon: <Clock3 size={11} strokeWidth={2.4} />, label: 'En attente de signature' };
  return { k: 'send', tone: '', icon: <Send size={11} strokeWidth={2.4} />, label: 'Envoyer le contrat' };
}

function HostScreen({ t }: { t: number }) {
  const cta = hostCta(t);
  const pressing = t === CUE.sendTap || t === CUE.depositTap;
  return (
    <div className="kp-ph-screen">
      <StatusBar />
      <div className="kp-ph-island" />
      <div className="kp-ph-app">
        <div className="kp-ph-apphead">
          <span className="kp-ph-brand"><i />Kordia</span>
          <span className="kp-ph-bell"><Bell size={11} strokeWidth={2.2} /></span>
        </div>
        <div className="kp-ph-eyebrow">Réservation</div>
        <div className="kp-ph-guest">
          <span className="kp-ph-av">MD</span>
          <div><strong>Martin Dupont</strong><small>12 → 19 juil. · 4 pers.</small></div>
        </div>
        <div className="kp-ph-money">
          <div><small>Loyer</small><strong>1 400 €</strong></div>
          <div className={t >= CUE.deposit ? 'is-ok' : ''}><small>Acompte 30 %</small><strong>420 €</strong></div>
        </div>
        <ul className="kp-ph-steps">
          {HOST_STEPS.map((s) => {
            const on = t >= s.at;
            return (
              <li key={s.label} className={on ? 'is-on' : ''}>
                <i>
                  <m.svg viewBox="0 0 10 10" initial={false} animate={{ opacity: on ? 1 : 0 }} transition={{ duration: 0.15 }}>
                    <m.path d="M2.2 5.3 4.2 7.2 7.9 3" fill="none" stroke="#fff" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" initial={false} animate={{ pathLength: on ? 1 : 0 }} transition={{ duration: on ? 0.35 : 0, delay: on ? 0.1 : 0, ease: EASE }} />
                  </m.svg>
                </i>
                {s.label}
              </li>
            );
          })}
        </ul>
        <div className={`kp-ph-cta ${cta.tone}${pressing ? ' is-press' : ''}`}>
          <Swap k={cta.k}>{cta.icon}{cta.label}</Swap>
          <Tap at={pressing} />
        </div>
      </div>
    </div>
  );
}

/* ── Guest ───────────────────────────────────────────────────────────────── */

function GuestScreen({ t }: { t: number }) {
  const hasDoc = t >= CUE.guestGets;
  const focus = t >= CUE.padFocus && t < CUE.signTap;
  const inking = t >= CUE.ink;
  const signed = t >= CUE.signed;
  const paid = t >= CUE.guestPaid;
  const pdf = t >= CUE.pdfGets;
  return (
    <div className="kp-ph-screen">
      <StatusBar />
      <div className="kp-ph-island" />
      <div className="kp-ph-app">
        <div className="kp-ph-apphead">
          <span className="kp-ph-host"><span className="kp-ph-av is-g">GL</span>Gîte Les Lavandes</span>
        </div>
        <div className="kp-ph-stay"><small>Votre séjour</small><strong>12 → 19 juillet</strong></div>

        <Appear on={hasDoc} className="kp-ph-doc">
          <span className="kp-ph-doc-ico"><FileText size={13} strokeWidth={2} /></span>
          <div><strong>Contrat</strong><small>Location · 3 pages</small></div>
          <span className={`kp-ph-chip${signed ? ' is-ok' : ''}`}><Swap k={signed ? 'ok' : 'todo'}>{signed ? 'Signé' : 'À signer'}</Swap></span>
        </Appear>

        <Appear on={hasDoc} delay={0.08} className={`kp-ph-sign${focus ? ' is-focus' : ''}${signed ? ' is-done' : ''}`}>
          <div className="kp-ph-sign-top"><span>Lu et approuvé</span><span>{signed ? 'Signé à 14:34' : 'Signez ici'}</span></div>
          <svg viewBox="0 0 172 56" fill="none" aria-hidden>
            <m.path
              d={SIGNATURE}
              stroke="#22213A"
              strokeWidth="1.9"
              strokeLinecap="round"
              strokeLinejoin="round"
              initial={false}
              animate={{ pathLength: inking ? 1 : 0, opacity: inking ? 1 : 0 }}
              transition={inking ? { pathLength: { duration: 1.45, ease: [0.45, 0, 0.3, 1] }, opacity: { duration: 0.1 } } : { duration: 0.3 }}
            />
          </svg>
          <div className="kp-ph-sign-line" />
          <div className="kp-ph-sign-name">Martin Dupont</div>
          <div className={`kp-ph-sign-btn${t === CUE.signTap ? ' is-press' : ''}${signed ? ' is-ok' : ''}${inking ? ' is-ready' : ''}`}>
            <Swap k={signed ? 'ok' : 'go'}>{signed ? <><Check size={9} strokeWidth={3.4} />Signé</> : 'Signer'}</Swap>
            <Tap at={t === CUE.signTap} />
          </div>
        </Appear>

        <Appear on={signed} className="kp-ph-cert">
          <ShieldCheck size={11} strokeWidth={2.2} />Signature eIDAS horodatée
        </Appear>

        <Appear on={signed} delay={0.1} className="kp-ph-pay">
          <div><small>Acompte 30 % · virement</small><strong>420 €</strong></div>
          <span className={paid ? 'is-ok' : ''}><Swap k={paid ? 'ok' : 'wait'}>{paid ? <><Check size={9} strokeWidth={3.4} />Reçu</> : 'À régler'}</Swap></span>
        </Appear>

        <Appear on={pdf} delay={0.25} className="kp-ph-pdf">
          <span className="kp-ph-pdf-ico"><FileCheck2 size={13} strokeWidth={2} /></span>
          <div><strong>Contrat signé.pdf</strong><small>Reçu par email</small></div>
        </Appear>
      </div>
    </div>
  );
}

/* ── Phone ───────────────────────────────────────────────────────────────── */

function Phone({ side, children }: { side: 'left' | 'right'; children: React.ReactNode }) {
  return (
    <div className={`kp-ph-wrap is-${side}`}>
      <div className="kp-ph-tilt">
        <div className="kp-ph">
          {Array.from({ length: 6 }, (_, i) => <span key={i} className="kp-ph-layer" style={{ ['--z' as string]: `${-(i + 1) * 2}px` }} />)}
          <div className="kp-ph-body">
            <span className="kp-ph-btn is-a" /><span className="kp-ph-btn is-b" /><span className="kp-ph-btn is-c" />
            {children}
          </div>
        </div>
      </div>
      <div className="kp-ph-shadow" />
    </div>
  );
}

/* ── Scene: a still of the end of the flow, no motion ───────────────────── */

const STILL = CUE.pdfGets;

export default function HeroScene() {
  return (
    <div className="kp-scene" aria-hidden>
      <Phone side="left"><HostScreen t={STILL} /></Phone>
      <Phone side="right"><GuestScreen t={STILL} /></Phone>
    </div>
  );
}
