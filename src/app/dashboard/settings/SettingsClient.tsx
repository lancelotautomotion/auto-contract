"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { useClerk } from "@clerk/nextjs";
import {
  Bell, Check, ChevronRight, CreditCard, Loader2, LogOut, Mail, Megaphone,
  Moon, PenLine, Sparkles, Trash2, AlertTriangle,
} from "lucide-react";
import { useTheme } from "@/providers/ThemeProvider";
import { notify, useIsMobile } from "@/app/dashboard/_ui/Dialog";
import { jakarta } from "@/lib/fonts";

export interface PlanInfo {
  name: string;
  price: string;
  status: "TRIAL" | "ACTIVE" | "EXPIRED";
  daysLeft: number | null;
  trialEndsAt: string | null;
  hasStripeCustomer: boolean;
}

interface Notifications {
  giteId: string;
  email: string;
  newReservation: boolean;
  contractSigned: boolean;
  news: boolean;
}

interface Props {
  fullName: string;
  email: string;
  initials: string;
  plan: PlanInfo;
  notifications: Notifications | null;
  kind: "gite" | "guesthouse";
}

const noopSubscribe = () => () => {};

const fmtDate = (iso: string | null) =>
  iso ? new Date(iso).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" }) : "";

function Switch({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      className={`st-switch${checked ? " on" : ""}`}
      onClick={() => onChange(!checked)}
    >
      <motion.span className="st-switch-knob" layout transition={{ type: "spring", stiffness: 600, damping: 34 }} />
    </button>
  );
}

function Row({ icon, tone = "violet", title, sub, right, onClick, href, danger }: {
  icon: React.ReactNode; tone?: "violet" | "green" | "amber" | "red" | "grey"; title: React.ReactNode; sub?: React.ReactNode;
  right?: React.ReactNode; onClick?: () => void; href?: string; danger?: boolean;
}) {
  const inner = (
    <>
      <span className={`st-ico t-${tone}`} aria-hidden="true">{icon}</span>
      <span className="st-row-main">
        <span className={`st-row-title${danger ? " is-danger" : ""}`}>{title}</span>
        {sub && <span className="st-row-sub">{sub}</span>}
      </span>
      {right}
    </>
  );
  if (href) return <Link href={href} className="st-row is-action">{inner}</Link>;
  if (onClick) return <button type="button" className="st-row is-action" onClick={onClick}>{inner}</button>;
  return <div className="st-row">{inner}</div>;
}

const Chevron = () => <ChevronRight size={17} strokeWidth={2} className="st-chev" aria-hidden="true" />;

