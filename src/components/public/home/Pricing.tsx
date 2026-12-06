import Link from 'next/link';
import { ArrowRight, Check } from 'lucide-react';
import { Reveal, Stagger, StaggerItem } from '../Reveal';
import { HOME_FAQ } from './faq';

export default function Pricing() {
  return (
    <section className="kp-section" id="tarifs" aria-labelledby="pricing-title">
      <div className="kp-wrap">
        <Reveal className="kp-head is-center">
          <p className="kp-eyebrow is-v">Tarifs</p>
          <h2 id="pricing-title" className="kp-h2">Simple, <span className="kp-v">transparent</span>, sans surprise.</h2>
          <p className="kp-lead">1 mois gratuit pour tester à votre rythme. Sans carte bancaire.</p>
        </Reveal>

        <Stagger className="kp-prices" gap={0.08}>
          <StaggerItem className="kp-price is-feat">
            <div className="kp-price-top">
              <div>
                <h3 className="kp-price-name">Essentiel</h3>
                <p className="kp-price-for">Propriétaires de gîtes et meublés</p>
              </div>
              <span className="kp-badge is-v">Le plus choisi</span>
            </div>
            <div>
              <div className="kp-price-amount"><em>dès</em><strong>10 €</strong></div>
              <p className="kp-price-per">par mois · 1 hébergement</p>
              <p className="kp-price-note">puis 20 €/mois de 2 à 5 hébergements entiers</p>
            </div>
            <ul className="kp-price-feats">
              <li><Check size={17} strokeWidth={2.6} />Contrats automatiques illimités</li>
              <li><Check size={17} strokeWidth={2.6} />Signature conforme eIDAS</li>
              <li><Check size={17} strokeWidth={2.6} />Relances automatiques</li>
            </ul>
            <Link className="kp-btn kp-btn-violet kp-btn-block" href="/sign-up">
              Essayer gratuitement 30 jours <ArrowRight size={17} strokeWidth={2} />
            </Link>
          </StaggerItem>

          <StaggerItem className="kp-price">
            <div className="kp-price-top">
              <div>
                <h3 className="kp-price-name">Maison d&apos;Hôtes</h3>
                <p className="kp-price-for">Propriétaires de chambres d&apos;hôtes</p>
              </div>
            </div>
            <div>
              <div className="kp-price-amount"><strong>20 €</strong></div>
              <p className="kp-price-per">par mois · jusqu&apos;à 5 chambres (1 même site)</p>
            </div>
            <ul className="kp-price-feats">
              <li><Check size={17} strokeWidth={2.6} />Tout le plan Essentiel</li>
              <li><Check size={17} strokeWidth={2.6} />Réservation par chambre</li>
              <li><Check size={17} strokeWidth={2.6} />Gestion de la demi-pension</li>
            </ul>
            <Link className="kp-btn kp-btn-green kp-btn-block" href="/sign-up">
              Essayer gratuitement 30 jours <ArrowRight size={17} strokeWidth={2} />
            </Link>
          </StaggerItem>

          <StaggerItem className="kp-price is-soon">
            <div className="kp-price-top">
              <div>
                <h3 className="kp-price-name">Kordia Étape</h3>
                <p className="kp-price-for">Gîtes d&apos;étape, auberges, dortoirs</p>
              </div>
              <span className="kp-badge is-muted">Bientôt</span>
            </div>
            <div>
              <div className="kp-price-amount"><strong>25 €</strong></div>
              <p className="kp-price-per">par mois · hébergements multi-espaces</p>
            </div>
            <ul className="kp-price-feats">
              <li><Check size={17} strokeWidth={2.6} />Tout le plan Maison d&apos;Hôtes</li>
              <li><Check size={17} strokeWidth={2.6} />Réservation par lit ou dortoir</li>
              <li><Check size={17} strokeWidth={2.6} />Planification multi-espaces</li>
            </ul>
            <span className="kp-soon-cta">Bientôt disponible</span>
          </StaggerItem>
        </Stagger>

        <div className="kp-faq">
          <Reveal className="kp-head" >
            <p className="kp-eyebrow">Questions fréquentes</p>
            <h2 className="kp-h3">Ce qu&apos;on nous demande avant de se lancer.</h2>
            <p className="kp-lead" style={{ fontSize: 15.5 }}>Une autre question ? <Link href="/contact" style={{ color: 'var(--p-violet-ink)', fontWeight: 650 }}>Écrivez-nous</Link>, un humain vous répond sous 24 h ouvrées.</p>
          </Reveal>
          <Stagger className="kp-faq-list" gap={0.06}>
            {HOME_FAQ.map((f, i) => (
              <StaggerItem key={f.q}>
                <details className="kp-qa" open={i === 0}>
                  <summary>{f.q}<span className="kp-qa-plus" aria-hidden /></summary>
                  <p className="kp-qa-a">{f.a}</p>
                </details>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </div>
    </section>
  );
}
