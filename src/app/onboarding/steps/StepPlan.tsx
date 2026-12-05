import { Check } from "lucide-react";
import StepHead from "../ui/StepHead";

type PlanId = "essential" | "maison" | "etape";

interface Props {
  selected: string | null;
  onSelect: (plan: PlanId) => void;
}

const plans: { id: PlanId; name: string; price: string; period: string; tone: "violet" | "green" | "muted"; available: boolean }[] = [
  { id: "essential", name: "Essentiel", price: "dès 10 €", period: "HT / mois · jusqu'à 5 hébergements", tone: "violet", available: true },
  { id: "maison", name: "Maison d'Hôtes", price: "20 €", period: "HT / mois · jusqu'à 5 chambres (1 même site)", tone: "green", available: true },
  { id: "etape", name: "Kordia Étape", price: "25 €", period: "HT / mois · hébergements multi-espaces", tone: "muted", available: false },
];

const DETAILS: Record<string, string> = {
  essential: "Jusqu'à 5 hébergements entiers · 10 €/mois pour 1, puis 20 €/mois de 2 à 5. Contrats illimités, toutes les fonctionnalités incluses.",
  maison: "Location par chambre (jusqu'à 5 chambres, 15 personnes) sur un même site. Gestion des repas et taxe de séjour au réel.",
};

export default function StepPlan({ selected, onSelect }: Props) {
  return (
    <div className="ob-step">
      <StepHead title="Quelle offre vous intéresse ?" sub="30 jours d'essai gratuit. Aucun prélèvement avant la fin." />

      <div className="ob-choices" role="radiogroup" aria-label="Offre">
        {plans.map((plan, i) => {
          const isSelected = selected === plan.id;
          return (
            <button
              key={plan.id}
              type="button"
              role="radio"
              aria-checked={isSelected}
              disabled={!plan.available}
              onClick={() => plan.available && onSelect(plan.id)}
              className={`ob-choice ob-stagger tone-${plan.tone}${isSelected ? " is-selected" : ""}`}
              style={{ "--i": i } as React.CSSProperties}
            >
              <span className="ob-radio" aria-hidden="true"><Check size={12} strokeWidth={3} /></span>
              <span className="ob-choice-body">
                <span className="ob-choice-name">
                  {plan.name}
                  {!plan.available && <span className="ob-soon">Bientôt</span>}
                </span>
                <span className="ob-choice-sub"><strong>{plan.price}</strong> {plan.period}</span>
              </span>
            </button>
          );
        })}
      </div>

      {selected && DETAILS[selected] && (
        <div key={selected} className={`ob-hint ob-pop${selected === "maison" ? " tone-green" : ""}`}>{DETAILS[selected]}</div>
      )}
    </div>
  );
}
