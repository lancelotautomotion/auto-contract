import { ArrowRight, ImageIcon, Sparkles, FileText, Paperclip, BedDouble } from "lucide-react";

export default function StepSuccess({
  giteName,
  giteCount,
  isMulti,
  isGuesthouse,
  onDashboard,
}: {
  giteName: string;
  giteCount?: number;
  giteNames?: string[];
  isMulti?: boolean;
  isGuesthouse?: boolean;
  onDashboard: () => void;
}) {
  const count = giteCount ?? 1;
  const next = [
    ...(isGuesthouse ? [{ Icon: BedDouble, text: "Créer vos chambres et leurs tarifs" }] : []),
    { Icon: ImageIcon, text: "Ajouter votre logo, visible sur les contrats et les emails" },
    { Icon: Sparkles, text: "Proposer vos options (linge, ménage, jacuzzi…)" },
    { Icon: FileText, text: "Personnaliser votre modèle de contrat" },
    { Icon: Paperclip, text: "Joindre vos documents (règlement, guide d'accueil…)" },
  ];

  return (
    <div className="ob-success">
      <div className="ob-success-anim" aria-hidden="true">
        <svg viewBox="0 0 64 64" width="72" height="72">
          <circle className="ob-ring" cx="32" cy="32" r="29" />
          <path className="ob-tick" d="M20 33.5l8 8 16-17" />
        </svg>
        <span className="ob-burst" />
      </div>

      <h2 className="ob-title ob-stagger" style={{ "--i": 2 } as React.CSSProperties}>Votre espace est prêt&nbsp;!</h2>
      <p className="ob-sub ob-stagger" style={{ "--i": 3 } as React.CSSProperties}>
        {isMulti && count > 1
          ? <>Vos <strong className="ob-em">{count} hébergements</strong> sont configurés.</>
          : <><strong className="ob-em">{giteName}</strong> est configuré.</>}
        {" "}Votre essai de 30 jours commence aujourd&apos;hui.
      </p>

      <div className="ob-next ob-stagger" style={{ "--i": 4 } as React.CSSProperties}>
        <p className="ob-next-title">Pour aller plus loin, dans « Mon hébergement »</p>
        <ul>
          {next.map(({ Icon, text }, i) => (
            <li key={text} className="ob-stagger" style={{ "--i": 5 + i } as React.CSSProperties}>
              <span className="ob-perk-ic"><Icon size={15} strokeWidth={1.8} /></span>
              {text}
            </li>
          ))}
        </ul>
      </div>

      <button type="button" className="ob-submit ob-stagger" style={{ "--i": 6 + next.length } as React.CSSProperties} onClick={onDashboard}>
        Accéder au tableau de bord
        <ArrowRight size={17} strokeWidth={2} />
      </button>
    </div>
  );
}
