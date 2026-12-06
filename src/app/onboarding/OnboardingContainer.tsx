"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowRight, ChevronLeft } from "lucide-react";
import type { OnboardingValues } from "./types";
import type { GiteConfig, GiteConfigErrors } from "./steps/StepConfig";
import StepWelcome from "./steps/StepWelcome";
import StepPlan from "./steps/StepPlan";
import StepGiteCount from "./steps/StepGiteCount";
import StepGiteNames from "./steps/StepGiteNames";
import StepProperty from "./steps/StepProperty";
import StepManager from "./steps/StepManager";
import StepConfig from "./steps/StepConfig";
import StepSuccess from "./steps/StepSuccess";

type Plan = "essential" | "maison";
type StepId = "welcome" | "plan" | "gite-count" | "gite-names" | "property" | "contact" | "config" | "success";

// Essentiel couvre jusqu'à 5 hébergements : 1 gîte = parcours simple, 2 à 5 = parcours multi.
const SINGLE_STEPS: StepId[] = ["welcome", "plan", "gite-count", "property", "contact", "config", "success"];
const MULTI_GITE_STEPS: StepId[] = ["welcome", "plan", "gite-count", "gite-names", "contact", "config", "success"];
// Maison d'hôtes : pas de choix de nombre de gîtes (un seul site, par chambre).
const GUESTHOUSE_STEPS: StepId[] = ["welcome", "plan", "property", "contact", "config", "success"];

const STEP_FIELDS: Partial<Record<StepId, (keyof OnboardingValues)[]>> = {
  property: ["giteName"],
  contact: ["email"],
  config: ["capacity", "cleaningFee", "touristTax", "cguAccepted"],
};

const EMPTY_CONFIG: GiteConfig = { capacity: "12", cleaningFee: "90", touristTax: "1.32" };

const variants = {
  enter: (dir: number) => ({ x: dir > 0 ? 56 : -56, opacity: 0, filter: "blur(4px)" }),
  center: { x: 0, opacity: 1, filter: "blur(0px)" },
  exit: (dir: number) => ({ x: dir > 0 ? -56 : 56, opacity: 0, filter: "blur(4px)" }),
};
const fade = { enter: { opacity: 0 }, center: { opacity: 1 }, exit: { opacity: 0 } };
const transition = { type: "spring", stiffness: 420, damping: 38, mass: 0.9 } as const;

