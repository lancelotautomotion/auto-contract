import { ArrowRight, FileSignature, PenLine, BellRing, Gift } from "lucide-react";

const PERKS = [
  { Icon: FileSignature, text: "Contrats générés automatiquement" },
  { Icon: PenLine, text: "Signature en ligne conforme eIDAS" },
  { Icon: BellRing, text: "Relances d'acompte automatiques" },
];

export default function StepWelcome({
  firstName,
  onStart,
}: {
  firstName: string;
  onStart: () => void;
}) {
  return (
    <div className="ob-welcome">
      <div className="ob-welcome-mark" aria-hidden="true">
        <img src="/KORDIA.svg" alt="" />
      </div>
      <h1 className="ob-hello ob-stagger" style={{ "--i": 0 } as React.CSSProperties}>
        Bienvenue{firstName ? `, ${firstName}` : ""}<span className="v">.</span>
      </h1>
      <p className="ob-sub ob-stagger" style={{ "--i": 1 } as React.CSSProperties}>
        Configurez votre hébergement en 2 minutes. Tout reste modifiable ensuite.
      </p>

      <ul className="ob-perks">
        {PERKS.map(({ Icon, text }, i) => (
          <li key={text} className="ob-stagger" style={{ "--i": i + 2 } as React.CSSProperties}>
            <span className="ob-perk-ic"><Icon size={16} strokeWidth={1.8} /></span>
            {text}
          </li>
        ))}
      </ul>

      <div className="ob-trial ob-stagger" style={{ "--i": 5 } as React.CSSProperties}>
        <span className="ob-trial-ic"><Gift size={16} strokeWidth={1.8} /></span>
        <p>
          <strong>30 jours d&apos;essai</strong> à partir de maintenant : accès complet, sans engagement.
        </p>
      </div>

      <button type="button" className="ob-submit ob-stagger" style={{ "--i": 6 } as React.CSSProperties} onClick={onStart}>
        C&apos;est parti
        <ArrowRight size={17} strokeWidth={2} />
      </button>
    </div>
  );
}
