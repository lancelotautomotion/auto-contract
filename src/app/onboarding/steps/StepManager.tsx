import type { StepFormProps } from "../types";
import StepHead from "../ui/StepHead";

export default function StepManager({ register, errors }: StepFormProps) {
  return (
    <div className="ob-step">
      <StepHead title="Vos coordonnées" sub="Elles apparaîtront sur vos contrats et dans les emails envoyés à vos locataires." />

      <div className="ob-field">
        <label className="ob-label" htmlFor="ob-email">Email de contact</label>
        <input
          id="ob-email"
          className={`ob-input${errors.email ? " ob-input--error" : ""}`}
          type="email"
          autoComplete="email"
          autoFocus
          aria-invalid={!!errors.email}
          {...register("email", {
            required: "L'email est requis",
            pattern: {
              value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
              message: "Adresse email invalide",
            },
          })}
        />
        {errors.email && <span className="ob-field-error">{errors.email.message}</span>}
      </div>

      <div className="ob-field">
        <label className="ob-label" htmlFor="ob-phone">Téléphone <span className="ob-opt-tag">facultatif</span></label>
        <input id="ob-phone" className="ob-input" type="tel" autoComplete="tel" placeholder="06 12 34 56 78" {...register("phone")} />
      </div>
    </div>
  );
}
