'use client';

import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, m, useInView, useMotionValue, useScroll, useSpring, useTransform, type MotionValue } from 'framer-motion';
import { Bell, Check, Clock3, FileCheck2, FileText, Send, ShieldCheck } from 'lucide-react';
import { EASE } from '../Reveal';
import { useReduced } from '../useReduced';

/* ── Le gérant et le locataire, à distance ─────────────────────────────────
   One clock drives both phones. Each cue is a single, real gesture: the host
   taps, the guest's phone answers a beat later, never both at once. The order
   is Kordia's actual flow: the host sends the contract, the guest signs, the
   host marks the deposit as received, which sends the signed PDF. */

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

const ORDER = Object.values(CUE);
const LAST = ORDER.length - 2;

const CHAPTERS = [
  { label: 'Contrat', from: 0, to: CUE.padFocus, who: ['Vous', 'Martin'], text: 'Le contrat part, prêt à signer' },
  { label: 'Signature', from: CUE.padFocus, to: CUE.depositTap, who: ['Martin', 'Vous'], text: 'Signé du bout du doigt, horodaté' },
  { label: 'Acompte', from: CUE.depositTap, to: CUE.pdfSent, who: ['Vous', 'Martin'], text: 'Vous cochez l’acompte, il est prévenu' },
  { label: 'PDF signé', from: CUE.pdfSent, to: CUE.end, who: ['Vous', 'Martin'], text: 'Le contrat signé arrive par email' },
];

const SIGNATURE = 'M10 44 C 13 30, 16 20, 20 17 C 24 14, 23 33, 25 42 C 27 31, 31 19, 35 19 C 39 19, 37 36, 39 42 C 41 33, 45 24, 49 25 C 53 26, 49 40, 55 40 C 61 40, 62 28, 66 29 C 70 30, 65 40, 71 40 C 75 40, 77 33, 79 28 L 81 21 C 81 33, 83 40, 87 40 C 93 40, 95 30, 99 30 C 103 30, 101 40, 107 38 M 120 19 C 120 29, 119 37, 118 43 M 117 20 C 134 15, 145 28, 138 38 C 133 45, 123 45, 116 42 M 18 50 C 60 46, 112 45, 164 39';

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

function Banner({ id, text, icon, tone }: { id: string | null; text: string; icon: React.ReactNode; tone: 'g' | 'v' }) {
  return (
    <div className="kp-ph-banner-slot">
      <AnimatePresence>
        {id && (
          <m.div
            key={id}
            className="kp-ph-banner"
            initial={{ opacity: 0, y: -26, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1, transition: SPRING }}
            exit={{ opacity: 0, y: -18, scale: 0.97, transition: { duration: 0.32, ease: EASE } }}
          >
            <span className={`kp-ph-banner-ico is-${tone}`}>{icon}</span>
            <span><b>{tone === 'g' ? 'Kordia' : 'Gîte Les Lavandes'}</b>{text}</span>
            <em>maintenant</em>
          </m.div>
        )}
      </AnimatePresence>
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
      <Banner id={t >= CUE.hostGets && t < CUE.depositTap ? 'signed' : null} text="Martin Dupont a signé le contrat." icon={<Check size={11} strokeWidth={3} />} tone="g" />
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
  const banner = t >= CUE.guestGets && t < CUE.ink ? 'doc' : pdf ? 'pdf' : null;
  return (
    <div className="kp-ph-screen">
      <StatusBar />
      <div className="kp-ph-island" />
      <Banner
        id={banner}
        text={banner === 'pdf' ? 'Votre contrat signé (PDF).' : 'Votre contrat est prêt à signer.'}
        icon={banner === 'pdf' ? <FileCheck2 size={11} strokeWidth={2.4} /> : <FileText size={11} strokeWidth={2.4} />}
        tone="v"
      />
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

function Phone({ side, children, px, py, scrollTurn }: { side: 'left' | 'right'; children: React.ReactNode; px: MotionValue<number>; py: MotionValue<number>; scrollTurn: MotionValue<number> }) {
  const dir = side === 'left' ? 1 : -1;
  const rotateY = useTransform([px, scrollTurn] as MotionValue<number>[], ([x, s]: number[]) => x * 6 + dir * s * 10);
  const rotateX = useTransform(py, (y) => -y * 4);
  const xShift = useTransform(scrollTurn, (s) => -dir * s * 40);
  return (
    <m.div
      className={`kp-ph-wrap is-${side}`}
      initial={{ opacity: 0, y: 40 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 1.1, ease: EASE, delay: side === 'left' ? 0.15 : 0.3 }}
    >
      <m.div className="kp-ph-tilt" style={{ rotateY, rotateX, x: xShift }}>
        <div className="kp-ph">
          {Array.from({ length: 6 }, (_, i) => <span key={i} className="kp-ph-layer" style={{ ['--z' as string]: `${-(i + 1) * 2}px` }} />)}
          <div className="kp-ph-body">
            <span className="kp-ph-btn is-a" /><span className="kp-ph-btn is-b" /><span className="kp-ph-btn is-c" />
            {children}
          </div>
        </div>
      </m.div>
      <div className="kp-ph-shadow" />
    </m.div>
  );
}

/* ── Chapters: four quiet progress bars and one sentence ─────────────────── */

function Chapters({ t, round, reduce }: { t: number; round: number; reduce: boolean }) {
  const now = CHAPTERS.findIndex((c) => t >= c.from && t < c.to);
  const active = now === -1 ? CHAPTERS.length - 1 : now;
  const c = CHAPTERS[active];
  return (
    <div className="kp-chap">
      <ol className="kp-chap-bars">
        {CHAPTERS.map((ch, i) => (
          <li key={ch.label} className={i === active ? 'is-now' : i < active ? 'is-done' : ''}>
            <span className="kp-chap-label">{ch.label}</span>
            <span className="kp-chap-track">
              {reduce || i < active ? (
                <i style={{ transform: 'scaleX(1)' }} />
              ) : i === active ? (
                <m.i key={`${ch.label}-${round}`} initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: (ch.to - ch.from) / 1000, ease: 'linear' }} />
              ) : (
                <i style={{ transform: 'scaleX(0)' }} />
              )}
            </span>
          </li>
        ))}
      </ol>
      <div className="kp-chap-line">
        <AnimatePresence mode="wait" initial={false}>
          <m.p key={c.label} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.3, ease: EASE }}>
            <span className="kp-chap-who">{c.who[0]}<svg viewBox="0 0 16 8" aria-hidden><path d="M1 4h13M11 1l3 3-3 3" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" /></svg>{c.who[1]}</span>
            {c.text}
          </m.p>
        </AnimatePresence>
      </div>
    </div>
  );
}

