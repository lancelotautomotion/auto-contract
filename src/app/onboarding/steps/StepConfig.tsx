import type { UseFormRegister, FieldErrors, UseFormRegisterReturn } from "react-hook-form";
import { Check } from "lucide-react";
import type { OnboardingValues } from "../types";
import StepHead from "../ui/StepHead";

export type GiteConfig = { capacity: string; cleaningFee: string; touristTax: string };
export type GiteConfigErrors = { capacity?: string; cleaningFee?: string; touristTax?: string };

interface Props {
  register: UseFormRegister<OnboardingValues>;
  errors: FieldErrors<OnboardingValues>;
  isGuesthouse?: boolean;
  isMulti?: boolean;
  giteNames?: string[];
  giteCount?: number;
  giteConfigs?: GiteConfig[];
  configErrors?: GiteConfigErrors[];
  onConfigChange?: (index: number, field: keyof GiteConfig, value: string) => void;
}

type FieldProps = {
  id: string;
  label: string;
  unit: string;
  error?: string;
  inputProps: React.InputHTMLAttributes<HTMLInputElement> | UseFormRegisterReturn;
  attrs: React.InputHTMLAttributes<HTMLInputElement>;
};

function UnitField({ id, label, unit, error, inputProps, attrs }: FieldProps) {
  return (
    <div className="ob-field">
      <label className="ob-label" htmlFor={id}>{label}</label>
      <div className={`ob-affix${error ? " ob-input--error" : ""}`}>
        <input id={id} className="ob-affix-input" inputMode="decimal" aria-invalid={!!error} {...attrs} {...inputProps} />
        <span className="ob-affix-unit">{unit}</span>
      </div>
      {error && <span className="ob-field-error">{error}</span>}
    </div>
  );
}

const CAP = { type: "number", min: "1", max: "100" } as const;
const EUR = { type: "number", min: "0", step: "0.01" } as const;

function GiteConfigBlock({
  index, label, config, errors, onChange,
}: {
  index: number;
  label: string;
  config: GiteConfig;
  errors: GiteConfigErrors;
  onChange: (field: keyof GiteConfig, value: string) => void;
}) {
  const bind = (field: keyof GiteConfig) => ({ value: config[field], onChange: (e: React.ChangeEvent<HTMLInputElement>) => onChange(field, e.target.value) });
  return (
    <fieldset className="ob-group ob-stagger" style={{ "--i": index } as React.CSSProperties}>
      <legend className="ob-group-title"><span className="ob-group-num">{index + 1}</span>{label}</legend>
      <div className="ob-row-3">
        <UnitField id={`ob-cap-${index}`} label="Capacité" unit="pers." error={errors.capacity} attrs={{ ...CAP, placeholder: "12" }} inputProps={bind("capacity")} />
        <UnitField id={`ob-clean-${index}`} label="Frais de ménage" unit="€" error={errors.cleaningFee} attrs={{ ...EUR, placeholder: "90" }} inputProps={bind("cleaningFee")} />
        <UnitField id={`ob-tax-${index}`} label="Taxe de séjour" unit="€/nuit/pers." error={errors.touristTax} attrs={{ ...EUR, placeholder: "1,32" }} inputProps={bind("touristTax")} />
      </div>
    </fieldset>
  );
}

export default function StepConfig({
  register, errors,
  isGuesthouse, isMulti, giteNames, giteCount, giteConfigs, configErrors, onConfigChange,
}: Props) {
  return (
    <div className="ob-step">
      <StepHead
        title="Configuration de base"
        sub={isGuesthouse
          ? "La taxe de séjour appliquée par adulte et par nuit. Vos chambres se configurent ensuite depuis le tableau de bord."
          : isMulti
          ? "Les valeurs par défaut de chaque hébergement. Vous pourrez les ajuster sur chaque séjour."
          : "Les valeurs par défaut de vos réservations. Vous pourrez les ajuster sur chaque séjour."}
      />

      {isGuesthouse ? (
        <UnitField
          id="ob-tax" label="Taxe de séjour" unit="€/adulte/nuit"
          error={errors.touristTax ? (errors.touristTax.message || "Requis") : undefined}
          attrs={{ ...EUR, placeholder: "1,00" }}
          inputProps={register("touristTax", { valueAsNumber: true, required: true, min: { value: 0, message: "Valeur invalide" } })}
        />
      ) : isMulti && giteConfigs && onConfigChange ? (
        Array.from({ length: giteCount ?? 1 }).map((_, i) => (
          <GiteConfigBlock
            key={i}
            index={i}
            label={giteNames?.[i] || `Hébergement ${i + 1}`}
            config={giteConfigs[i] ?? { capacity: "", cleaningFee: "", touristTax: "" }}
            errors={configErrors?.[i] ?? {}}
            onChange={(field, value) => onConfigChange(i, field, value)}
          />
        ))
      ) : (
        <div className="ob-row-3">
          <UnitField id="ob-cap" label="Capacité" unit="pers." error={errors.capacity ? (errors.capacity.message || "Requis") : undefined} attrs={CAP}
            inputProps={register("capacity", { valueAsNumber: true, required: true, min: { value: 1, message: "Minimum 1 personne" } })} />
          <UnitField id="ob-clean" label="Frais de ménage" unit="€" error={errors.cleaningFee ? (errors.cleaningFee.message || "Requis") : undefined} attrs={EUR}
            inputProps={register("cleaningFee", { valueAsNumber: true, required: true, min: { value: 0, message: "Valeur invalide" } })} />
          <UnitField id="ob-tax" label="Taxe de séjour" unit="€/nuit/pers." error={errors.touristTax ? (errors.touristTax.message || "Requis") : undefined} attrs={EUR}
            inputProps={register("touristTax", { valueAsNumber: true, required: true, min: { value: 0, message: "Valeur invalide" } })} />
        </div>
      )}

      <label className={`ob-cgu${errors.cguAccepted ? " is-error" : ""}`}>
        <input
          type="checkbox"
          className="ob-check-input"
          {...register("cguAccepted", {
            required: "Vous devez accepter les CGU pour continuer",
          })}
        />
        <span className="ob-check" aria-hidden="true"><Check size={13} strokeWidth={3} /></span>
        <span className="ob-cgu-text">
          J&apos;utilise Kordia pour mon activité de location et j&apos;accepte les{" "}
          <a href="/legal/cgu" target="_blank" rel="noreferrer">CGU</a>, l&apos;
          <a href="/legal/dpa" target="_blank" rel="noreferrer">accord de traitement des données</a>{" "}
          et la{" "}
          <a href="/legal/confidentialite" target="_blank" rel="noreferrer">politique de confidentialité</a>.
        </span>
      </label>
      {errors.cguAccepted && (
        <span className="ob-field-error ob-cgu-error">{String(errors.cguAccepted.message)}</span>
      )}
    </div>
  );
}
