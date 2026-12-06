import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { Reveal } from '../Reveal';
import Toile from './Toile';

export default function FinalCta({ title = 'Louez l’esprit libre.', text = 'Essayez Kordia gratuitement pendant 1 mois. Contrats, signatures, suivi : tout est inclus.', cta = 'Démarrer l’essai gratuit' }: { title?: string; text?: string; cta?: string }) {
  return (
    <section className="kp-wrap" aria-labelledby="final-title" style={{ paddingBottom: 72 }}>
      <Reveal className={`kp-final${title.length > 26 ? " is-long" : ""}`}>
        <Toile id="kp-toile-final" />
        <div className="kp-final-card">
          <h2 id="final-title">{title}</h2>
          <p>{text}</p>
          <Link className="kp-btn kp-btn-violet kp-btn-lg" href="/sign-up">
            {cta} <ArrowRight size={18} strokeWidth={2} />
          </Link>
          <small>Sans carte bancaire · Résiliable à tout moment</small>
        </div>
      </Reveal>
    </section>
  );
}
