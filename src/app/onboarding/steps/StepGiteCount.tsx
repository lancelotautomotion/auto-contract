import StepHead from "../ui/StepHead";

const SUBS: Record<number, string> = {
  1: "Pour commencer. Vous pourrez en ajouter d'autres plus tard.",
  2: "Vous gérez deux biens distincts.",
  3: "Vous gérez trois biens distincts.",
  4: "Vous gérez quatre biens distincts.",
  5: "Vous gérez cinq biens distincts.",
};

interface Props {
  selected: number | null;
  onSelect: (n: number) => void;
}

export default function StepGiteCount({ selected, onSelect }: Props) {
  return (
    <div className="ob-step">
      <StepHead title="Combien d'hébergements gérez-vous ?" sub="Vous pourrez en ajouter depuis le tableau de bord à tout moment." />

      <div className="ob-count" role="radiogroup" aria-label="Nombre d'hébergements">
        {[1, 2, 3, 4, 5].map((n, i) => (
          <button
            key={n}
            type="button"
            role="radio"
            aria-checked={selected === n}
            aria-label={`${n} hébergement${n > 1 ? "s" : ""}`}
            className={`ob-count-btn ob-stagger${selected === n ? " is-selected" : ""}`}
            style={{ "--i": i } as React.CSSProperties}
            onClick={() => onSelect(n)}
          >
            {n}
          </button>
        ))}
      </div>

      <p key={selected ?? 0} className={`ob-count-sub${selected ? " ob-pop" : ""}`}>
        {selected ? <><strong>{selected} hébergement{selected > 1 ? "s" : ""}</strong> · {SUBS[selected]}</> : "Touchez un nombre pour continuer."}
      </p>
    </div>
  );
}
