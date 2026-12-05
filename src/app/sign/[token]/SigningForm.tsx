"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowRight, PenLine, X, ShieldCheck } from "lucide-react";

export default function SigningForm({ token, clientName }: { token: string; clientName: string }) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const [consent, setConsent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const inlineBtnRef = useRef<HTMLButtonElement>(null);
  const [inlineVisible, setInlineVisible] = useState(false);
  const [dragY, setDragY] = useState(0);
  const dragStart = useRef<number | null>(null);
  const doneRef = useRef<HTMLDivElement>(null);
  const [inkKey, setInkKey] = useState(0);
  const inkTimer = useRef<number | null>(null);

  const onDragStart = (e: React.TouchEvent) => { if (!loading) dragStart.current = e.touches[0].clientY; };
  const onDragMove = (e: React.TouchEvent) => {
    if (dragStart.current === null) return;
    setDragY(Math.max(0, e.touches[0].clientY - dragStart.current));
  };
  const onDragEnd = () => {
    if (dragStart.current === null) return;
    dragStart.current = null;
    if (dragY > 110) setOpen(false);
    setDragY(0);
  };
  const onNameChange = (v: string) => {
    setName(v);
    if (inkTimer.current) window.clearTimeout(inkTimer.current);
    inkTimer.current = window.setTimeout(() => setInkKey(k => k + 1), 450);
  };

  useEffect(() => {
    if (done) doneRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }, [done]);

  // Only one "Signer" button on screen: the sticky bar steps aside once the card's own button is visible.
  useEffect(() => {
    const el = inlineBtnRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(([entry]) => setInlineVisible(entry.isIntersecting), { threshold: 0.2 });
    io.observe(el);
    return () => io.disconnect();
  }, [done]);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const t = window.setTimeout(() => inputRef.current?.focus(), 320);
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape' && !loading) setOpen(false); };
    document.addEventListener('keydown', onKey);
    return () => { document.body.style.overflow = prev; window.clearTimeout(t); document.removeEventListener('keydown', onKey); };
  }, [open, loading]);

  const handleSign = async () => {
    if (!name.trim() || !consent) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/sign/${token}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: name.trim() }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) { setDone(true); setOpen(false); }
      else setError(data.error ?? 'Une erreur est survenue.');
    } catch {
      setError('Connexion impossible. Vérifiez votre réseau et réessayez.');
    } finally {
      setLoading(false);
    }
  };

  if (done) {
    return (
      <div className="sign-form-card sign-done" ref={doneRef} role="status">
        <div className="sign-success-inner">
          <div className="sign-success-icon sign-success-anim" aria-hidden="true">
            <svg viewBox="0 0 52 52" width="56" height="56">
              <circle className="ssa-ring" cx="26" cy="26" r="24" fill="none" />
              <path className="ssa-check" fill="none" d="M15 27 l7 7 l15 -16" />
            </svg>
          </div>
          <p className="sign-done-ink">{name}</p>
          <h2>Contrat signé<span className="g">.</span></h2>
          <p>
            Merci <strong>{name}</strong>. Une confirmation vous a été envoyée par email.
            Vous recevrez votre exemplaire signé dès réception de l&apos;acompte.
          </p>
        </div>
      </div>
    );
  }

  const disabled = !name.trim() || !consent || loading;

  return (
    <>
      <div className="sign-form-card">
        <div className="sign-form-inner">
          <p className="sign-form-tag">Dernière étape</p>
          <h2 className="sign-form-title">Signer le contrat<span className="v">.</span></h2>
          <p className="sign-form-desc">
            Relisez le contrat ci-dessus, puis signez en tapant votre nom. Cette signature électronique
            a la même valeur légale qu&apos;une signature manuscrite.
          </p>
          <button ref={inlineBtnRef} type="button" className="sign-btn" onClick={() => setOpen(true)}>
            <PenLine size={17} strokeWidth={1.8} />
            Signer le contrat
          </button>
        </div>
      </div>

      <div className={`sign-sticky${inlineVisible ? ' is-hidden' : ''}`} aria-hidden={open || inlineVisible}>
        <button type="button" className="sign-btn" onClick={() => setOpen(true)} tabIndex={open || inlineVisible ? -1 : 0}>
          <PenLine size={17} strokeWidth={1.8} />
          Signer le contrat
        </button>
      </div>

      {open && (
        <div className="sign-sheet-backdrop" onClick={() => !loading && setOpen(false)}>
          <div
            className={`sign-sheet${dragY ? ' is-dragging' : ''}`}
            style={dragY ? { transform: `translateY(${dragY}px)` } : undefined}
            role="dialog"
            aria-modal="true"
            aria-labelledby="sign-sheet-title"
            onClick={e => e.stopPropagation()}
          >
            <div className="sign-sheet-drag" onTouchStart={onDragStart} onTouchMove={onDragMove} onTouchEnd={onDragEnd} onTouchCancel={onDragEnd}>
            <span className="sign-sheet-grabber" aria-hidden="true" />
            <div className="sign-sheet-head">
              <h2 id="sign-sheet-title">Votre signature</h2>
              <button type="button" className="sign-sheet-close" onClick={() => setOpen(false)} aria-label="Fermer" disabled={loading}>
                <X size={16} strokeWidth={2} />
              </button>
            </div>
            </div>

            <label className="sign-field-label" htmlFor="sign-name">Tapez votre nom complet</label>
            <input
              ref={inputRef}
              id="sign-name"
              type="text"
              autoComplete="name"
              placeholder={clientName}
              value={name}
              onChange={e => onNameChange(e.target.value)}
              className="sign-input"
              onKeyDown={e => e.key === 'Enter' && !disabled && handleSign()}
            />

            <div className={`sign-preview${name.trim() ? ' filled' : ''}`} aria-hidden="true">
              <span key={inkKey} className={`sign-preview-ink${inkKey ? ' is-writing' : ''}`}>{name.trim() || clientName}</span>
              <span className="sign-preview-line" />
              <span className="sign-preview-caption">Aperçu de la signature apposée sur le contrat</span>
            </div>

            <label className="sign-consent">
              <input type="checkbox" checked={consent} onChange={e => setConsent(e.target.checked)} />
              <span className="sign-consent-text">
                J&apos;ai lu et j&apos;accepte les conditions du contrat de location. Je reconnais que cette signature
                électronique engage ma responsabilité au même titre qu&apos;une signature manuscrite.
              </span>
            </label>

            {error && (
              <div className="sign-error" role="alert">
                <p>{error}</p>
              </div>
            )}

            <button type="button" className="sign-btn" onClick={handleSign} disabled={disabled}>
              {loading ? <span className="sign-spinner" /> : (<>Confirmer la signature<ArrowRight size={16} strokeWidth={1.8} /></>)}
            </button>

            <p className="sign-btn-note">
              <ShieldCheck size={13} strokeWidth={1.6} />
              Votre adresse IP et l&apos;horodatage sont enregistrés pour garantir la validité de la signature.
            </p>
          </div>
        </div>
      )}
    </>
  );
}
