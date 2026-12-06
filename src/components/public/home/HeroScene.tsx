'use client';

import { useEffect, useRef, useState } from 'react';
import {
  m,
  useAnimationFrame,
  useInView,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from 'framer-motion';
import { Bell, Check, CreditCard, FileText, KeyRound, Lock, PenLine, Send } from 'lucide-react';
import { EASE } from '../Reveal';
import { useReduced } from '../useReduced';

/* ── La remise des clés à distance ──────────────────────────────────────────
   Left, the host's phone; right, the guest's. Four things change hands along two
   arcs above the headline: the contract and the key go out on the outer arc,
   the signature and the deposit come back on the inner one. One clock drives
   everything, so arrivals land on the phones in the real order of a booking:
   contract (0), signature (1/4), deposit (1/2), key (3/4). */

const PERIOD = 11; // seconds for one full booking
const SIGNATURE = 'M6 40 C 16 14, 26 10, 30 30 S 40 54, 50 26 S 64 6, 70 28 C 74 40, 80 42, 90 26 C 98 14, 106 18, 104 32 C 102 44, 114 44, 126 30 C 134 22, 144 24, 150 32 L 184 26';

type Arc = 'out' | 'back';
type Kind = 'contract' | 'key' | 'signature' | 'deposit';
const TRAVELLERS: { kind: Kind; arc: Arc; offset: number; still: number }[] = [
  { kind: 'contract', arc: 'out', offset: 0, still: 0.3 },
  { kind: 'key', arc: 'out', offset: 0.25, still: 0.72 },
  { kind: 'signature', arc: 'back', offset: 0.75, still: 0.4 },
  { kind: 'deposit', arc: 'back', offset: 0.5, still: 0.8 },
];

type Pt = { x: number; y: number };
type Geo = { w: number; h: number; out: Pt[]; back: Pt[]; size: number };

function bez(p: Pt[], t: number): Pt {
  const u = 1 - t;
  const a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, d = t * t * t;
  return { x: a * p[0].x + b * p[1].x + c * p[2].x + d * p[3].x, y: a * p[0].y + b * p[1].y + c * p[2].y + d * p[3].y };
}
function bezAngle(p: Pt[], t: number) {
  const a = bez(p, Math.max(0, t - 0.01));
  const b = bez(p, Math.min(1, t + 0.01));
  return (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI;
}
function arcPath(p: Pt[]) {
  return `M${p[0].x} ${p[0].y} C${p[1].x} ${p[1].y} ${p[2].x} ${p[2].y} ${p[3].x} ${p[3].y}`;
}

/* ── Objects ─────────────────────────────────────────────────────────────── */

function ContractObj() {
  return (
    <div className="kp-o-contract">
      <div className="kp-o-contract-head"><FileText size={11} strokeWidth={2.4} />Contrat</div>
      <div className="kp-o-contract-title">Gîte Les Lavandes</div>
      <div className="kp-o-contract-meta">12 → 19 juillet</div>
      <div className="kp-o-lines"><i /><i /><i style={{ width: '70%' }} /><i style={{ width: '84%' }} /></div>
      <div className="kp-o-contract-foot"><span>1 400 €</span><i /></div>
    </div>
  );
}
function KeyObj() {
  return (
    <div className="kp-o-key">
      <svg viewBox="0 0 120 56" fill="none" aria-hidden>
        <defs>
          <linearGradient id="kp-brass" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#F6D98B" />
            <stop offset=".55" stopColor="#D9A93F" />
            <stop offset="1" stopColor="#A7781E" />
          </linearGradient>
        </defs>
        <circle cx="22" cy="28" r="17" fill="url(#kp-brass)" />
        <circle cx="22" cy="28" r="7" fill="#FBFAF7" />
        <path d="M38 24 H108 a4 4 0 0 1 0 8 H100 v8 h-8 v-6 h-6 v8 h-8 v-10 H38 z" fill="url(#kp-brass)" />
        <path d="M40 25.5 H106" stroke="#FFF3CF" strokeWidth="1.4" strokeLinecap="round" opacity=".8" />
      </svg>
      <span className="kp-o-key-tag">Les Lavandes</span>
    </div>
  );
}
function SignatureObj() {
  return (
    <div className="kp-o-sig">
      <svg viewBox="0 0 190 56" fill="none" aria-hidden>
        <path d={SIGNATURE} stroke="#2C2C2A" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <div className="kp-o-sig-foot"><span className="kp-o-seal"><Check size={10} strokeWidth={3.4} /></span>Signé · eIDAS</div>
    </div>
  );
}
function DepositObj() {
  return (
    <div className="kp-o-coin">
      <div className="kp-o-coin-spin">
        <div className="kp-o-coin-face"><small>Acompte</small><strong>420 €</strong></div>
        <div className="kp-o-coin-face is-back"><strong>€</strong></div>
      </div>
    </div>
  );
}
const OBJECTS: Record<Kind, () => React.ReactElement> = { contract: ContractObj, key: KeyObj, signature: SignatureObj, deposit: DepositObj };

function Traveller({ kind, arc, offset, still, clock, geo, moving }: {
  kind: Kind; arc: Arc; offset: number; still: number; clock: MotionValue<number>; geo: React.RefObject<Geo | null>; moving: boolean;
}) {
  const phase = useTransform(clock, (c) => (moving ? (((c / PERIOD + offset) % 1) + 1) % 1 : still));
  const pos = (t: number) => {
    const g = geo.current;
    if (!g) return { x: -999, y: -999 };
    return bez(g[arc], t);
  };
  const x = useTransform(phase, (t) => pos(t).x);
  const y = useTransform(phase, (t) => pos(t).y);
  // Depth: small as it leaves a phone, full size at the top of the arc
  const scale = useTransform(phase, (t) => (geo.current?.size ?? 1) * (0.52 + 0.48 * Math.sin(Math.PI * t)));
  const opacity = useTransform(phase, (t) => (!geo.current ? 0 : t < 0.07 ? t / 0.07 : t > 0.93 ? (1 - t) / 0.07 : 1));
  const rotate = useTransform(phase, (t) => {
    const g = geo.current;
    if (!g) return 0;
    const a = bezAngle(g[arc], t);
    const tilt = ((((arc === 'out' ? a : a - 180) + 540) % 360) - 180);
    return tilt * 0.28 + (kind === 'contract' ? -6 : kind === 'key' ? 8 : kind === 'signature' ? 4 : 0);
  });
  const Obj = OBJECTS[kind];
  return (
    <m.div className={`kp-o is-${kind}`} style={{ x, y, scale, opacity, rotate }}>
      <div className="kp-o-lift"><Obj /></div>
    </m.div>
  );
}

/* ── Phones ──────────────────────────────────────────────────────────────── */

function StatusBar() {
  return (
    <div className="kp-ph-bar">
      <span>14:32</span>
      <span className="kp-ph-bar-icons"><i /><i /><i /><b /></span>
    </div>
  );
}

const HOST_STEPS = ['Contrat envoyé', 'Signé · eIDAS', 'Acompte reçu', 'Clés remises'];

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
          {beat === 3 ? <><KeyRound size={11} strokeWidth={2.4} />Codes d&apos;accès envoyés</> : <><Send size={11} strokeWidth={2.4} />Envoyer le contrat</>}
        </div>
      </div>
    </div>
  );
}