export default function SettingsClient({ fullName, email, initials, plan, notifications, kind }: Props) {
  const { signOut } = useClerk();
  const { dark, mode, setMode } = useTheme();
  const [portalLoading, setPortalLoading] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  const openPortal = async () => {
    if (portalLoading) return;
    setPortalLoading(true);
    try {
      const res = await fetch("/api/stripe/portal", { method: "POST" });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.url) {
        notify(data.error ?? "Impossible d’ouvrir l’espace de facturation.", "error");
        setPortalLoading(false);
        return;
      }
      window.location.href = data.url;
    } catch {
      notify("Impossible de contacter le serveur.", "error");
      setPortalLoading(false);
    }
  };

  const status = plan.status;
  const trialDays = Math.max(0, plan.daysLeft ?? 0);
  const trialPct = Math.min(100, Math.max(4, (trialDays / 30) * 100));
  const pill = status === "ACTIVE"
    ? { label: "Actif", cls: "is-active" }
    : status === "EXPIRED"
      ? { label: "Essai terminé", cls: "is-expired" }
      : { label: "Essai gratuit", cls: "is-trial" };

  return (
    <div className="st">
      {/* Profil */}
      <section className="st-hero" aria-label="Profil">
        <div className="st-avatar" aria-hidden="true">{initials}</div>
        <div className="st-hero-main">
          <div className="st-hero-name">{fullName || email}</div>
          {fullName && <div className="st-hero-mail">{email}</div>}
        </div>
        <span className={`st-pill ${pill.cls}`}>{pill.label}</span>
      </section>

      {/* Abonnement */}
      <section className="st-group" aria-labelledby="st-sub">
        <h2 className="st-label" id="st-sub">Abonnement</h2>
        <div className="st-card">
          <div className="st-plan">
            {status === "ACTIVE" && (
              <>
                <div className="st-plan-name">Plan {plan.name}</div>
                <div className="st-plan-sub">{plan.price} · renouvellement automatique</div>
              </>
            )}
            {status === "TRIAL" && (
              <>
                <div className="st-plan-name">
                  {trialDays > 0 ? <>{trialDays} jour{trialDays > 1 ? "s" : ""} d’essai restant{trialDays > 1 ? "s" : ""}</> : "Dernier jour d’essai"}
                </div>
                <div className="st-plan-sub">
                  {plan.trialEndsAt ? <>Toutes les fonctionnalités jusqu’au {fmtDate(plan.trialEndsAt)}, sans engagement.</> : "Toutes les fonctionnalités, sans engagement."}
                </div>
                <div className="st-bar" aria-hidden="true"><motion.span initial={{ width: 0 }} animate={{ width: `${trialPct}%` }} transition={{ type: "spring", stiffness: 120, damping: 22 }} /></div>
              </>
            )}
            {status === "EXPIRED" && (
              <>
                <div className="st-plan-name">Votre essai est terminé</div>
                <div className="st-plan-sub">Vos données sont conservées. Choisissez une offre pour retrouver l’accès complet.</div>
              </>
            )}
          </div>

          {status !== "ACTIVE" && (
            <Row
              href="/upgrade"
              icon={<Sparkles size={16} strokeWidth={2} />}
              title={status === "EXPIRED" ? "Choisir une offre" : "Passer à l’abonnement"}
              sub={kind === "guesthouse" ? "Maison d’hôtes · 20 € HT / mois" : "À partir de 10 € HT / mois"}
              right={<Chevron />}
            />
          )}
          {plan.hasStripeCustomer && (
            <Row
              onClick={openPortal}
              icon={<CreditCard size={16} strokeWidth={2} />}
              tone="green"
              title="Factures et moyen de paiement"
              sub="Télécharger les factures, changer de carte, résilier"
              right={portalLoading ? <Loader2 size={17} className="st-spin" aria-label="Ouverture" /> : <Chevron />}
            />
          )}
        </div>
        <p className="st-foot">Paiement sécurisé par Stripe. Sans engagement, résiliable à tout moment.</p>
      </section>

      {notifications && <NotificationsGroup n={notifications} accountEmail={email} />}

      {/* Apparence */}
      <section className="st-group" aria-labelledby="st-look">
        <h2 className="st-label" id="st-look">Apparence</h2>
        <div className="st-card">
          <div className="st-row st-row-wrap">
            <span className="st-ico t-grey" aria-hidden="true"><Moon size={16} strokeWidth={2} /></span>
            <span className="st-row-main">
              <span className="st-row-title">Thème</span>
              <span className="st-row-sub">{mode === "system" ? `Suit votre appareil (${dark ? "sombre" : "clair"} en ce moment)` : mode === "dark" ? "Sombre" : "Clair"}</span>
            </span>
            <div className="segmented st-seg" role="radiogroup" aria-label="Thème de l'interface">
              {([["system", "Auto"], ["light", "Clair"], ["dark", "Sombre"]] as const).map(([value, label]) => (
                <button key={value} type="button" role="radio" aria-checked={mode === value}
                  className={`segmented-item${mode === value ? " active" : ""}`} onClick={() => setMode(value)}>
                  {label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Compte */}
      <section className="st-group" aria-labelledby="st-account">
        <h2 className="st-label" id="st-account">Compte</h2>
        <div className="st-card">
          <Row onClick={() => signOut({ redirectUrl: "/" })} icon={<LogOut size={16} strokeWidth={2} />} tone="grey" title="Se déconnecter" right={<Chevron />} />
          <Row onClick={() => setDeleteOpen(true)} icon={<Trash2 size={16} strokeWidth={2} />} tone="red" title="Supprimer mon compte" danger right={<Chevron />} />
        </div>
      </section>

      <DeleteAccountSheet open={deleteOpen} onClose={() => setDeleteOpen(false)} kind={kind} />
    </div>
  );
}

function NotificationsGroup({ n, accountEmail }: { n: Notifications; accountEmail: string }) {
  const [state, setState] = useState({ email: n.email, newReservation: n.newReservation, contractSigned: n.contractSigned, news: n.news });
  const saved = useRef(state);
  const [status, setStatus] = useState<"idle" | "saving" | "saved">("idle");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);

  const save = async (next: typeof state) => {
    setStatus("saving");
    try {
      const res = await fetch("/api/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          giteId: n.giteId,
          notificationEmail: next.email.trim() || null,
          notifNewReservation: next.newReservation,
          notifContractSigned: next.contractSigned,
          notifPrysmNews: next.news,
        }),
      });
      if (!res.ok) throw new Error();
      saved.current = next;
      setStatus("saved");
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => setStatus("idle"), 2200);
    } catch {
      setState(saved.current);
      setStatus("idle");
      notify("Vos préférences n’ont pas pu être enregistrées.", "error");
    }
  };

  const toggle = (k: "newReservation" | "contractSigned" | "news") => (v: boolean) => {
    const next = { ...state, [k]: v };
    setState(next);
    save(next);
  };

  const commitEmail = () => {
    const v = state.email.trim();
    if (v === saved.current.email.trim()) return;
    if (v && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) {
      notify("Cette adresse email ne semble pas valide.", "error");
      setState(s => ({ ...s, email: saved.current.email }));
      return;
    }
    save({ ...state, email: v });
  };

  return (
    <section className="st-group" aria-labelledby="st-notif">
      <h2 className="st-label" id="st-notif">
        Notifications
        <AnimatePresence>
          {status !== "idle" && (
            <motion.span className="st-saved" initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
              {status === "saving" ? <Loader2 size={12} className="st-spin" /> : <Check size={12} strokeWidth={3} />}
              {status === "saving" ? "Enregistrement" : "Enregistré"}
            </motion.span>
          )}
        </AnimatePresence>
      </h2>
      <div className="st-card">
        <label className="st-row st-row-wrap st-email">
          <span className="st-ico" aria-hidden="true"><Mail size={16} strokeWidth={2} /></span>
          <span className="st-row-main">
            <span className="st-row-title">Recevoir les alertes sur</span>
          </span>
          <input
            type="email"
            inputMode="email"
            autoComplete="email"
            className="st-input"
            value={state.email}
            placeholder={accountEmail}
            onChange={e => setState(s => ({ ...s, email: e.target.value }))}
            onBlur={commitEmail}
            onKeyDown={e => { if (e.key === "Enter") (e.target as HTMLInputElement).blur(); }}
          />
        </label>
        <div className="st-row">
          <span className="st-ico t-green" aria-hidden="true"><Bell size={16} strokeWidth={2} /></span>
          <span className="st-row-main">
            <span className="st-row-title">Nouvelle demande de réservation</span>
            <span className="st-row-sub">Quand un client remplit votre formulaire</span>
          </span>
          <Switch checked={state.newReservation} onChange={toggle("newReservation")} label="Nouvelle demande de réservation" />
        </div>
        <div className="st-row">
          <span className="st-ico t-violet" aria-hidden="true"><PenLine size={16} strokeWidth={2} /></span>
          <span className="st-row-main">
            <span className="st-row-title">Contrat signé</span>
            <span className="st-row-sub">Dès que le locataire a signé</span>
          </span>
          <Switch checked={state.contractSigned} onChange={toggle("contractSigned")} label="Contrat signé" />
        </div>
        <div className="st-row">
          <span className="st-ico t-amber" aria-hidden="true"><Megaphone size={16} strokeWidth={2} /></span>
          <span className="st-row-main">
            <span className="st-row-title">Nouveautés Kordia</span>
            <span className="st-row-sub">Nouvelles fonctionnalités et conseils, rarement</span>
          </span>
          <Switch checked={state.news} onChange={toggle("news")} label="Nouveautés Kordia" />
        </div>
      </div>
      <p className="st-foot">
        {state.email.trim() ? null : <>Sans adresse précisée, les alertes partent sur {accountEmail}. </>}
        Les changements sont enregistrés automatiquement.
      </p>
    </section>
  );
}

