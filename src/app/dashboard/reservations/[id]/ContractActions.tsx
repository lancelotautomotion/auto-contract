"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { Check, FileText, Download, Mail, ChevronDown, Send, Wallet, Bell, Loader2, PartyPopper } from "lucide-react";
import EssaiGuide from "@/app/dashboard/_ui/EssaiGuide";

interface Props {
  reservationId: string;
  contractStatus: string | null;
  emailStatus: string | null;
  driveFileUrl: string | null;
  signedAt: Date | null;
  signedByName: string | null;
  depositReceived: boolean;
  createdAt: string;
  reminderCount: number;
  lastReminderAt: Date | null;
  essai?: { email: string; footer?: React.ReactNode };
}

type StepState = 'done' | 'current' | 'pending';

const fmtDateTime = (d: Date) =>
  d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' });
const fmtDay = (d: Date) => d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' });

const HOLD_MS = 900;

// Long-press confirmation for actions that email the tenant and cannot be undone.
function HoldButton({ label, busyLabel, busy, disabled, onConfirm }: {
  label: string; busyLabel: string; busy: boolean; disabled: boolean; onConfirm: () => void;
}) {
  const [holding, setHolding] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const cancel = useCallback(() => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
    setHolding(false);
  }, []);
  const start = () => {
    if (disabled || busy) return;
    setHolding(true);
    timer.current = setTimeout(() => {
      timer.current = null;
      setHolding(false);
      if (typeof navigator !== 'undefined' && 'vibrate' in navigator) navigator.vibrate?.(12);
      onConfirm();
    }, HOLD_MS);
  };
  useEffect(() => cancel, [cancel]);
  return (
    <button
      type="button"
      className={`ca-hold${holding ? ' holding' : ''}`}
      style={{ ['--hold' as string]: `${HOLD_MS}ms` }}
      disabled={disabled}
      onPointerDown={start}
      onPointerUp={cancel}
      onPointerLeave={cancel}
      onPointerCancel={cancel}
      onContextMenu={e => e.preventDefault()}
      onKeyDown={e => { if ((e.key === 'Enter' || e.key === ' ') && !busy && !disabled) { e.preventDefault(); onConfirm(); } }}
      aria-label={`${label} (maintenir appuyé, ou Entrée au clavier)`}
    >
      <span className="ca-hold-fill" aria-hidden />
      <span className="ca-hold-label">
        {busy ? <><Loader2 size={16} className="ca-spin" />{busyLabel}</> : <><Wallet size={17} strokeWidth={2} />{holding ? 'Continuez à maintenir…' : label}</>}
      </span>
    </button>
  );
}