function GuestScreen({ beat }: { beat: number }) {
  const note = beat === 0 ? 'Nouveau contrat à signer' : beat === 3 ? 'Vos clés sont arrivées' : null;
  const signed = beat >= 1;
  const paid = beat >= 2;
  const keys = beat >= 3;
  return (
    <div className="kp-ph-screen">
      <StatusBar />
      <div className="kp-ph-island" />
      <Banner text={note} icon={beat === 3 ? <KeyRound size={11} strokeWidth={2.4} /> : <FileText size={11} strokeWidth={2.4} />} tone="v" />
      <div className="kp-ph-app">
        <div className="kp-ph-apphead">
          <span className="kp-ph-host"><span className="kp-ph-av is-g">GL</span>Gîte Les Lavandes</span>
        </div>
        <div className="kp-ph-eyebrow">Votre séjour · 12 → 19 juil.</div>
        <div className={`kp-ph-pad${signed ? ' is-done' : ''}`}>
          <svg viewBox="0 0 190 56" fill="none" aria-hidden>
            <m.path d={SIGNATURE} stroke="#2C2C2A" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" initial={false} animate={{ pathLength: signed ? 1 : 0, opacity: signed ? 1 : 0 }} transition={{ pathLength: { duration: 1.2, ease: EASE }, opacity: { duration: 0.2 } }} />
          </svg>
          <span>{signed ? <><Check size={9} strokeWidth={3.4} />Signé 14:32</> : <><PenLine size={9} strokeWidth={2.4} />Signez ici</>}</span>
        </div>
        <div className="kp-ph-pay">
          <div><small>Acompte</small><strong>420 €</strong></div>
          <span className={paid ? 'is-ok' : ''}>{paid ? <><Check size={9} strokeWidth={3.4} />Payé</> : 'Payer'}</span>
        </div>
        <div className={`kp-ph-keys${keys ? ' is-on' : ''}`}>
          <span className="kp-ph-keys-ico">{keys ? <KeyRound size={12} strokeWidth={2.2} /> : <Lock size={11} strokeWidth={2.4} />}</span>
          <div>
            <small>Boîte à clés</small>
            <strong>{keys ? '4 8 2 7' : '• • • •'}</strong>
          </div>
        </div>
      </div>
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
          transition={{ duration: PERIOD / 4 - 0.2, times: [0, 0.12, 0.8, 1], ease: EASE }}
        >
          <span className={`kp-ph-banner-ico is-${tone}`}>{icon}</span>
          {text}
        </m.div>
      )}
    </div>
  );
}

