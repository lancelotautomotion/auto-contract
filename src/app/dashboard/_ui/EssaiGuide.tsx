"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Check, FlaskConical } from "lucide-react";

export type EssaiStage = "send" | "sign" | "deposit" | "done";

const ORDER: EssaiStage[] = ["send", "sign", "deposit", "done"];

export default function EssaiGuide({ stage, email, footer }: { stage: EssaiStage; email: string; footer?: React.ReactNode }) {
  const reduce = useReducedMotion();
  const at = ORDER.indexOf(stage);
  const steps = [
    { key: "send", title: "Envoyez le contrat", text: <>Appuyez sur « Envoyer pour signature ». Le contrat part sur <strong>{email}</strong>, comme il partira chez vos locataires.</> },
    { key: "sign", title: "Signez depuis votre téléphone", text: <>Ouvrez l&apos;email reçu et signez en tant que locataire. Cette page se met à jour toute seule dès que c&apos;est signé.</> },
    { key: "deposit", title: "Confirmez l'acompte", text: <>Maintenez le bouton « acompte reçu ». Le locataire (vous, ici) reçoit alors automatiquement son contrat signé.</> },
  ];

  return (
    <section className="essai" aria-label="Guide du contrat d'essai">
      <div className="essai-head">
        <span className="essai-badge"><FlaskConical size={14} strokeWidth={2} />Réservation d&apos;essai</span>
        <span className="essai-count">{Math.min(at, 3)}/3</span>
      </div>
      <AnimatePresence mode="wait" initial={false}>
        {stage === "done" ? (
          <motion.div
            key="done"
            className="essai-done"
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: 8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ type: "spring", stiffness: 380, damping: 30 }}
          >
            <div className="essai-done-title">Bravo, vous maîtrisez tout le parcours</div>
            <p className="essai-text">Envoi, signature, acompte : c&apos;est exactement ce que vivront vos locataires. Vous pouvez supprimer cet essai pour libérer les dates de votre planning.</p>
          </motion.div>
        ) : (
          <motion.ol key="steps" className="essai-steps" initial={false} exit={{ opacity: 0 }}>
            {steps.map((s, i) => {
              const state = i < at ? "done" : i === at ? "current" : "todo";
              return (
                <li key={s.key} className={`essai-step ${state}`} aria-current={state === "current" ? "step" : undefined}>
                  <span className="essai-node" aria-hidden>
                    {state === "done" ? <Check size={12} strokeWidth={3} /> : i + 1}
                  </span>
                  <div>
                    <div className="essai-step-title">{s.title}</div>
                    <AnimatePresence initial={false}>
                      {state === "current" && (
                        <motion.p
                          className="essai-text"
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 380, damping: 36 }}
                        >
                          {s.text}
                        </motion.p>
                      )}
                    </AnimatePresence>
                  </div>
                </li>
              );
            })}
          </motion.ol>
        )}
      </AnimatePresence>
      {footer && <div className="essai-foot">{footer}</div>}
    </section>
  );
}
