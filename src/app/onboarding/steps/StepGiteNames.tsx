import StepHead from "../ui/StepHead";

interface Props {
  count: number;
  names: string[];
  onChange: (index: number, value: string) => void;
  errors: string[];
}

const PLACEHOLDERS = [
  "Ex. Gîte des Tilleuls",
  "Ex. La Maison des Lavandes",
  "Ex. Le Chalet des Cimes",
  "Ex. La Bastide des Oliviers",
  "Ex. Le Moulin du Pré",
];

export default function StepGiteNames({ count, names, onChange, errors }: Props) {
  return (
    <div className="ob-step">
      <StepHead
        title={count === 1 ? "Votre hébergement" : "Nommez vos hébergements"}
        sub="Ces noms apparaîtront sur vos contrats. Adresses, tarifs et options se règlent ensuite depuis le tableau de bord."
      />

      <div className="ob-fields">
        {Array.from({ length: count }).map((_, i) => (
          <div key={i} className="ob-field ob-stagger" style={{ "--i": i } as React.CSSProperties}>
            <label className="ob-label" htmlFor={`ob-gite-${i}`}>
              {count === 1 ? "Nom de l'hébergement" : `Hébergement ${i + 1}`}
            </label>
            <input
              id={`ob-gite-${i}`}
              className={`ob-input${errors[i] ? " ob-input--error" : ""}`}
              placeholder={PLACEHOLDERS[i]}
              value={names[i] ?? ""}
              onChange={(e) => onChange(i, e.target.value)}
              autoFocus={i === 0}
              aria-invalid={!!errors[i]}
            />
            {errors[i] && <span className="ob-field-error">{errors[i]}</span>}
          </div>
        ))}
      </div>
    </div>
  );
}
