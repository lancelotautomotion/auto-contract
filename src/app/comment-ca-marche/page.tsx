import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, Check } from 'lucide-react';
import PublicShell from '@/components/public/PublicShell';
import { Reveal } from '@/components/public/Reveal';
import FinalCta from '@/components/public/home/FinalCta';
import Chapters from './Chapters';
import Screen from './Screens';
import { STEPS } from './steps';
import { CCM_FAQ } from './faq';
import './comment-ca-marche.css';

export const metadata: Metadata = {
  title: 'Comment ça marche',
  description: "De la réservation au contrat signé : configurez votre gîte, recevez la réservation, envoyez le contrat, le locataire signe en ligne et le PDF signé part à l'acompte. Kordia en 5 étapes.",
};

const INDEX = STEPS.map(({ n, short }) => ({ n, short }));

export default function CommentCaMarche() {
  return (
    <PublicShell>
      <section className="kp-hero cm-hero" aria-labelledby="cm-title">
        <div className="kp-hero-frame">
          <div className="kp-hero-card cm-hero-card">
            <p className="kp-hero-kicker kp-in" style={{ ['--i' as string]: 0 }}>{'// Comment ça marche'}</p>
            <h1 id="cm-title" className="kp-display kp-in" style={{ ['--i' as string]: 1 }}>
              De la réservation au contrat signé, <span className="kp-v">en cinq&nbsp;gestes.</span>
            </h1>
            <p className="kp-lead kp-in" style={{ ['--i' as string]: 2 }}>
              Voici exactement ce qui se passe entre la demande d’un locataire et le contrat signé dans vos archives. Vous gardez la main sur l’essentiel, Kordia fait le reste.
            </p>
            <ol className="cm-index kp-in" style={{ ['--i' as string]: 3 }}>
              {STEPS.map((s) => (
                <li key={s.n}>
                  <a href={`#etape-${Number(s.n)}`}>
                    <b>{s.n}</b>
                    <strong>{s.short}</strong>
                    <small>{s.time}</small>
                  </a>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      <div className="cm-steps kp-wrap">
        <Chapters steps={INDEX} />
        {STEPS.map((s) => (
          <article key={s.n} id={`etape-${Number(s.n)}`} className="cm-step" aria-labelledby={`etape-${Number(s.n)}-title`}>
            <Reveal className="cm-step-text">
              <p className="cm-step-meta"><b>{s.n}</b><span>{s.who}</span><span>{s.time}</span></p>
              <h2 id={`etape-${Number(s.n)}-title`} className="kp-h2">{s.title}</h2>
              <p className="kp-lead">{s.desc}</p>
              <ul className="cm-points">
                {s.points.map((pt) => (
                  <li key={pt}><Check size={15} strokeWidth={2.4} />{pt}</li>
                ))}
              </ul>
            </Reveal>
            <Reveal className="cm-step-vis" delay={0.08}>
              <Screen n={s.n} />
            </Reveal>
          </article>
        ))}
      </div>

      <section className="kp-section" aria-labelledby="cm-faq-title">
        <div className="kp-wrap">
          <div className="kp-faq cm-faq">
            <Reveal className="kp-head">
              <p className="kp-eyebrow">Questions fréquentes</p>
              <h2 id="cm-faq-title" className="kp-h3">Vos questions, nos réponses.</h2>
              <p className="kp-lead" style={{ fontSize: 15.5 }}>
                Une question absente ? <Link href="/contact" className="cm-inline-link">Écrivez-nous</Link>, un humain vous répond sous 24 h ouvrées.
              </p>
              <Link href="/sign-up" className="kp-btn kp-btn-violet cm-faq-cta">Essayer gratuitement 1 mois <ArrowRight size={17} strokeWidth={2} /></Link>
            </Reveal>
            <div className="kp-faq-list">
              {CCM_FAQ.map((f, i) => (
                <details key={f.q} className="kp-qa" open={i === 0}>
                  <summary>{f.q}<span className="kp-qa-plus" aria-hidden /></summary>
                  <p className="kp-qa-a">{f.a}</p>
                </details>
              ))}
            </div>
          </div>
        </div>
      </section>

      <FinalCta
        title="Prêt à gagner 30 min par réservation ?"
        text="Configuration en 5 minutes. 30 jours d’essai gratuits. Aucune carte bancaire requise."
        cta="Créer mon compte gratuitement"
      />
    </PublicShell>
  );
}
