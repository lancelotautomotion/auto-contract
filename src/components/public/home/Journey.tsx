'use client';

import { useId, useRef, useState } from 'react';
import { AnimatePresence, m } from 'framer-motion';
import { Archive, BellRing, CalendarDays, FileText, RefreshCw, Scale, ShieldCheck, SlidersHorizontal } from 'lucide-react';
import { EASE, Reveal } from '../Reveal';
import ContractFill from './visuals/ContractFill';
import SignaturePad from './visuals/SignaturePad';
import PlanningVisual from './visuals/PlanningVisual';
import DepositVisual from './visuals/DepositVisual';

const TABS = [
  {
    key: 'contrat',
    label: 'Le contrat',
    title: 'Le contrat se remplit tout seul.',
    text: 'Vos infos de réservation remplissent les balises de votre modèle. Zéro saisie manuelle, zéro clause oubliée.',
    items: [
      { icon: FileText, title: 'Génération automatique', desc: 'Le contrat se remplit à partir de vos infos de réservation.' },
      { icon: SlidersHorizontal, title: '100 % personnalisable', desc: "Clauses, tarifs, caution, règlement intérieur : chaque contrat s'adapte." },
      { icon: Scale, title: 'Pensé pour la location saisonnière', desc: 'Modèle établi au regard du Code du tourisme, signature électronique, archives.' },
    ],
    Visual: ContractFill,
  },
  {
    key: 'signature',
    label: 'La signature',
    title: 'Signé en 30 secondes, depuis un téléphone.',
    text: "Le locataire reçoit un lien par email, lit le contrat et signe du doigt. Pas d'application, pas de compte, pas d'imprimante.",
    items: [
      { icon: ShieldCheck, title: 'Signature électronique eIDAS', desc: 'Règlement UE n°910/2014 : recevable en justice, zéro papier.' },
      { icon: Archive, title: 'Horodatage et IP enregistrés', desc: 'Les preuves de signature sont conservées et le PDF signé part aux deux parties.' },
    ],
    Visual: SignaturePad,
  },
  {
    key: 'planning',
    label: 'Le planning',
    title: "Toute la saison, d'un coup d'œil.",
    text: 'Chaque séjour affiche son statut en temps réel : signé, envoyé, en attente. Vos réservations Airbnb et Booking s’y ajoutent.',
    items: [
      { icon: CalendarDays, title: 'Calendrier avec statuts', desc: "Visualisez toutes vos réservations d'un coup d'œil." },
      { icon: RefreshCw, title: 'Synchronisation iCal', desc: 'Importez vos liens Airbnb et Booking : les dates prises sont grisées, fini le double booking.' },
    ],
    Visual: PlanningVisual,
  },
  {
    key: 'acompte',
    label: "L'acompte",
    title: 'Les relances partent sans vous.',
    text: "Contrat non signé à J+2 ? Kordia relance le locataire par email. Quand l'acompte arrive, un clic et le contrat signé lui est envoyé.",
    items: [
      { icon: BellRing, title: 'Relances automatiques', desc: "Plus besoin de courir après personne." },
      { icon: Archive, title: 'Archivage et téléchargement', desc: 'Tous vos contrats signés, téléchargeables à tout moment.' },
    ],
    Visual: DepositVisual,
  },
];

export default function Journey() {
  const [active, setActive] = useState(0);
  const uid = useId();
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const tab = TABS[active];

  const onKey = (e: React.KeyboardEvent, i: number) => {
    let next = -1;
    if (e.key === 'ArrowRight') next = (i + 1) % TABS.length;
    if (e.key === 'ArrowLeft') next = (i - 1 + TABS.length) % TABS.length;
    if (e.key === 'Home') next = 0;
    if (e.key === 'End') next = TABS.length - 1;
    if (next < 0) return;
    e.preventDefault();
    setActive(next);
    tabRefs.current[next]?.focus();
  };

  return (
    <section className="kp-section" id="fonctionnalites" aria-labelledby="journey-title">
      <div className="kp-wrap">
        <Reveal className="kp-head">
          <p className="kp-eyebrow is-g">Fonctionnalités</p>
          <h2 id="journey-title" className="kp-h2">Un contrat pro en <span className="kp-g">3 minutes</span>, pas 30.</h2>
          <p className="kp-lead">De la réservation à l&apos;acompte, chaque étape est prise en charge. Choisissez-en une, et essayez.</p>
        </Reveal>

        <Reveal className="kp-journey" delay={0.05}>
          <div className="kp-tabs" role="tablist" aria-label="Étapes du parcours Kordia">
            {TABS.map((t, i) => (
              <button
                key={t.key}
                ref={(el) => { tabRefs.current[i] = el; }}
                id={`${uid}-tab-${t.key}`}
                type="button"
                role="tab"
                className="kp-tab"
                aria-selected={i === active}
                aria-controls={`${uid}-panel`}
                tabIndex={i === active ? 0 : -1}
                onClick={() => setActive(i)}
                onKeyDown={(e) => onKey(e, i)}
              >
                <span className="kp-tab-n">0{i + 1}</span>
                {t.label}
              </button>
            ))}
          </div>

          <AnimatePresence mode="wait" initial={false}>
            <m.div
              key={tab.key}
              id={`${uid}-panel`}
              role="tabpanel"
              aria-labelledby={`${uid}-tab-${tab.key}`}
              className="kp-panel"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.35, ease: EASE }}
            >
              <div className="kp-panel-copy">
                <h3 className="kp-h3">{tab.title}</h3>
                <p className="kp-lead">{tab.text}</p>
                <ul className="kp-panel-list">
                  {tab.items.map((it) => (
                    <li key={it.title}>
                      <span className="kp-ico"><it.icon size={17} strokeWidth={1.9} /></span>
                      <span><strong>{it.title}</strong><span>{it.desc}</span></span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="kp-panel-vis">
                <tab.Visual />
              </div>
            </m.div>
          </AnimatePresence>
        </Reveal>
      </div>
    </section>
  );
}