function Phone({ side, children, px, py, scrollTurn }: { side: 'left' | 'right'; children: React.ReactNode; px: MotionValue<number>; py: MotionValue<number>; scrollTurn: MotionValue<number> }) {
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
          </div>
        </div>
      </m.div>
      <div className="kp-ph-shadow" />
    </m.div>
  );
}

/* ── Scene ───────────────────────────────────────────────────────────────── */

export default function HeroScene() {
  const reduce = useReduced();
  const scene = useRef<HTMLDivElement>(null);
  const geo = useRef<Geo | null>(null);
  const [paths, setPaths] = useState<{ out: string; back: string } | null>(null);
  const [beat, setBeat] = useState(3);
  const clock = useMotionValue(0);
  const inView = useInView(scene, { amount: 0.15 });
  const moving = !reduce;

  // Geometry: arcs are anchored on the phones as they are laid out, recomputed on resize
  useEffect(() => {
    const el = scene.current;
    if (!el) return;
    const measure = () => {
      const r = el.getBoundingClientRect();
      const L = el.querySelector('.kp-ph-wrap.is-left .kp-ph')?.getBoundingClientRect();
      const R = el.querySelector('.kp-ph-wrap.is-right .kp-ph')?.getBoundingClientRect();
      if (!L || !R || r.width === 0) return;
      const wide = r.width >= 900;
      const a: Pt = { x: L.right - r.left - L.width * 0.38, y: L.top - r.top + L.height * 0.2 };
      const b: Pt = { x: R.left - r.left + R.width * 0.38, y: R.top - r.top + R.height * 0.2 };
      const top = wide ? r.height * 0.07 : r.width < 720 ? 58 : 70;
      const gap = wide ? 96 : 58;
      const ctrl = (apex: number) => (apex - 0.125 * (a.y + b.y)) / 0.75;
      const c1 = ctrl(top);
      const c2 = ctrl(top + gap);
      const lerp = (u: number) => a.x + (b.x - a.x) * u;
      const out = [a, { x: lerp(0.08), y: c1 }, { x: lerp(0.92), y: c1 }, b];
      const back = [b, { x: lerp(0.88), y: c2 }, { x: lerp(0.12), y: c2 }, a];
      geo.current = { w: r.width, h: r.height, out, back, size: wide ? 1 : r.width < 360 ? 0.6 : r.width < 520 ? 0.68 : 0.8 };
      setPaths({ out: arcPath(out), back: arcPath(back) });
      clock.set(clock.get() + 1e-6);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    const t = setTimeout(measure, 1400); // after the phones' entrance
    return () => { ro.disconnect(); clearTimeout(t); };
  }, [clock]);

  useAnimationFrame((_, delta) => {
    if (!moving || !inView) return;
    const c = clock.get() + delta / 1000;
    clock.set(c);
    const f = ((c / PERIOD) % 1 + 1) % 1;
    const b = Math.floor(f * 4);
    setBeat((prev) => (prev === b ? prev : b));
  });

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

  const shown = moving ? beat : 3;

  return (
    <div className="kp-scene" ref={scene} aria-hidden>
      <Phone side="left" px={px} py={py} scrollTurn={scrollTurn}><HostScreen beat={shown} /></Phone>
      <Phone side="right" px={px} py={py} scrollTurn={scrollTurn}><GuestScreen beat={shown} /></Phone>

      {paths && (
        <svg className="kp-arcs" width="100%" height="100%">
          <path d={paths.out} className="kp-arc is-out" />
          <path d={paths.back} className="kp-arc is-back" />
        </svg>
      )}
      <div className="kp-travel-layer">
        {TRAVELLERS.map((t) => <Traveller key={t.kind} {...t} clock={clock} geo={geo} moving={moving} />)}
      </div>
    </div>
  );
}