/* ── Scene ───────────────────────────────────────────────────────────────── */

export default function HeroScene() {
  const reduce = useReduced();
  const scene = useRef<HTMLDivElement>(null);
  const inView = useInView(scene, { amount: 0.15 });
  const [{ cue, round }, setClock] = useState({ cue: 0, round: 0 });
  const t = reduce ? ORDER[LAST] : ORDER[cue] === CUE.end ? 0 : ORDER[cue];

  useEffect(() => {
    if (reduce || !inView) return;
    const next = (cue + 1) % ORDER.length;
    const wait = next === 0 ? 0 : ORDER[next] - ORDER[cue];
    const id = setTimeout(() => setClock((c) => ({ cue: next, round: ORDER[next] === CUE.end ? c.round + 1 : c.round })), wait);
    return () => clearTimeout(id);
  }, [cue, inView, reduce]);

  const pxRaw = useMotionValue(0);
  const pyRaw = useMotionValue(0);
  const px = useSpring(pxRaw, { stiffness: 70, damping: 20 });
  const py = useSpring(pyRaw, { stiffness: 70, damping: 20 });
  const { scrollYProgress } = useScroll({ target: scene, offset: ['start start', 'end start'] });
  const scrollTurn = useTransform(scrollYProgress, [0, 1], [0, reduce ? 0 : 1]);

  useEffect(() => {
    if (reduce || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    const host = scene.current?.parentElement;
    if (!host) return;
    const onMove = (e: PointerEvent) => {
      const r = host.getBoundingClientRect();
      pxRaw.set(((e.clientX - r.left) / r.width - 0.5) * 2);
      pyRaw.set(((e.clientY - r.top) / r.height - 0.5) * 2);
    };
    const onLeave = () => { pxRaw.set(0); pyRaw.set(0); };
    host.addEventListener('pointermove', onMove);
    host.addEventListener('pointerleave', onLeave);
    return () => { host.removeEventListener('pointermove', onMove); host.removeEventListener('pointerleave', onLeave); };
  }, [reduce, pxRaw, pyRaw]);

  return (
    <div className="kp-scene" ref={scene} aria-hidden>
      <Phone side="left" px={px} py={py} scrollTurn={scrollTurn}><HostScreen t={t} /></Phone>
      <Phone side="right" px={px} py={py} scrollTurn={scrollTurn}><GuestScreen t={t} /></Phone>
      <Chapters t={t} round={round} reduce={reduce} />
    </div>
  );
}
