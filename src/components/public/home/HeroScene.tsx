'use client';

import { useEffect, useRef, useState } from 'react';
import { m, useInView, useMotionValue, useScroll, useSpring, useTransform, type MotionValue } from 'framer-motion';
import { Bell, Check, CreditCard, Download, FileCheck2, FileText, PenLine, Send, ShieldCheck } from 'lucide-react';
import { EASE } from '../Reveal';
import { useReduced } from '../useReduced';

/* ── Le gérant et le locataire, à distance ─────────────────────────────────
   Nothing flies across the page: the exchange is symbolised. A four-step rail
   between the two phones lights up in turn, and the phone that receives
   something answers with a notification and a soft glow. Order of a real
   booking: contract sent (guest), signed (host), deposit paid (host),
   signed PDF sent (guest). */

const STEP_MS = 2700;
const SIGNATURE = 'M10 44 C 13 30, 16 20, 20 17 C 24 14, 23 33, 25 42 C 27 31, 31 19, 35 19 C 39 19, 37 36, 39 42 C 41 33, 45 24, 49 25 C 53 26, 49 40, 55 40 C 61 40, 62 28, 66 29 C 70 30, 65 40, 71 40 C 75 40, 77 33, 79 28 L 81 21 C 81 33, 83 40, 87 40 C 93 40, 95 30, 99 30 C 103 30, 101 40, 107 38 M 120 19 C 120 29, 119 37, 118 43 M 117 20 C 134 15, 145 28, 138 38 C 133 45, 123 45, 116 42 M 18 50 C 60 46, 112 45, 164 39';

const STEPS = [
  { icon: FileText, label: 'Contrat', to: 'right' as const },
  { icon: PenLine, label: 'Signature', to: 'left' as const },
  { icon: CreditCard, label: 'Acompte', to: 'left' as const },
  { icon: FileCheck2, label: 'PDF signé', to: 'right' as const },
];

/* ── Phones ──────────────────────────────────────────────────────────────── */

function StatusBar() {
  return (
    <div className="kp-ph-bar">
      <span>14:32</span>
      <span className="kp-ph-bar-icons"><i /><i /><i /><b /></span>
    </div>
  );
}

function Banner({ text, icon, tone }: { text: string | null; icon: React.ReactNode; tone: 'g' | 'v' }) {
  return (
    <div className="kp-ph-banner-slot">
      {text && (
        <m.div
          key={text}
          className="kp-ph-banner"
          initial={{ opacity: 0, y: -14, scale: 0.86 }}
          animate={{ opacity: [0, 1, 1, 0], y: [-14, 0, 0, -10], scale: [0.86, 1, 1, 0.94] }}
          transition={{ duration: STEP_MS / 1000 - 0.2, times: [0, 0.06, 0.88, 1], ease: EASE }}
        >
          <span className={`kp-ph-banner-ico is-${tone}`}>{icon}</span>
          {text}
        </m.div>
      )}
    </div>
  );
}

const HOST_STEPS = ['Contrat envoyé', 'Signé · eIDAS', 'Acompte reçu', 'PDF signé envoyé'];

function HostScreen({ beat }: { beat: number }) {
  const note = beat === 1 ? 'Martin a signé le contrat' : beat === 2 ? 'Acompte reçu · 420 €' : null;
  return (
    <div className="kp-ph-screen">
      <StatusBar />
      <div className="kp-ph-island" />
      <Banner text={note} icon={beat === 2 ? <CreditCard size={11} strokeWidth={2.4} /> : <Check size={11} strokeWidth={3} />} tone="g" />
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
          <div><small>Acompte 30 %</small><strong>420 €</strong></div>
        </div>
        <ul className="kp-ph-steps">
          {HOST_STEPS.map((s, i) => (
            <li key={s} className={i <= beat ? 'is-on' : ''}><i>{i <= beat && <Check size={8} strokeWidth={4} />}</i>{s}</li>
          ))}
        </ul>
        <div className={`kp-ph-cta${beat === 3 ? ' is-g' : ''}`}>
          {beat === 3 ? <><FileCheck2 size={11} strokeWidth={2.4} />Contrat signé envoyé</> : <><Send size={11} strokeWidth={2.4} />Envoyer le contrat</>}
        </div>
      </div>
    </div>
  );
}

