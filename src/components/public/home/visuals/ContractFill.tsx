'use client';

import { useEffect, useRef, useState } from 'react';
import { m, useInView } from 'framer-motion';
import { FileCheck2 } from 'lucide-react';
import { useReduced } from '../../useReduced';

const FIELDS = [
  { tag: '[Nom client]', val: 'Martin Dupont' },
  { tag: '[Date arrivée]', val: '12 juillet' },
  { tag: '[Date départ]', val: '19 juillet' },
  { tag: '[Loyer €]', val: '1 400 €' },
  { tag: '[Acompte €]', val: '420 €' },
];

function Field({ i, filled }: { i: number; filled: number }) {
  const on = filled > i;
  return (
    <m.span
      className={`kp-tagv ${on ? 'is-val' : 'is-tag'}`}
      animate={on ? { scale: [1, 1.08, 1] } : { scale: 1 }}
      transition={{ duration: 0.45 }}
    >
      {on ? FIELDS[i].val : FIELDS[i].tag}
    </m.span>
  );
}

export default function ContractFill() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { amount: 0.4 });
  const reduce = useReduced();
  const [filled, setFilled] = useState(0);
  const shown = reduce ? FIELDS.length : filled;

  useEffect(() => {
    if (!inView || reduce) return;
    const done = filled >= FIELDS.length;
    const t = setTimeout(() => setFilled(done ? 0 : filled + 1), done ? 2600 : filled === 0 ? 900 : 650);
    return () => clearTimeout(t);
  }, [filled, inView, reduce]);

  return (
    <div className="kp-doc" ref={ref} aria-hidden>
      <h4>Contrat de location saisonnière</h4>
      <p>
        Entre le gîte Les Lavandes et <Field i={0} filled={shown} />, pour un séjour du <Field i={1} filled={shown} /> au{' '}
        <Field i={2} filled={shown} />. Le loyer est fixé à <Field i={3} filled={shown} />, dont un acompte de{' '}
        <Field i={4} filled={shown} /> à la signature.
      </p>
      <div className="kp-doc-lines">
        <i style={{ width: '100%' }} /><i style={{ width: '92%' }} /><i style={{ width: '76%' }} />
      </div>
      <div className="kp-doc-foot">
        <span>Mentions légales incluses</span>
        <m.span
          className={`kp-tagv ${shown >= FIELDS.length ? 'is-val' : 'is-tag'}`}
          style={{ gap: 6, fontFamily: 'inherit' }}
          animate={{ opacity: shown >= FIELDS.length ? 1 : 0.5 }}
        >
          <FileCheck2 size={14} strokeWidth={2} /> {shown >= FIELDS.length ? 'PDF prêt' : `${shown}/${FIELDS.length}`}
        </m.span>
      </div>
    </div>
  );
}