function DeleteAccountSheet({ open, onClose, kind }: { open: boolean; onClose: () => void; kind: "gite" | "guesthouse" }) {
  const [value, setValue] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const mobile = useIsMobile();
  const mounted = useSyncExternalStore(noopSubscribe, () => true, () => false);
  const inputRef = useRef<HTMLInputElement>(null);
  const ok = value.trim().toUpperCase() === "SUPPRIMER";

  useEffect(() => {
    if (!open) return;
    const t = setTimeout(() => inputRef.current?.focus(), 120);
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape" && !busy) close(); };
    document.addEventListener("keydown", onKey);
    return () => { clearTimeout(t); document.removeEventListener("keydown", onKey); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, busy]);

  const close = () => { setValue(""); setError(null); onClose(); };

  const confirm = async () => {
    if (!ok || busy) return;
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/account/delete", { method: "DELETE" });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.error ?? "La suppression n’a pas abouti. Réessayez ou écrivez-nous.");
        setBusy(false);
        return;
      }
      window.location.href = "/";
    } catch {
      setError("Impossible de contacter le serveur.");
      setBusy(false);
    }
  };

  if (!mounted) return null;
  return createPortal(
    <div className={jakarta.className}>
    <AnimatePresence>
      {open && (
        <motion.div
          className={`kd-backdrop st-delete${mobile ? " is-sheet" : ""}`}
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}
          onMouseDown={e => { if (e.target === e.currentTarget && !busy) close(); }}
        >
          <motion.div
            className="kd-card tone-danger"
            role="alertdialog" aria-modal="true" aria-labelledby="st-del-t"
            initial={mobile ? { y: "100%" } : { opacity: 0, scale: 0.92, y: 8 }}
            animate={mobile ? { y: 0 } : { opacity: 1, scale: 1, y: 0 }}
            exit={mobile ? { y: "100%" } : { opacity: 0, scale: 0.96 }}
            transition={{ type: "spring", stiffness: 420, damping: 34 }}
          >
            {mobile && <div className="kd-grabber" aria-hidden="true" />}
            <div className="kd-icon" aria-hidden="true"><AlertTriangle size={20} strokeWidth={1.8} /></div>
            <h2 className="kd-title" id="st-del-t">Supprimer votre compte ?</h2>
            <p className="kd-msg">
              {kind === "guesthouse" ? "Votre maison d’hôtes" : "Vos gîtes"}, réservations, contrats et documents seront effacés définitivement, et votre abonnement résilié.
            </p>
            <label className="st-del-label" htmlFor="st-del-input">Tapez <strong>SUPPRIMER</strong> pour confirmer</label>
            <input
              id="st-del-input"
              ref={inputRef}
              className={`st-input st-del-input${ok ? " is-ok" : ""}`}
              value={value}
              autoComplete="off"
              autoCapitalize="characters"
              onChange={e => { setValue(e.target.value); setError(null); }}
              onKeyDown={e => { if (e.key === "Enter") confirm(); }}
              placeholder="SUPPRIMER"
            />
            {error && <p className="kd-error" role="alert">{error}</p>}
            <div className="kd-actions">
              <button type="button" className="kd-btn kd-cancel" onClick={close} disabled={busy}>Annuler</button>
              <button type="button" className="kd-btn kd-confirm tone-danger" onClick={confirm} disabled={!ok || busy}>
                {busy && <Loader2 size={16} className="kd-spin" />}
                Supprimer définitivement
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
    </div>,
    document.body,
  );
}
