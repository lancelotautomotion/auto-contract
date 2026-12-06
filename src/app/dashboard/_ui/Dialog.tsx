"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { AlertTriangle, Check, Loader2, RotateCcw, Trash2, X } from "lucide-react";

type Tone = "danger" | "neutral";

export interface ConfirmOptions {
  title: string;
  message?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  tone?: Tone;
  icon?: "trash" | "reset" | "alert";
  /** Runs inside the dialog with a loading state; return a string to show it as an error and keep the dialog open. */
  action?: () => Promise<void | string>;
}

interface DialogState extends ConfirmOptions {
  id: number;
  resolve: (ok: boolean) => void;
}

interface ToastState {
  id: number;
  text: string;
  tone: "success" | "error";
}

let dialog: DialogState | null = null;
let toast: ToastState | null = null;
let seq = 0;
let toastTimer: ReturnType<typeof setTimeout> | null = null;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());
const subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l); }; };

export function confirmDialog(opts: ConfirmOptions): Promise<boolean> {
  return new Promise((resolve) => {
    dialog?.resolve(false);
    dialog = { ...opts, id: ++seq, resolve };
    emit();
  });
}

export function notify(text: string, tone: ToastState["tone"] = "success") {
  toast = { id: ++seq, text, tone };
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { toast = null; emit(); }, 3200);
  emit();
}

function closeDialog(ok: boolean) {
  if (!dialog) return;
  const { resolve } = dialog;
  dialog = null;
  emit();
  resolve(ok);
}

const noopSubscribe = () => () => {};

const spring = { type: "spring", stiffness: 420, damping: 34 } as const;

export function useIsMobile() {
  return useSyncExternalStore(
    (cb) => { const m = window.matchMedia("(max-width: 640px)"); m.addEventListener("change", cb); return () => m.removeEventListener("change", cb); },
    () => window.matchMedia("(max-width: 640px)").matches,
    () => false,
  );
}

function ConfirmCard({ d, mobile }: { d: DialogState; mobile: boolean }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const cancelRef = useRef<HTMLButtonElement>(null);
  const confirmRef = useRef<HTMLButtonElement>(null);
  const tone = d.tone ?? "danger";

  const run = async () => {
    if (busy) return;
    if (!d.action) { closeDialog(true); return; }
    setBusy(true);
    setError(null);
    try {
      const res = await d.action();
      if (typeof res === "string") { setError(res); setBusy(false); return; }
      closeDialog(true);
    } catch {
      setError("Impossible de contacter le serveur. Réessayez dans un instant.");
      setBusy(false);
    }
  };

  useEffect(() => {
    (tone === "danger" ? cancelRef : confirmRef).current?.focus();
  }, [tone]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !busy) { e.preventDefault(); closeDialog(false); }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [busy]);

  const Icon = d.icon === "reset" ? RotateCcw : d.icon === "alert" ? AlertTriangle : Trash2;

  return (
    <motion.div
      className={`kd-card tone-${tone}`}
      role="alertdialog"
      aria-modal="true"
      aria-labelledby={`kd-t-${d.id}`}
      aria-describedby={d.message ? `kd-m-${d.id}` : undefined}
      initial={mobile ? { y: "100%" } : { opacity: 0, scale: 0.92, y: 8 }}
      animate={mobile ? { y: 0 } : { opacity: 1, scale: 1, y: 0 }}
      exit={mobile ? { y: "100%" } : { opacity: 0, scale: 0.96, y: 4 }}
      transition={spring}
      drag={mobile && !busy ? "y" : false}
      dragConstraints={{ top: 0, bottom: 0 }}
      dragElastic={{ top: 0, bottom: 0.6 }}
      onDragEnd={(_, info) => { if (info.offset.y > 90 || info.velocity.y > 500) closeDialog(false); }}
    >
      {mobile && <div className="kd-grabber" aria-hidden="true" />}
      <div className="kd-icon" aria-hidden="true"><Icon size={20} strokeWidth={1.8} /></div>
      <h2 className="kd-title" id={`kd-t-${d.id}`}>{d.title}</h2>
      {d.message && <p className="kd-msg" id={`kd-m-${d.id}`}>{d.message}</p>}
      <AnimatePresence initial={false}>
        {error && (
          <motion.p className="kd-error" role="alert" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }}>
            {error}
          </motion.p>
        )}
      </AnimatePresence>
      <div className="kd-actions">
        <button ref={cancelRef} type="button" className="kd-btn kd-cancel" onClick={() => closeDialog(false)} disabled={busy}>
          {d.cancelLabel ?? "Annuler"}
        </button>
        <button ref={confirmRef} type="button" className={`kd-btn kd-confirm tone-${tone}`} onClick={run} disabled={busy}>
          {busy && <Loader2 size={16} strokeWidth={2} className="kd-spin" />}
          {d.confirmLabel ?? "Confirmer"}
        </button>
      </div>
    </motion.div>
  );
}

export default function DialogHost({ className = "" }: { className?: string }) {
  const snap = useSyncExternalStore(subscribe, () => dialog, () => null);
  const t = useSyncExternalStore(subscribe, () => toast, () => null);
  const mobile = useIsMobile();
  const mounted = useSyncExternalStore(noopSubscribe, () => true, () => false);

  useEffect(() => {
    if (!snap || !mobile) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = prev; };
  }, [snap, mobile]);

  if (!mounted) return null;

  return createPortal(
    <div className={`kd-root ${className}`}>
      <AnimatePresence>
        {snap && (
          <motion.div
            key={snap.id}
            className={`kd-backdrop${mobile ? " is-sheet" : ""}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onMouseDown={(e) => { if (e.target === e.currentTarget) closeDialog(false); }}
          >
            <ConfirmCard d={snap} mobile={mobile} />
          </motion.div>
        )}
      </AnimatePresence>
      <AnimatePresence>
        {t && (
          <motion.div
            key={t.id}
            className={`kd-toast tone-${t.tone}`}
            role={t.tone === "error" ? "alert" : "status"}
            initial={{ opacity: 0, y: -14, scaleX: 0.6, scaleY: 0.5 }}
            animate={{ opacity: 1, y: 0, scaleX: 1, scaleY: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.85 }}
            transition={spring}
          >
            {t.tone === "error" ? <X size={15} strokeWidth={2.6} /> : <Check size={15} strokeWidth={2.6} />}
            <span>{t.text}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>,
    document.body,
  );
}
