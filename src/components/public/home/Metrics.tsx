'use client';

import { useEffect, useRef, useState } from 'react';
import { useInView } from 'framer-motion';
import { Stagger, StaggerItem } from '../Reveal';
import { useReduced } from '../useReduced';

const METRICS = [
  { value: 3, unit: 'min', text: 'pour créer, envoyer et faire signer un contrat complet.', tone: 'is-night' },
  { value: 30, unit: 's', text: 'pour que le locataire signe depuis son téléphone, sans compte.', tone: 'is-violet' },
  { value: 30, unit: 'min', text: 'économisées par réservation face à Word, email et scan.', tone: 'is-green' },
  { value: 0, unit: '%', text: 'de commission sur vos réservations directes. Juste un abonnement.', tone: '' },
];

function Count({ to }: { to: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 'some' });
  const reduce = useReduced();
  const [n, setN] = useState(to);

  useEffect(() => {
    if (!inView || reduce || to === 0) return;
    let raf = 0;
    const start = performance.now();
    const dur = 1100;
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / dur);
      setN(Math.round(to * (1 - Math.pow(1 - t, 3))));
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [inView, reduce, to]);

  return <span ref={ref}>{n}</span>;
}

export default function Metrics() {
  return (
    <section className="kp-wrap kp-sec-top" aria-label="Kordia en chiffres">
      <Stagger className="kp-metrics" gap={0.08}>
        {METRICS.map((m) => (
          <StaggerItem key={m.text} className={`kp-metric ${m.tone}`}>
            <div className="kp-metric-val"><Count to={m.value} /><small>{m.unit}</small></div>
            <p>{m.text}</p>
          </StaggerItem>
        ))}
      </Stagger>
    </section>
  );
}
