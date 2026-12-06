'use client';

import { useRef, useState } from 'react';
import { AnimatePresence, m } from 'framer-motion';
import { Check, PenLine } from 'lucide-react';

type Pt = [number, number];

function toPath(points: Pt[]) {
  if (points.length < 2) return '';
  let d = `M${points[0][0].toFixed(1)} ${points[0][1].toFixed(1)}`;
  for (let i = 1; i < points.length - 1; i++) {
    const [x, y] = points[i];
    const [nx, ny] = points[i + 1];
    d += ` Q${x.toFixed(1)} ${y.toFixed(1)} ${((x + nx) / 2).toFixed(1)} ${((y + ny) / 2).toFixed(1)}`;
  }
  const last = points[points.length - 1];
  return `${d} L${last[0].toFixed(1)} ${last[1].toFixed(1)}`;
}

export default function SignaturePad() {
  const pad = useRef<HTMLDivElement>(null);
  const [strokes, setStrokes] = useState<Pt[][]>([]);
  const [drawing, setDrawing] = useState(false);
  const [signed, setSigned] = useState(false);
  const [time, setTime] = useState('');

  const ink = strokes.reduce((n, s) => n + s.length, 0);

  const point = (e: React.PointerEvent): Pt => {
    const r = pad.current!.getBoundingClientRect();
    return [e.clientX - r.left, e.clientY - r.top];
  };

  const down = (e: React.PointerEvent) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    setDrawing(true);
    setStrokes((s) => [...s, [point(e)]]);
  };
  const move = (e: React.PointerEvent) => {
    if (!drawing) return;
    const p = point(e);
    setStrokes((s) => {
      const copy = s.slice();
      copy[copy.length - 1] = [...copy[copy.length - 1], p];
      return copy;
    });
  };
  const up = () => setDrawing(false);

  const sign = () => {
    const d = new Date();
    setTime(`${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`);
    setSigned(true);
  };
  const reset = () => { setStrokes([]); setSigned(false); };

  return (
    <div className="kp-phone">
      <div className="kp-phone-screen">
        <div className="kp-island" aria-hidden />
        <AnimatePresence mode="wait" initial={false}>
          {!signed ? (
            <m.div key="pad" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.3 }}>
              <div className="kp-phone-head">Gîte Les Lavandes · 12 → 19 juillet</div>
              <div className="kp-phone-title">Signez votre contrat</div>
              <div
                ref={pad}
                className="kp-pad"
                onPointerDown={down}
                onPointerMove={move}
                onPointerUp={up}
                onPointerCancel={up}
                role="application"
                aria-label="Zone de signature de démonstration : dessinez avec le doigt ou la souris"
              >
                <div className="kp-pad-line" />
                {strokes.length === 0 && (
                  <div className="kp-pad-hint">
                    <PenLine size={20} strokeWidth={1.8} />
                    Essayez : signez ici avec le doigt ou la souris
                  </div>
                )}
                <svg aria-hidden>
                  {strokes.map((s, i) => (
                    <path key={i} d={toPath(s)} fill="none" stroke="#2C2C2A" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" />
                  ))}
                </svg>
              </div>
              <div className="kp-phone-actions">
                <button type="button" className="kp-phone-btn is-sub" onClick={reset} disabled={ink === 0}>Effacer</button>
                <button type="button" className="kp-phone-btn is-main" onClick={sign} disabled={ink < 8}>Signer le contrat</button>
              </div>
            </m.div>
          ) : (
            <m.div key="done" className="kp-signed" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }} transition={{ duration: 0.3 }} role="status">
              <m.div className="kp-signed-ring" initial={{ scale: 0.4 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 420, damping: 16, delay: 0.05 }}>
                <Check size={30} strokeWidth={3} />
              </m.div>
              <strong>Contrat signé</strong>
              <span>Horodaté à {time} · signature eIDAS<br />Le PDF signé part au locataire et au gérant.</span>
              <button type="button" className="kp-phone-btn is-sub" style={{ marginTop: 8, width: '100%' }} onClick={reset}>Recommencer</button>
            </m.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
