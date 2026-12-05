"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, CalendarDays, Euro, FileText, ArrowRight } from "lucide-react";

interface Props {
  id: string;
  giteId: string;
  defaultCheckIn: string;
  defaultCheckOut: string;
  defaultCleaningFee: string;
  defaultTouristTax: string;
}

export default function CompleteReservationForm({ id, giteId, defaultCheckIn, defaultCheckOut, defaultCleaningFee, defaultTouristTax }: Props) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState({
    checkIn: defaultCheckIn,
    checkOut: defaultCheckOut,
    rent: '',
    deposit: '',
    cleaningFee: defaultCleaningFee,
    touristTax: defaultTouristTax,
    notes: '',
  });

  const set = (k: string, v: string) => setForm(f => ({ ...f, [k]: v }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true); setError(null);
    try {
      const res = await fetch(`/api/reservations/${id}/complete`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      if (res.ok) { router.push(`/dashboard/${giteId}/reservations/${id}`); router.refresh(); return; }
      const d = await res.json().catch(() => ({}));
      setError(d.error ?? "La validation a échoué. Vérifiez les champs et réessayez.");
    } catch {
      setError('Connexion perdue. Vos informations sont toujours là, réessayez.');
    } finally {
      setLoading(false);
    }
  };

  const loyer = parseFloat(form.rent) || 0;
  const acompte = parseFloat(form.deposit) || 0;
  const nights = form.checkIn && form.checkOut ? Math.round((Date.parse(form.checkOut) - Date.parse(form.checkIn)) / 86400000) : 0;
  const suggested = Math.round(loyer * 0.3 * 100) / 100;

  return (
    <div className="validate-card">
      <div className="vc-header">
        <div className="vc-title">
          <Check size={14} strokeWidth={1.4} />
          Compléter et valider la réservation
        </div>
      </div>
      <div className="vc-body">
        <form onSubmit={handleSubmit}>

          {/* Dates */}
          <div className="req-fs-label">
            <CalendarDays size={12} strokeWidth={1.4} />
            Confirmer les dates
          </div>
          <div className="form-row" style={{ marginBottom: '0' }}>
            <div className="form-group">
              <label className="form-label">Arrivée <span className="req">*</span></label>
              <input className="form-date" type="date" required value={form.checkIn} onChange={e => set('checkIn', e.target.value)}/>
            </div>
            <div className="form-group">
              <label className="form-label">Départ <span className="req">*</span></label>
              <input className="form-date" type="date" required min={form.checkIn || undefined} value={form.checkOut} onChange={e => set('checkOut', e.target.value)}/>
            </div>
          </div>
          {nights > 0 && <div className="stay-nights">{nights} nuit{nights > 1 ? 's' : ''}</div>}
          {form.checkIn && form.checkOut && nights <= 0 && <div className="stay-nights is-err">La date de départ doit être après l&apos;arrivée.</div>}

          {/* Tarifs */}
          <div className="req-fs-divider"/>
          <div className="req-fs-label">
            <Euro size={12} strokeWidth={1.4} />
            Tarifs
          </div>
          <div className="form-row" style={{ marginBottom: '14px' }}>
            <div className="form-group">
              <label className="form-label">Loyer (€) <span className="req">*</span></label>
              <input className="form-input" type="number" step="0.01" placeholder="ex: 1200" required value={form.rent} onChange={e => set('rent', e.target.value)}/>
            </div>
            <div className="form-group">
              <label className="form-label">Acompte (€) <span className="req">*</span></label>
              <input className="form-input" type="number" step="0.01" placeholder="ex: 400" required value={form.deposit} onChange={e => set('deposit', e.target.value)}/>
              {loyer > 0 && suggested !== acompte && (
                <button type="button" className="deposit-chip" onClick={() => set('deposit', String(suggested))}>
                  30 % du loyer : {suggested.toLocaleString('fr-FR')}&nbsp;€
                </button>
              )}
            </div>
          </div>
          <div className="form-row" style={{ marginBottom: '0' }}>
            <div className="form-group">
              <label className="form-label">Frais de ménage (€)</label>
              <input className="form-input" type="number" step="0.01" value={form.cleaningFee} onChange={e => set('cleaningFee', e.target.value)}/>
            </div>
            <div className="form-group">
              <label className="form-label">Taxe de séjour (€/nuit/pers.)</label>
              <input className="form-input" type="number" step="0.01" value={form.touristTax} onChange={e => set('touristTax', e.target.value)}/>
            </div>
          </div>

          {/* Notes */}
          <div className="req-fs-divider"/>
          <div className="req-fs-label">
            <FileText size={12} strokeWidth={1.4} />
            Notes internes
          </div>
          <textarea
            className="form-textarea"
            placeholder="Informations complémentaires..."
            value={form.notes}
            onChange={e => set('notes', e.target.value)}
          />

          {/* Actions */}
          {error && <p className="etab-inline-err" role="alert">{error}</p>}
          <div className="req-actions-bar">
            <button type="submit" className="btn btn-green btn-lg form-submit-main" disabled={loading || (!!form.checkIn && !!form.checkOut && nights <= 0)}>
              {loading ? 'Validation...' : 'Valider la réservation'}
              {!loading && (
                <ArrowRight size={14} strokeWidth={1.4} />
              )}
            </button>
            <button
              type="button"
              className="btn btn-later btn-lg"
              onClick={() => router.push(`/dashboard/${giteId}/reservations`)}
            >
              Plus tard
            </button>
          </div>

        </form>
      </div>
    </div>
  );
}
