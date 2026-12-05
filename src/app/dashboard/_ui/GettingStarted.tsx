"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  Check, ChevronDown, X, ImagePlus, FileText, Send, CalendarSync, Sparkles,
  ArrowRight, Loader2, PartyPopper, Smartphone, Plus, BedDouble,
} from "lucide-react";
import { ESSAI_NOTE, GS_COOKIE_HIDE, GS_COOKIE_SEEN, GS_COOKIE_SKIP_ICAL, GS_COOKIE_SKIP_LOGO } from "@/lib/essai";

type StepKey = "space" | "rooms" | "logo" | "contract" | "send" | "ical";

export interface GettingStartedProps {
  kind: "gite" | "guesthouse";
  mode: "progress" | "celebrate";
  links: { etab: string; newResa: string; resaBase: string };
  done: { rooms?: boolean; logo: boolean; contract: boolean; send: boolean; ical: boolean };
  skipIcal: boolean;
  skipLogo: boolean;
  essaiId: string | null;
  // Corps envoyé à POST /api/reservations, sans les dates ni les notes ; null tant qu'un essai est impossible.
  essaiPayload: Record<string, unknown> | null;
  email: string;
}

const YEAR = 60 * 60 * 24 * 365;
function setCookie(name: string, value: string | null) {
  document.cookie = value === null
    ? `${name}=; path=/; max-age=0; samesite=lax`
    : `${name}=${value}; path=/; max-age=${YEAR}; samesite=lax`;
}

