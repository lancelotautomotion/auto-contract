import type { StepFormProps } from "../types";
import StepHead from "../ui/StepHead";

export default function StepProperty({ register, errors }: StepFormProps) {
  return (
    <div className="ob-step">
      <StepHead title="Votre hébergement" sub="Le nom apparaîtra sur vos contrats et dans les emails à vos locataires." />

      <div className="ob-field">
        <label className="ob-label" htmlFor="ob-giteName">Nom de l&apos;hébergement</label>
        <input
          id="ob-giteName"
          className={`ob-input${errors.giteName ? " ob-input--error" : ""}`}
          placeholder="Ex. Gîte des Tilleuls"
          autoFocus
          aria-invalid={!!errors.giteName}
          {...register("giteName", {
            required: "Le nom de l'hébergement est requis",
          })}
        />
        {errors.giteName && <span className="ob-field-error">{errors.giteName.message}</span>}
      </div>

      <div className="ob-field">
        <label className="ob-label" htmlFor="ob-address">Adresse <span className="ob-opt-tag">facultatif</span></label>
        <input id="ob-address" className="ob-input" placeholder="12 chemin des Pins" autoComplete="street-address" {...register("address")} />
      </div>

      <div className="ob-row ob-row-city">
        <div className="ob-field">
          <label className="ob-label" htmlFor="ob-zip">Code postal</label>
          <input id="ob-zip" className="ob-input" placeholder="33000" inputMode="numeric" autoComplete="postal-code" {...register("zipCode")} />
        </div>
        <div className="ob-field">
          <label className="ob-label" htmlFor="ob-city">Ville</label>
          <input id="ob-city" className="ob-input" placeholder="Bordeaux" autoComplete="address-level2" {...register("city")} />
        </div>
      </div>
    </div>
  );
}