export default function OnboardingContainer({ firstName, defaultEmail }: { firstName: string; defaultEmail: string }) {
  const router = useRouter();
  const reduceMotion = useReducedMotion();
  const [stepIndex, setStepIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const [selectedPlan, setSelectedPlan] = useState<Plan | null>(null);
  const [giteCount, setGiteCount] = useState<number | null>(null);
  const [giteNames, setGiteNames] = useState<string[]>(["", "", "", "", ""]);
  const [giteNameErrors, setGiteNameErrors] = useState<string[]>([]);
  const [giteConfigs, setGiteConfigs] = useState<GiteConfig[]>([EMPTY_CONFIG, EMPTY_CONFIG, EMPTY_CONFIG, EMPTY_CONFIG, EMPTY_CONFIG]);
  const [configErrors, setConfigErrors] = useState<GiteConfigErrors[]>([{}, {}, {}, {}, {}]);

  const { register, trigger, getValues, formState: { errors } } = useForm<OnboardingValues>({
    defaultValues: {
      giteName: "", address: "", city: "", zipCode: "",
      email: defaultEmail, phone: "",
      capacity: 12, cleaningFee: 90, touristTax: 1.32,
      cguAccepted: false,
    },
    mode: "onTouched",
  });

  const isGuesthouse = selectedPlan === "maison";
  const isMultiGite = !isGuesthouse && (giteCount ?? 1) > 1;
  const steps = isGuesthouse ? GUESTHOUSE_STEPS : isMultiGite ? MULTI_GITE_STEPS : SINGLE_STEPS;
  const currentStep = steps[stepIndex];

  const formSteps: StepId[] = steps.filter(s => s !== "welcome" && s !== "success");
  const dotIndex = formSteps.indexOf(currentStep);

  const advance = () => { setDirection(1); setStepIndex(i => i + 1); };
  const goBack = () => { setDirection(-1); setStepIndex(i => i - 1); };

  const handleGiteNameChange = (index: number, value: string) => {
    setGiteNames(prev => { const n = [...prev]; n[index] = value; return n; });
    setGiteNameErrors(prev => { const e = [...prev]; e[index] = ""; return e; });
  };

  const handleGiteConfigChange = (index: number, field: keyof GiteConfig, value: string) => {
    setGiteConfigs(prev => {
      const next = [...prev];
      next[index] = { ...next[index], [field]: value };
      return next;
    });
    setConfigErrors(prev => {
      const next = [...prev];
      next[index] = { ...next[index], [field]: undefined };
      return next;
    });
  };

  const validateGiteNames = (): boolean => {
    const count = giteCount ?? 1;
    const errs = Array.from({ length: count }, (_, i) =>
      giteNames[i]?.trim() ? "" : "Le nom est requis"
    );
    setGiteNameErrors(errs);
    return errs.every(e => !e);
  };

  const validateGiteConfigs = (): boolean => {
    const count = giteCount ?? 1;
    const errs: GiteConfigErrors[] = Array.from({ length: count }, (_, i) => {
      const c = giteConfigs[i] ?? EMPTY_CONFIG;
      return {
        capacity: !c.capacity.trim() ? "Requis" : Number(c.capacity) < 1 ? "Minimum 1" : undefined,
        cleaningFee: !c.cleaningFee.trim() ? "Requis" : Number(c.cleaningFee) < 0 ? "Invalide" : undefined,
        touristTax: !c.touristTax.trim() ? "Requis" : Number(c.touristTax) < 0 ? "Invalide" : undefined,
      };
    });
    setConfigErrors(prev => {
      const next = [...prev];
      errs.forEach((e, i) => { next[i] = e; });
      return next;
    });
    return errs.every(e => !e.capacity && !e.cleaningFee && !e.touristTax);
  };

  const goNext = async () => {
    if (currentStep === "plan") {
      if (!selectedPlan) return;
      advance();
      return;
    }

    if (currentStep === "gite-count") {
      if (!giteCount) return;
      advance();
      return;
    }

    if (currentStep === "gite-names") {
      if (!validateGiteNames()) return;
      advance();
      return;
    }

    if (currentStep === "config") {
      if (isGuesthouse) {
        const valid = await trigger(["touristTax", "cguAccepted"]);
        if (!valid) return;
      } else if (isMultiGite) {
        if (!validateGiteConfigs()) return;
        const cguValid = await trigger(["cguAccepted"]);
        if (!cguValid) return;
      } else {
        const fields = STEP_FIELDS["config"]!;
        const valid = await trigger(fields);
        if (!valid) return;
      }
      await handleSubmit();
      return;
    }

    const fields = STEP_FIELDS[currentStep];
    if (fields) {
      const valid = await trigger(fields);
      if (!valid) return;
    }

    advance();
  };

  const handleSubmit = async () => {
    const v = getValues();
    setSubmitting(true);
    setSubmitError(null);

    // ─── Parcours Maison d'hôtes ──────────────────────────────────────────
    if (isGuesthouse) {
      try {
        const res = await fetch("/api/onboarding", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            offerType: "guesthouse",
            termsAccepted: v.cguAccepted === true,
            giteName: v.giteName,
            email: v.email,
            phone: v.phone || "",
            address: v.address || "",
            city: v.city || "",
            zipCode: v.zipCode || "",
            touristTax: Number(v.touristTax),
          }),
        });
        if (res.ok) {
          advance();
        } else {
          const data = await res.json().catch(() => ({}));
          setSubmitError(data.error ?? "Une erreur est survenue. Veuillez réessayer.");
        }
      } catch {
        setSubmitError("Impossible de contacter le serveur. Vérifiez votre connexion.");
      } finally {
        setSubmitting(false);
      }
      return;
    }

    const primaryName = isMultiGite ? (giteNames[0] || v.giteName) : v.giteName;

    const slug = primaryName
      .toLowerCase()
      .normalize("NFD")
      .replace(/[̀-ͯ]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");

    const primaryConfig = isMultiGite ? giteConfigs[0] : null;

    try {
      const res = await fetch("/api/onboarding", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          termsAccepted: v.cguAccepted === true,
          giteName: primaryName,
          email: v.email,
          phone: v.phone || "",
          address: v.address || "",
          city: v.city || "",
          zipCode: v.zipCode || "",
          capacity: primaryConfig ? Number(primaryConfig.capacity) : Number(v.capacity),
          cleaningFee: primaryConfig ? Number(primaryConfig.cleaningFee) : Number(v.cleaningFee),
          touristTax: primaryConfig ? Number(primaryConfig.touristTax) : Number(v.touristTax),
          slug,
          planTier: "essential",
          extraGites: isMultiGite && giteCount
            ? giteNames.slice(1, giteCount).map((name, i) => ({
                name: name.trim(),
                capacity: Number(giteConfigs[i + 1]?.capacity || 0),
                cleaningFee: Number(giteConfigs[i + 1]?.cleaningFee || 0),
                touristTax: Number(giteConfigs[i + 1]?.touristTax || 0),
              })).filter(g => g.name)
            : [],
        }),
      });

      if (res.ok) {
        advance();
      } else {
        const data = await res.json().catch(() => ({}));
        setSubmitError(data.error ?? "Une erreur est survenue. Veuillez réessayer.");
      }
    } catch {
      setSubmitError("Impossible de contacter le serveur. Vérifiez votre connexion.");
    } finally {
      setSubmitting(false);
    }
  };

  const showNav = currentStep !== "welcome" && currentStep !== "success";
  const isSubmitStep = currentStep === "config";

  const isNextDisabled =
    submitting ||
    (currentStep === "plan" && !selectedPlan) ||
    (currentStep === "gite-count" && !giteCount);

  return (
    <div className="ob-stepped">
      <div className={`ob-progress${showNav ? " is-shown" : ""}`} aria-hidden={!showNav}>
        <div className="ob-progress-track">
          <div className="ob-progress-fill" style={{ transform: `scaleX(${formSteps.length ? (Math.max(dotIndex, 0) + 1) / formSteps.length : 0})` }} />
        </div>
        <span className="ob-progress-label">Étape {Math.max(dotIndex, 0) + 1} sur {formSteps.length}</span>
      </div>

      <div className="ob-card">
        <div className="ob-card-bar" />
        <div className="ob-slide-outer">
          <AnimatePresence mode="wait" custom={direction}>
            <motion.div
              key={currentStep}
              custom={direction}
              variants={reduceMotion ? fade : variants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={transition}
              className="ob-card-inner"
            >
              {currentStep === "welcome" && (
                <StepWelcome firstName={firstName} onStart={advance} />
              )}
              {currentStep === "plan" && (
                <StepPlan selected={selectedPlan} onSelect={(p) => {
                  setSelectedPlan(p as Plan);
                }} />
              )}
              {currentStep === "gite-count" && (
                <StepGiteCount selected={giteCount} onSelect={setGiteCount} />
              )}
              {currentStep === "gite-names" && (
                <StepGiteNames
                  count={giteCount ?? 1}
                  names={giteNames}
                  onChange={handleGiteNameChange}
                  errors={giteNameErrors}
                />
              )}
              {currentStep === "property" && (
                <StepProperty register={register} errors={errors} />
              )}
              {currentStep === "contact" && (
                <StepManager register={register} errors={errors} />
              )}
              {currentStep === "config" && (
                <StepConfig
                  register={register}
                  errors={errors}
                  isGuesthouse={isGuesthouse}
                  isMulti={isMultiGite}
                  giteNames={giteNames}
                  giteCount={giteCount ?? 1}
                  giteConfigs={giteConfigs}
                  configErrors={configErrors}
                  onConfigChange={handleGiteConfigChange}
                />
              )}
              {currentStep === "success" && (
                <StepSuccess
                  giteName={isMultiGite ? giteNames[0] : getValues("giteName")}
                  isMulti={isMultiGite}
                  isGuesthouse={isGuesthouse}
                  giteCount={giteCount ?? 1}
                  giteNames={giteNames}
                  onDashboard={() => router.push("/dashboard")}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {submitError && (
        <div className="ob-error ob-pop" role="alert">
          <p>{submitError}</p>
        </div>
      )}

      {showNav && (
        <div className="ob-nav">
          {stepIndex > 1 && (
            <button type="button" className="ob-nav-back" onClick={goBack} disabled={submitting} aria-label="Retour">
              <ChevronLeft size={20} strokeWidth={2} />
            </button>
          )}
          <button
            type="button"
            className={`ob-submit ob-nav-next${submitting ? " is-loading" : ""}`}
            onClick={goNext}
            disabled={isNextDisabled}
          >
            {isSubmitStep
              ? submitting ? <><span className="ob-spinner" /> Création de votre espace…</> : <>Commencer mon essai gratuit <ArrowRight size={17} strokeWidth={2} /></>
              : <>Continuer <ArrowRight size={17} strokeWidth={2} /></>}
          </button>
        </div>
      )}
    </div>
  );
}