export default function ContractActions({
  reservationId,
  contractStatus,
  emailStatus,
  signedAt,
  signedByName,
  depositReceived: initialDepositReceived,
  createdAt,
  reminderCount,
  lastReminderAt,
  essai,
}: Props) {
  const [status, setStatus] = useState(contractStatus);
  const [mailStatus, setMailStatus] = useState(emailStatus);
  const [loading, setLoading] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [signed, setSigned] = useState<{ at: Date; byName: string } | null>(
    signedAt ? { at: new Date(signedAt), byName: signedByName ?? '' } : null
  );
  const [depositReceived, setDepositReceived] = useState(initialDepositReceived);
  const [remindSent, setRemindSent] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [now] = useState(() => Date.now());
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const flash = useCallback((msg: string) => {
    setToast(msg);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 2600);
  }, []);
  useEffect(() => () => { if (toastTimer.current) clearTimeout(toastTimer.current); }, []);

  useEffect(() => {
    const poll = async () => {
      try {
        const res = await fetch(`/api/reservations/${reservationId}/contract-status`);
        if (!res.ok) return;
        const data = await res.json();
        if (data.contractStatus) setStatus(data.contractStatus);
        if (data.emailStatus) setMailStatus(data.emailStatus);
        if (data.signedAt && !signed) {
          setSigned({ at: new Date(data.signedAt), byName: data.signedByName ?? '' });
        }
        if (data.depositReceived) setDepositReceived(true);
      } catch { /* silently ignore */ }
    };

    pollRef.current = setInterval(poll, 5000);
    return () => { if (pollRef.current) clearInterval(pollRef.current); };
  }, [reservationId, signed]);

  const saveBlob = (blob: Blob, name: string) => {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = name;
    a.click();
    URL.revokeObjectURL(url);
  };

  const downloadContract = async () => {
    setLoading('generate');
    setError(null);
    try {
      const res = await fetch(`/api/reservations/${reservationId}/generate-contract`, { method: 'POST' });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.error ?? 'Erreur lors de la génération du PDF');
        return;
      }
      saveBlob(await res.blob(), `contrat-${reservationId}.pdf`);
      setStatus(s => (s === 'SIGNED' ? s : 'GENERATED'));
    } catch {
      setError('Connexion impossible. Réessayez.');
    } finally {
      setLoading(null);
    }
  };

  const downloadSignedContract = async () => {
    setLoading('signed');
    setError(null);
    try {
      const res = await fetch(`/api/reservations/${reservationId}/download-signed-contract`);
      if (!res.ok) { setError('Erreur lors du téléchargement du contrat signé'); return; }
      saveBlob(await res.blob(), `contrat-signe-${reservationId}.pdf`);
    } catch {
      setError('Connexion impossible. Réessayez.');
    } finally {
      setLoading(null);
    }
  };

  const sendEmail = async () => {
    setLoading('email');
    setError(null);
    try {
      const res = await fetch(`/api/reservations/${reservationId}/send-email`, { method: 'POST' });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        const wasSent = mailStatus === 'SENT';
        setMailStatus('SENT');
        setStatus(s => (s === 'SIGNED' ? s : 'GENERATED'));
        flash(wasSent ? 'Lien de signature renvoyé' : 'Contrat envoyé pour signature');
      } else setError(data.error ?? "Erreur lors de l'envoi");
    } catch {
      setError('Connexion impossible. Réessayez.');
    } finally {
      setLoading(null);
    }
  };

  const markDepositReceived = async () => {
    setLoading('deposit');
    setError(null);
    try {
      const res = await fetch(`/api/reservations/${reservationId}/mark-deposit`, { method: 'POST' });
      const data = await res.json().catch(() => ({}));
      if (res.ok) { setDepositReceived(true); flash('Acompte confirmé'); }
      else setError(data.error ?? "Erreur lors de la confirmation de l'acompte");
    } catch {
      setError('Connexion impossible. Réessayez.');
    } finally {
      setLoading(null);
    }
  };

  const isSigned = status === 'SIGNED' || signed !== null;
  const isSent = mailStatus === 'SENT' || isSigned;
  const threeDaysAfterSign = signed ? signed.at.getTime() + 3 * 24 * 60 * 60 * 1000 : null;
  const canRemind = isSigned && !depositReceived && threeDaysAfterSign !== null && now >= threeDaysAfterSign;

  const remindDeposit = async () => {
    setLoading('remind');
    setError(null);
    try {
      const res = await fetch(`/api/reservations/${reservationId}/remind-deposit`, { method: 'POST' });
      if (res.ok) { setRemindSent(true); flash('Rappel envoyé au locataire'); }
      else setError("Le rappel n'a pas pu être envoyé");
    } catch {
      setError('Connexion impossible. Réessayez.');
    } finally {
      setLoading(null);
    }
  };

  const steps: Array<{ key: string; label: string; state: StepState; detail: string }> = [
    { key: 'created', label: 'Créée', state: 'done', detail: fmtDateTime(new Date(createdAt)) },
    {
      key: 'sent', label: 'Envoyé', state: isSent ? 'done' : 'current',
      detail: isSent
        ? (reminderCount > 0 && !isSigned
          ? `Lien envoyé · ${reminderCount === 1 ? '1 relance automatique' : `${reminderCount} relances automatiques`}${lastReminderAt ? `, la dernière le ${fmtDay(new Date(lastReminderAt))}` : ''}`
          : 'Lien de signature envoyé par email')
        : status === 'GENERATED' ? 'PDF généré, pas encore envoyé' : 'Pas encore envoyé',
    },
    {
      key: 'signed', label: 'Signé', state: isSigned ? 'done' : isSent ? 'current' : 'pending',
      detail: isSigned && signed ? `Le ${fmtDateTime(signed.at)}${signed.byName ? ` par ${signed.byName}` : ''}` : isSent ? 'En attente du locataire' : '—',
    },
    {
      key: 'deposit', label: 'Acompte', state: depositReceived ? 'done' : isSigned ? 'current' : 'pending',
      detail: depositReceived ? 'Acompte reçu, contrat signé envoyé au locataire' : isSigned ? 'En attente du virement ou du chèque' : '—',
    },
  ];
  const doneCount = steps.filter(s => s.state === 'done').length;
  const progress = (doneCount - 1) / (steps.length - 1);

  let headline: { title: string; text: string; tone: 'brand' | 'wait' | 'success' };
  if (depositReceived) headline = { title: 'Tout est en ordre', text: 'Contrat signé et acompte reçu. Le locataire a reçu son exemplaire signé.', tone: 'success' };
  else if (isSigned) headline = { title: "Signé, en attente de l'acompte", text: "Dès que vous confirmez l'acompte, le contrat signé part automatiquement chez le locataire.", tone: 'wait' };
  else if (isSent) headline = { title: 'En attente de signature', text: 'Le locataire a reçu le lien. Vous serez notifié dès qu\'il signe.', tone: 'wait' };
  else headline = { title: 'Prêt à envoyer', text: 'Vérifiez le PDF si besoin, puis envoyez le contrat : le locataire signe en ligne en 30 secondes.', tone: 'brand' };

  const busy = loading !== null;

  return (
    <>
    {essai && (
      <EssaiGuide
        stage={depositReceived ? 'done' : isSigned ? 'deposit' : isSent ? 'sign' : 'send'}
        email={essai.email}
        footer={essai.footer}
      />
    )}
    <section className="ca" aria-label="Contrat">
      <div className="ca-head">
        <div className="ca-title"><FileText size={16} strokeWidth={1.8} />Contrat</div>
        <span className={`ca-badge ${headline.tone}`}>{doneCount}/{steps.length}</span>
      </div>

      <ol className="ca-steps" style={{ ['--p' as string]: progress }}>
        <span className="ca-track" aria-hidden><span className="ca-track-fill" /></span>
        {steps.map(s => (
          <li key={s.key} className={`ca-step ${s.state}`} aria-current={s.state === 'current' ? 'step' : undefined}>
            <span className="ca-node">{s.state === 'done' ? <Check size={14} strokeWidth={3} /> : null}</span>
            <span className="ca-step-label">{s.label}</span>
          </li>
        ))}
      </ol>

      <div className={`ca-hero ${headline.tone}`} key={headline.title}>
        {headline.tone === 'success' && <span className="ca-hero-icon"><PartyPopper size={24} strokeWidth={1.8} /></span>}
        <div>
          <div className="ca-hero-title">{headline.title}</div>
          <p className="ca-hero-text">{headline.text}</p>
        </div>
      </div>

      <div className="ca-actions">
        {!isSigned && (
          <>
            <button type="button" className="ca-btn primary" onClick={sendEmail} disabled={busy}>
              {loading === 'email' ? <Loader2 size={17} className="ca-spin" /> : isSent ? <Mail size={17} strokeWidth={2} /> : <Send size={17} strokeWidth={2} />}
              {loading === 'email' ? 'Envoi…' : isSent ? 'Renvoyer le lien de signature' : 'Envoyer pour signature'}
            </button>
            <button type="button" className="ca-btn" onClick={downloadContract} disabled={busy}>
              {loading === 'generate' ? <Loader2 size={17} className="ca-spin" /> : <Download size={17} strokeWidth={2} />}
              {loading === 'generate' ? 'Génération…' : 'Aperçu PDF'}
            </button>
          </>
        )}
        {isSigned && !depositReceived && (
          <HoldButton
            label="Maintenir : acompte reçu"
            busyLabel="Confirmation…"
            busy={loading === 'deposit'}
            disabled={busy}
            onConfirm={markDepositReceived}
          />
        )}
        {isSigned && (
          <button type="button" className={`ca-btn${depositReceived ? ' primary success' : ''}`} onClick={downloadSignedContract} disabled={busy}>
            {loading === 'signed' ? <Loader2 size={17} className="ca-spin" /> : <Download size={17} strokeWidth={2} />}
            {loading === 'signed' ? 'Téléchargement…' : 'Contrat signé (PDF)'}
          </button>
        )}
        {canRemind && (
          <button type="button" className="ca-btn ghost" onClick={remindDeposit} disabled={busy || remindSent}>
            {loading === 'remind' ? <Loader2 size={17} className="ca-spin" /> : remindSent ? <Check size={17} strokeWidth={2.4} /> : <Bell size={17} strokeWidth={2} />}
            {remindSent ? 'Rappel envoyé' : "Relancer pour l'acompte"}
          </button>
        )}
      </div>

      {isSigned && !depositReceived && (
        <p className="ca-note">Maintenez le bouton pour confirmer : le contrat signé est alors envoyé au locataire, ce qui ne peut pas être annulé.</p>
      )}

      {error && <p className="ca-error" role="alert">{error}</p>}

      <button type="button" className="ca-history-toggle" onClick={() => setShowHistory(v => !v)} aria-expanded={showHistory}>
        Historique
        <ChevronDown size={16} strokeWidth={2} className={showHistory ? 'open' : undefined} />
      </button>
      <div className={`ca-history${showHistory ? ' open' : ''}`}>
        <div className="ca-history-inner">
          {steps.map(s => (
            <div key={s.key} className={`ca-h-row ${s.state}`}>
              <span className="ca-h-dot" />
              <div>
                <div className="ca-h-label">{s.key === 'created' ? 'Réservation créée' : s.key === 'sent' ? 'Contrat envoyé' : s.key === 'signed' ? 'Signature du locataire' : 'Acompte reçu'}</div>
                <div className="ca-h-detail">{s.detail}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {toast && <div className="ca-toast" role="status"><Check size={15} strokeWidth={2.6} />{toast}</div>}
    </section>
    </>
  );
}