function GuestScreen({ beat }: { beat: number }) {
  const note = beat === 0 ? 'Nouveau contrat à signer' : beat === 3 ? 'Votre contrat signé est arrivé' : null;
  const signed = beat >= 1;
  const paid = beat >= 2;
  const pdf = beat >= 3;
  return (
    <div className="kp-ph-screen">
      <StatusBar />
      <div className="kp-ph-island" />
      <Banner text={note} icon={<FileText size={11} strokeWidth={2.4} />} tone="v" />
      <div className="kp-ph-app">
        <div className="kp-ph-apphead">
          <span className="kp-ph-host"><span className="kp-ph-av is-g">GL</span>Gîte Les Lavandes</span>
        </div>
        <div className="kp-ph-doc">
          <span className="kp-ph-doc-ico"><FileText size={13} strokeWidth={2} /></span>
          <div><strong>Contrat</strong><small>12 → 19 juil. · 3 p.</small></div>
          <span className={`kp-ph-chip${signed ? ' is-ok' : ''}`}>{signed ? 'Signé' : 'À signer'}</span>
        </div>
        <div className={`kp-ph-sign${signed ? ' is-done' : ''}`}>
          <div className="kp-ph-sign-top"><span>Lu et approuvé</span><span>{signed ? '14:32' : 'Signez ici'}</span></div>
          <svg viewBox="0 0 172 56" fill="none" aria-hidden>
            <m.path
              d={SIGNATURE}
              stroke="#22213A"
              strokeWidth="1.9"
              strokeLinecap="round"
              strokeLinejoin="round"
              initial={false}
              animate={{ pathLength: signed ? 1 : 0, opacity: signed ? 1 : 0 }}
              transition={{ pathLength: { duration: 1.4, ease: [0.45, 0, 0.25, 1] }, opacity: { duration: 0.15 } }}
            />
          </svg>
          <div className="kp-ph-sign-line" />
          <div className="kp-ph-sign-name">Martin Dupont</div>
        </div>
        <div className={`kp-ph-cert${signed ? ' is-on' : ''}`}><ShieldCheck size={11} strokeWidth={2.2} />Signature eIDAS horodatée</div>
        <div className="kp-ph-pay">
          <div><small>Acompte</small><strong>420 €</strong></div>
          <span className={paid ? 'is-ok' : ''}>{paid ? <><Check size={9} strokeWidth={3.4} />Payé</> : 'Payer'}</span>
        </div>
        <div className={`kp-ph-pdf${pdf ? ' is-on' : ''}`}>
          <span className="kp-ph-pdf-ico"><FileCheck2 size={13} strokeWidth={2} /></span>
          <div><strong>Contrat signé.pdf</strong><small>{pdf ? 'Reçu par email' : 'Après l’acompte'}</small></div>
          <Download size={12} strokeWidth={2.2} />
        </div>
      </div>
    </div>
  );
}

