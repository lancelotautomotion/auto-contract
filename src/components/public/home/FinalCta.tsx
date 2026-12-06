import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { Reveal } from '../Reveal';

const PALETTE = ['#D1EDD4', '#DAD7F0', '#FCE3B0', '#3A3940', '#D1EDD4', '#2F2E36', '#DAD7F0', '#3A3940'];
const ROWS = [
  [120, 60, 180, 90, 140, 70, 200, 110],
  [90, 160, 70, 130, 60, 190, 100, 150],
  [170, 80, 120, 60, 210, 90, 130, 70],
  [60, 140, 100, 180, 80, 120, 70, 160],
];

export default function FinalCta({ title = 'Louez l’esprit libre.', text = 'Essayez Kordia gratuitement pendant 1 mois. Contrats, signatures, suivi : tout est inclus.', cta = 'Démarrer l’essai gratuit' }: { title?: string; text?: string; cta?: string }) {
  return (
    <section className="kp-wrap" aria-labelledby="final-title" style={{ paddingBottom: 72 }}>
      <Reveal className={`kp-final${title.length > 26 ? " is-long" : ""}`}>
        <div className="kp-final-bars" aria-hidden>
          {ROWS.map((row, r) => (
            <div key={r} className="kp-final-row">
              {[...row, ...row].map((w, i) => (
                <i key={i} style={{ width: w, background: PALETTE[(i + r * 3) % PALETTE.length], opacity: 0.9 }} />
              ))}
            </div>
          ))}
        </div>
        <h2 id="final-title">{title}</h2>
        <p>{text}</p>
        <Link className="kp-btn kp-btn-light kp-btn-lg" href="/sign-up">
          {cta} <ArrowRight size={18} strokeWidth={2} />
        </Link>
        <small>Sans carte bancaire · Résiliable à tout moment</small>
      </Reveal>
    </section>
  );
}