function isoDay(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

const spring = { type: "spring" as const, stiffness: 420, damping: 34 };

export default function GettingStarted(props: GettingStartedProps) {
  const { mode, done, kind } = props;
  const reduce = useReducedMotion();
  const [skipIcal, setSkipIcal] = useState(props.skipIcal);
  const [skipLogo, setSkipLogo] = useState(props.skipLogo);
  const [hidden, setHidden] = useState(false);
  const [undoing, setUndoing] = useState(false);

  useEffect(() => {
    if (mode === "progress") setCookie(GS_COOKIE_SEEN, "1");
  }, [mode]);

  useEffect(() => {
    if (!undoing) return;
    const t = setTimeout(() => setUndoing(false), 6000);
    return () => clearTimeout(t);
  }, [undoing]);

  const etab = props.links.etab;
  const steps: Array<{ key: StepKey; title: string; done: boolean; optional?: boolean; icon: React.ReactNode }> = [
    { key: "space", title: "Créer votre espace", done: true, icon: <Sparkles size={16} strokeWidth={2} /> },
    ...(kind === "guesthouse" ? [{ key: "rooms" as const, title: "Ajouter vos chambres", done: !!done.rooms, icon: <BedDouble size={16} strokeWidth={2} /> }] : []),
    { key: "logo", title: "Ajouter votre logo", done: done.logo || skipLogo, icon: <ImagePlus size={16} strokeWidth={2} /> },
    { key: "contract", title: "Relire votre modèle de contrat", done: done.contract, icon: <FileText size={16} strokeWidth={2} /> },
    { key: "send", title: "Envoyer votre premier contrat", done: done.send, icon: <Send size={16} strokeWidth={2} /> },
    { key: "ical", title: "Synchroniser Airbnb et Booking", done: done.ical || skipIcal, optional: true, icon: <CalendarSync size={16} strokeWidth={2} /> },
  ];
  const doneCount = steps.filter(s => s.done).length;
  const firstTodo = steps.find(s => !s.done)?.key ?? null;
  const [open, setOpen] = useState<StepKey | null>(firstTodo);
  const remaining = steps.length - doneCount;

  function hide() {
    setCookie(GS_COOKIE_HIDE, "1");
    setHidden(true);
    setUndoing(true);
  }
  function undoHide() {
    setCookie(GS_COOKIE_HIDE, null);
    setHidden(false);
    setUndoing(false);
  }
  function toggleSkip(key: "logo" | "ical") {
    const current = key === "logo" ? skipLogo : skipIcal;
    const next = !current;
    setCookie(key === "logo" ? GS_COOKIE_SKIP_LOGO : GS_COOKIE_SKIP_ICAL, next ? "1" : null);
    (key === "logo" ? setSkipLogo : setSkipIcal)(next);
    if (next) {
      const after = steps.find(s => !s.done && s.key !== key);
      setOpen(after?.key ?? null);
    }
  }

  const appear = reduce
    ? { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 } }
    : {
        initial: { opacity: 0, y: 12, scale: 0.98 },
        animate: { opacity: 1, y: 0, scale: 1 },
        exit: { opacity: 0, y: -8, scale: 0.97, filter: "blur(4px)" },
      };

  return (
    <>
      <AnimatePresence initial={false}>
        {!hidden && (
          <motion.section
            key="gs"
            className={`gs${mode === "celebrate" ? " gs-celebrate" : ""}`}
            aria-label="Bien démarrer avec Kordia"
            {...appear}
            transition={spring}
          >
            {mode === "celebrate" ? (
              <Celebrate onClose={hide} />
            ) : (
              <>
                <header className="gs-head">
                  <ProgressRing value={doneCount} total={steps.length} />
                  <div className="gs-head-text">
                    <h2 className="gs-title">Bien démarrer</h2>
                    <p className="gs-sub">
                      {done.send
                        ? remaining === 0 ? "Tout est prêt." : `Plus que ${remaining} étape${remaining > 1 ? "s" : ""} pour finir de tout régler.`
                        : "Quelques minutes pour envoyer votre premier contrat."}
                    </p>
                    <button type="button" className="gs-hide-text" onClick={hide}>Masquer ce guide</button>
                  </div>
                  <button type="button" className="gs-close" onClick={hide} aria-label="Masquer la carte Bien démarrer">
                    <X size={16} strokeWidth={2} />
                  </button>
                </header>

                <ol className="gs-list">
                  {steps.map((s, i) => {
                    const isOpen = open === s.key;
                    const isCurrent = s.key === firstTodo;
                    return (
                      <li key={s.key} className={`gs-step${s.done ? " done" : ""}${isCurrent ? " current" : ""}${isOpen ? " open" : ""}`}>
                        <button
                          type="button"
                          className="gs-row"
                          onClick={() => setOpen(isOpen ? null : s.key)}
                          aria-expanded={isOpen}
                          aria-controls={`gs-panel-${s.key}`}
                        >
                          <span className="gs-node" aria-hidden>
                            {s.done ? (
                              <motion.span
                                initial={reduce ? false : { scale: 0.4, opacity: 0 }}
                                animate={{ scale: 1, opacity: 1 }}
                                transition={{ ...spring, delay: reduce ? 0 : 0.08 * i }}
                                className="gs-tick"
                              >
                                <Check size={13} strokeWidth={3} />
                              </motion.span>
                            ) : (
                              <span className="gs-num">{i + 1}</span>
                            )}
                          </span>
                          <span className="gs-row-title">
                            {s.title}
                            {s.optional && <span className="gs-opt">Facultatif</span>}
                          </span>
                          {isCurrent && !isOpen && <span className="gs-next">À faire</span>}
                          <ChevronDown size={16} strokeWidth={2} className="gs-chev" aria-hidden />
                        </button>
                        <AnimatePresence initial={false}>
                          {isOpen && (
                            <motion.div
                              id={`gs-panel-${s.key}`}
                              className="gs-panel"
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: "auto", opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 380, damping: 36 }}
                            >
                              <div className="gs-panel-inner">
                                <StepBody {...props} step={s.key} stepDone={s.done} etab={etab} skipIcal={skipIcal} skipLogo={skipLogo} onToggleSkip={toggleSkip} />
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </li>
                    );
                  })}
                </ol>
              </>
            )}
          </motion.section>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {hidden && undoing && (
          <motion.div
            className="gs-undo"
            role="status"
            style={{ x: "-50%" }}
            initial={{ opacity: 0, y: 16, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.9 }}
            transition={spring}
          >
            <span>Carte masquée</span>
            <button type="button" onClick={undoHide}>Annuler</button>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

function StepBody(p: GettingStartedProps & { step: StepKey; stepDone: boolean; etab: string; skipIcal: boolean; skipLogo: boolean; onToggleSkip: (key: "logo" | "ical") => void }) {
  switch (p.step) {
    case "space":
      return <p className="gs-text">Votre compte et votre {p.kind === "guesthouse" ? "maison d'hôtes" : "hébergement"} sont créés. Vos 30 jours d&apos;essai commencent maintenant, sans carte bancaire.</p>;
    case "rooms":
      return (
        <>
          <p className="gs-text">Indiquez vos chambres, leur capacité et leur prix par nuit. Kordia s&apos;en sert pour calculer vos contrats et votre planning.</p>
          <div className="gs-actions">
            <Link href={`${p.etab}?onglet=Chambres`} className="ca-btn primary">{p.stepDone ? "Gérer mes chambres" : "Ajouter mes chambres"}<ArrowRight size={16} strokeWidth={2} /></Link>
          </div>
        </>
      );
    case "logo":
      return (
        <>
          <p className="gs-text">Il apparaît en tête de vos contrats et des emails envoyés à vos locataires. Un vrai plus pour inspirer confiance.</p>
          <div className="gs-actions">
            <Link href={`${p.etab}?onglet=Logo`} className="ca-btn primary">{p.stepDone && !p.skipLogo ? "Changer mon logo" : "Ajouter mon logo"}<ArrowRight size={16} strokeWidth={2} /></Link>
            {(!p.stepDone || p.skipLogo) && (
              <button type="button" className="ca-btn ghost" onClick={() => p.onToggleSkip("logo")}>
                {p.skipLogo ? "Annuler « Pas maintenant »" : "Pas maintenant"}
              </button>
            )}
          </div>
          {!p.skipLogo && !p.stepDone && <p className="gs-hint">Pas de logo pour l&apos;instant ? Vous pourrez l&apos;ajouter plus tard depuis Mon hébergement.</p>}
        </>
      );
    case "contract":
      return (
        <>
          <p className="gs-text">Kordia vous fournit un modèle de contrat complet. Adaptez-le à votre {p.kind === "guesthouse" ? "maison d'hôtes" : "gîte"} (horaires, animaux, règlement intérieur) puis enregistrez-le.</p>
          <div className="gs-actions">
            <Link href={`${p.etab}?onglet=Contrat`} className="ca-btn primary">{p.stepDone ? "Revoir mon modèle" : "Relire mon modèle"}<ArrowRight size={16} strokeWidth={2} /></Link>
          </div>
        </>
      );
    case "send":
      return p.stepDone ? (
        <p className="gs-text">C&apos;est fait. Vous savez désormais envoyer un contrat, le faire signer et suivre l&apos;acompte.</p>
      ) : (
        <>
          <p className="gs-text">
            Le plus simple pour comprendre : faites l&apos;essai sur vous-même. Kordia crée une réservation fictive à votre nom,
            vous envoyez le contrat sur votre propre adresse et vous le signez depuis votre téléphone, comme le fera votre locataire.
          </p>
          <div className="gs-actions">
            <TryOnMyselfButton {...p} />
            <Link href={p.links.newResa} className="ca-btn ghost"><Plus size={16} strokeWidth={2} />Créer une vraie réservation</Link>
          </div>
          <p className="gs-hint"><Smartphone size={14} strokeWidth={2} />
            {p.essaiPayload ? <>Le contrat arrivera sur {p.email || "votre adresse email"}.</> : <>Ajoutez d&apos;abord une chambre pour pouvoir faire l&apos;essai.</>}
          </p>
        </>
      );
    case "ical":
      return (
        <>
          <p className="gs-text">Vous louez aussi sur Airbnb, Booking ou Abritel ? Importez leurs calendriers : les dates déjà prises sont grisées dans votre planning, fini les doubles réservations.</p>
          <div className="gs-actions">
            <Link href={`${p.etab}?onglet=iCal`} className="ca-btn primary">Connecter un calendrier<ArrowRight size={16} strokeWidth={2} /></Link>
            {!p.stepDone || p.skipIcal ? (
              <button type="button" className="ca-btn ghost" onClick={() => p.onToggleSkip("ical")}>
                {p.skipIcal ? "Finalement, ça m'intéresse" : "Je n'en ai pas besoin"}
              </button>
            ) : null}
          </div>
        </>
      );
  }
}

function TryOnMyselfButton({ links, essaiId, essaiPayload }: GettingStartedProps) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (essaiId) {
    return (
      <Link href={`${links.resaBase}/${essaiId}`} className="ca-btn primary">
        <Send size={16} strokeWidth={2} />Reprendre mon essai
      </Link>
    );
  }

  async function start() {
    setBusy(true);
    setError(null);
    const checkIn = new Date();
    checkIn.setDate(checkIn.getDate() + 21);
    const checkOut = new Date(checkIn);
    checkOut.setDate(checkOut.getDate() + 3);
    try {
      const res = await fetch("/api/reservations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...essaiPayload, checkIn: isoDay(checkIn), checkOut: isoDay(checkOut), notes: ESSAI_NOTE }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || "Impossible de créer l'essai.");
      }
      const reservation = await res.json();
      router.push(`${links.resaBase}/${reservation.id}`);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Impossible de créer l'essai.");
      setBusy(false);
    }
  }

  return (
    <>
      <button type="button" className="ca-btn primary" onClick={start} disabled={busy || !essaiPayload}>
        {busy ? <Loader2 size={16} className="ca-spin" /> : <Send size={16} strokeWidth={2} />}
        {busy ? "Préparation de l'essai…" : "Essayer sur moi-même"}
      </button>
      {error && <p className="gs-error" role="alert">{error}</p>}
    </>
  );
}

function ProgressRing({ value, total }: { value: number; total: number }) {
  const r = 22;
  const c = 2 * Math.PI * r;
  return (
    <div className="gs-ring" role="img" aria-label={`${value} étapes sur ${total} terminées`}>
      <svg width="56" height="56" viewBox="0 0 56 56" aria-hidden>
        <circle cx="28" cy="28" r={r} className="gs-ring-bg" />
        <motion.circle
          cx="28" cy="28" r={r}
          className="gs-ring-fg"
          strokeDasharray={c}
          initial={{ strokeDashoffset: c }}
          animate={{ strokeDashoffset: c * (1 - value / total) }}
          transition={{ type: "spring", stiffness: 60, damping: 16, delay: 0.15 }}
        />
      </svg>
      <span className="gs-ring-num">{value}<small>/{total}</small></span>
    </div>
  );
}

function Celebrate({ onClose }: { onClose: () => void }) {
  return (
    <div className="gs-done">
      <motion.span
        className="gs-done-icon"
        initial={{ scale: 0.3, rotate: -20, opacity: 0 }}
        animate={{ scale: 1, rotate: 0, opacity: 1 }}
        transition={{ type: "spring", stiffness: 300, damping: 14, delay: 0.1 }}
      >
        <PartyPopper size={22} strokeWidth={2} />
      </motion.span>
      <div className="gs-head-text">
        <h2 className="gs-title">Bravo, tout est prêt</h2>
        <p className="gs-sub">Votre espace est configuré et vous avez envoyé votre premier contrat. Kordia s&apos;occupe du reste.</p>
      </div>
      <button type="button" className="ca-btn" onClick={onClose}>Fermer</button>
    </div>
  );
}