function Phone({ side, children, px, py, scrollTurn, ping }: { side: 'left' | 'right'; children: React.ReactNode; px: MotionValue<number>; py: MotionValue<number>; scrollTurn: MotionValue<number>; ping: number | null }) {
  const dir = side === 'left' ? 1 : -1;
  const rotateY = useTransform([px, scrollTurn] as MotionValue<number>[], ([x, s]: number[]) => x * 7 + dir * s * 10);
  const rotateX = useTransform(py, (y) => -y * 5);
  const xShift = useTransform(scrollTurn, (s) => -dir * s * 40);
  return (
    <m.div
      className={`kp-ph-wrap is-${side}`}
      initial={{ opacity: 0, x: -dir * 120, rotate: -dir * 10 }}
      animate={{ opacity: 1, x: 0, rotate: 0 }}
      transition={{ duration: 1.2, ease: EASE, delay: side === 'left' ? 0.1 : 0.2 }}
    >
      <m.div className="kp-ph-tilt" style={{ rotateY, rotateX, x: xShift }}>
        <div className="kp-ph">
          {Array.from({ length: 6 }, (_, i) => <span key={i} className="kp-ph-layer" style={{ ['--z' as string]: `${-(i + 1) * 2}px` }} />)}
          <div className="kp-ph-body">
            <span className="kp-ph-btn is-a" /><span className="kp-ph-btn is-b" /><span className="kp-ph-btn is-c" />
            {children}
            {ping !== null && (
              <m.span
                key={ping}
                className="kp-ph-ping"
                initial={{ opacity: 0 }}
                animate={{ opacity: [0, 1, 0] }}
                transition={{ duration: 1.6, times: [0, 0.25, 1], ease: 'easeOut' }}
              />
            )}
          </div>
        </div>
      </m.div>
      <div className="kp-ph-shadow" />
    </m.div>
  );
}

/* ── The rail: the exchange, symbolised ──────────────────────────────────── */

function Rail({ beat }: { beat: number }) {
  return (
    <div className="kp-rail">
      <span className="kp-rail-end">Vous</span>
      <div className="kp-rail-track">
        <span className="kp-rail-line"><m.i initial={false} animate={{ scaleX: beat / (STEPS.length - 1) }} transition={{ duration: 0.8, ease: EASE }} /></span>
        {STEPS.map((s, i) => {
          const Icon = s.icon;
          const state = i < beat ? 'is-done' : i === beat ? 'is-now' : '';
          return (
            <div key={s.label} className={`kp-rail-node ${state}`}>
              <span className="kp-rail-dot">
                {i === beat && <m.span key={beat} className="kp-rail-halo" initial={{ scale: 0.6, opacity: 0.7 }} animate={{ scale: 1.9, opacity: 0 }} transition={{ duration: 1.4, ease: 'easeOut' }} />}
                <Icon size={15} strokeWidth={2} />
                {i < beat && <span className="kp-rail-tick"><Check size={8} strokeWidth={4} /></span>}
              </span>
              <span className="kp-rail-label">{s.label}</span>
            </div>
          );
        })}
      </div>
      <span className="kp-rail-end">Locataire</span>
    </div>
  );
}

/* ── Scene ───────────────────────────────────────────────────────────────── */

export default function HeroScene() {
  const reduce = useReduced();
  const scene = useRef<HTMLDivElement>(null);
  const inView = useInView(scene, { amount: 0.15 });
  const [beat, setBeat] = useState(0);
  const [tick, setTick] = useState(0);
  const shown = reduce ? 3 : beat;

  useEffect(() => {
    if (reduce || !inView) return;
    const t = setTimeout(() => {
      setBeat((b) => (b + 1) % STEPS.length);
      setTick((n) => n + 1);
    }, beat === STEPS.length - 1 ? STEP_MS * 1.5 : STEP_MS);
    return () => clearTimeout(t);
  }, [beat, inView, reduce]);

  // Pointer parallax (desktop) and a slight turn of the phones as the page scrolls
  const pxRaw = useMotionValue(0);
  const pyRaw = useMotionValue(0);
  const px = useSpring(pxRaw, { stiffness: 80, damping: 18 });
  const py = useSpring(pyRaw, { stiffness: 80, damping: 18 });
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

  const receiver = STEPS[shown].to;
  const ping = reduce || tick === 0 ? null : tick;

  return (
    <div className="kp-scene" ref={scene} aria-hidden>
      <Phone side="left" px={px} py={py} scrollTurn={scrollTurn} ping={receiver === 'left' ? ping : null}><HostScreen beat={shown} /></Phone>
      <Phone side="right" px={px} py={py} scrollTurn={scrollTurn} ping={receiver === 'right' ? ping : null}><GuestScreen beat={shown} /></Phone>
      <Rail beat={shown} />
    </div>
  );
}
