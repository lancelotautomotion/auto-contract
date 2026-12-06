'use client';

import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, m, useInView } from 'framer-motion';
import { Check, Minus } from 'lucide-react';
import { Reveal, Stagger, StaggerItem } from '../Reveal';
import { useReduced } from '../useReduced';

const ITEMS = [
  {
    q: '«\u00a0Je fais mes contrats sur Word, un par un.\u00a0»',
    before: 'Copier-coller les infos, modifier les dates et les montants, relire, vérifier les clauses. 30 à 60 min par réservation.',
    after: 'Le contrat se génère automatiquement. Validez et envoyez en 1 clic.',
  },
  {
    q: '«\u00a0Mon locataire ne renvoie jamais le contrat signé.\u00a0»',
    before: 'Impression, signature papier, scan, renvoi… Le client oublie, vous relancez. La réservation reste floue.',
    after: 'Le client signe en 30 secondes depuis son téléphone, sans compte.',
  },
  {
    q: '«\u00a0Je ne sais pas où en est mon contrat.\u00a0»',
    before: "Contrat envoyé par email. Pas de retour. Impossible de savoir si le client l'a ouvert, signé, ou ignoré.",
    after: 'Suivi en temps réel : généré, envoyé, ouvert, signé.',
  },
  {
    q: '«\u00a0La signature électronique, c’est vraiment légal ?\u00a0»',
    before: 'Beaucoup de gérants pensent que seule la signature manuscrite est valide. Ils hésitent à passer le cap.',
    after: 'Signature électronique eIDAS (UE n°910/2014), recevable en justice. Horodatée, IP enregistrée, PDF envoyé aux deux parties.',
  },
  {
    q: '«\u00a0Airbnb prend 15 à 20 % sur mes réservations.\u00a0»',
    before: "Sans outil professionnel, pas moyen de gérer les réservations directes avec le même sérieux qu'une plateforme.",
    after: "1 réservation directe en plus, c'est 1 an d'abonnement remboursé.",
  },
  {
    q: '«\u00a0Mes infos sont éparpillées partout.\u00a0»',
    before: "Contrats dans un dossier, mails dans Gmail, calendrier sur papier. Zéro vue d'ensemble.",
    after: 'Tout au même endroit : calendrier, contrats, statuts, archives.',
  },
];

const MODES = ['Avant', 'Avec Kordia'] as const;

export default function BeforeAfter() {
  const [after, setAfter] = useState(false);
  const touched = useRef(false);
  const grid = useRef<HTMLDivElement>(null);
  const inView = useInView(grid, { once: true, amount: 0.35 });
  const reduce = useReduced();

  // Show the problems first, then flip once to the solution, unless the visitor already chose.
  useEffect(() => {
    if (!inView || reduce) return;
    const t = setTimeout(() => { if (!touched.current) setAfter(true); }, 2200);
    return () => clearTimeout(t);
  }, [inView, reduce]);

  const choose = (v: boolean) => { touched.current = true; setAfter(v); };

  return (
    <section className="kp-section" id="problemes" aria-labelledby="ba-title">
      <div className="kp-wrap">
        <div className="kp-ba-bar">
          <Reveal className="kp-head">
            <p className="kp-eyebrow is-v">Problèmes résolus</p>
            <h2 id="ba-title" className="kp-h2">Vous vous reconnaissez&nbsp;?</h2>
            <p className="kp-lead">Chaque propriétaire de gîte fait face aux mêmes galères administratives. Kordia les résout une par une.</p>
          </Reveal>
          <Reveal delay={0.1}>
            <div className="kp-seg" role="group" aria-label="Comparer avant et avec Kordia">
              <span className="kp-seg-thumb" aria-hidden style={{ width: 'calc(50% - 4px)', transform: `translateX(${after ? '100%' : '0'})` }} />
              {MODES.map((label, i) => (
                <button key={label} type="button" aria-pressed={after === (i === 1)} onClick={() => choose(i === 1)}>
                  {label}
                </button>
              ))}
            </div>
          </Reveal>
        </div>

        <div ref={grid}>
          <Stagger className="kp-ba-grid" gap={0.06}>
            {ITEMS.map((it, i) => (
              <StaggerItem key={it.q} className={`kp-ba-card${after ? ' is-after' : ''}`}>
                <h3 className="kp-ba-q">{it.q}</h3>
                <AnimatePresence mode="wait" initial={false}>
                  <m.p
                    key={after ? 'a' : 'b'}
                    className={`kp-ba-body ${after ? 'is-after' : 'is-before'}`}
                    initial={{ opacity: 0, y: 10, filter: 'blur(4px)' }}
                    animate={{ opacity: 1, y: 0, filter: 'blur(0px)', transition: { duration: 0.4, delay: i * 0.05 } }}
                    exit={{ opacity: 0, y: -8, filter: 'blur(4px)', transition: { duration: 0.18 } }}
                  >
                    {after ? <Check size={17} strokeWidth={2.6} /> : <Minus size={17} strokeWidth={2.4} />}
                    <span>{after ? it.after : it.before}</span>
                  </m.p>
                </AnimatePresence>
                <span className="kp-ba-tag">{after ? 'Avec Kordia' : 'Avant'}</span>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </div>
    </section>
  );
}
