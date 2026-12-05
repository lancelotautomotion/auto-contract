"use client";

import { useState, useTransition } from "react";
import { Trash2, AlertTriangle, Search } from "lucide-react";

export interface AdminUser {
  id: string;
  name: string | null;
  email: string;
  planStatus: string;
  createdAt: string;
  gitesCount: number;
  hasStripe: boolean;
  offerType: string;
  reservations: number;
  lastActivity: string | null;
  trialEndsAt: string | null;
  mrr: number;
}

export default function AdminUsersManager({ initialUsers, now }: { initialUsers: AdminUser[]; now: string }) {
  const nowMs = new Date(now).getTime();
  const [users, setUsers] = useState(initialUsers);
  const [search, setSearch] = useState("");
  const [planFilter, setPlanFilter] = useState<string>("ALL");
  const [toDelete, setToDelete] = useState<AdminUser | null>(null);
  const [confirmEmail, setConfirmEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const filtered = users.filter(u => {
    const matchPlan = planFilter === "ALL" || u.planStatus === planFilter;
    const q = search.toLowerCase();
    const matchSearch = !q || u.email.toLowerCase().includes(q) || (u.name ?? "").toLowerCase().includes(q);
    return matchPlan && matchSearch;
  });

  const openModal = (u: AdminUser) => {
    setToDelete(u);
    setConfirmEmail("");
    setError(null);
  };

  const closeModal = () => {
    if (isPending) return;
    setToDelete(null);
    setConfirmEmail("");
    setError(null);
  };

  const handleDelete = () => {
    if (!toDelete) return;
    if (confirmEmail.trim().toLowerCase() !== toDelete.email.toLowerCase()) {
      setError("L'adresse email ne correspond pas.");
      return;
    }
    startTransition(async () => {
      const res = await fetch(`/api/admin/delete-user?userId=${toDelete.id}`, { method: "DELETE" });
      if (!res.ok) {
        const data = await res.json();
        setError(data.error ?? "Erreur lors de la suppression.");
        return;
      }
      setUsers(prev => prev.filter(u => u.id !== toDelete.id));
      setToDelete(null);
    });
  };

  const planLabel = (s: string) => s === "TRIAL" ? "Essai" : s === "ACTIVE" ? "Actif" : "Expiré";
  const planClass = (s: string) => `at-badge at-badge-${s.toLowerCase()}`;
  const fmtDate = (d: string) => new Date(d).toLocaleDateString("fr-FR", { day: "2-digit", month: "short", year: "numeric", timeZone: "Europe/Paris" });
  const ago = (d: string | null) => {
    if (!d) return "Jamais";
    const days = Math.floor((nowMs - new Date(d).getTime()) / 86_400_000);
    return days <= 0 ? "Aujourd'hui" : days === 1 ? "Hier" : `Il y a ${days} j`;
  };
  const trialLeft = (d: string | null) => {
    if (!d) return null;
    const days = Math.ceil((new Date(d).getTime() - nowMs) / 86_400_000);
    return days < 0 ? "échu" : `J-${days}`;
  };

  return (
    <>
      <div className="mgmt-filters">
        <label className="mgmt-search">
          <Search size={16} strokeWidth={1.8} aria-hidden="true" />
          <input
            type="search"
            placeholder="Rechercher par nom ou email"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </label>
        <div className="mgmt-plan-tabs" role="tablist">
          {["ALL", "TRIAL", "ACTIVE", "EXPIRED"].map(p => (
            <button
              key={p}
              role="tab"
              aria-selected={planFilter === p}
              className={`mgmt-tab ${planFilter === p ? "active" : ""}`}
              onClick={() => setPlanFilter(p)}
            >
              {p === "ALL" ? "Tous" : planLabel(p)}
              <span>{p === "ALL" ? users.length : users.filter(u => u.planStatus === p).length}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="ad-card ad-table-card">
        <table className="ad-table mgmt-table">
          <thead>
            <tr>
              <th>Compte</th>
              <th>Statut</th>
              <th className="num">Héb.</th>
              <th className="num">Résas</th>
              <th>Dernière activité</th>
              <th>Inscription</th>
              <th aria-label="Actions"></th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 && (
              <tr><td colSpan={7} className="ad-td-empty">Aucun compte trouvé</td></tr>
            )}
            {filtered.map(u => (
              <tr key={u.id}>
                <td>
                  <div className="at-user">
                    <div className="at-av">{(u.name ?? u.email).slice(0, 2).toUpperCase()}</div>
                    <div className="at-user-txt">
                      <strong>{u.name ?? "—"}</strong>
                      <span>{u.email}</span>
                    </div>
                  </div>
                </td>
                <td>
                  <div className="at-status">
                    <span className={planClass(u.planStatus)}>{planLabel(u.planStatus)}</span>
                    <span className="at-status-sub">
                      {u.offerType === "guesthouse" ? "Maison d'hôtes" : "Gîte"}
                      {u.planStatus === "ACTIVE" && u.mrr ? ` · ${u.mrr} €/mois` : ""}
                      {u.planStatus === "TRIAL" && trialLeft(u.trialEndsAt) ? ` · ${trialLeft(u.trialEndsAt)}` : ""}
                    </span>
                  </div>
                </td>
                <td className="num" data-label="Héb.">{u.gitesCount}</td>
                <td className="num" data-label="Résas">{u.reservations}</td>
                <td className="muted" data-label="Activité">{ago(u.lastActivity)}</td>
                <td className="muted" data-label="Inscription">{fmtDate(u.createdAt)}</td>
                <td className="at-actions">
                  <button className="mgmt-delete-btn" onClick={() => openModal(u)} aria-label={`Supprimer ${u.email}`}>
                    <Trash2 size={15} strokeWidth={1.6} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Modal confirmation */}
      {toDelete && (
        <div className="mgmt-overlay" onClick={closeModal}>
          <div className="mgmt-modal" onClick={e => e.stopPropagation()}>
            <div className="mgmt-modal-icon">
              <AlertTriangle size={24} strokeWidth={2} color="#DC2626" />
            </div>
            <h2 className="mgmt-modal-title">Supprimer ce compte</h2>
            <p className="mgmt-modal-desc">
              Cette action est <strong>irréversible</strong>. Elle supprimera définitivement le compte de{" "}
              <strong>{toDelete.name ?? toDelete.email}</strong>, tous ses gîtes, réservations, contrats
              {toDelete.hasStripe ? ", son abonnement Stripe" : ""} et ses fichiers.
            </p>
            <div className="mgmt-modal-user-card">
              <div className="mgmt-modal-av">{(toDelete.name ?? toDelete.email).slice(0, 2).toUpperCase()}</div>
              <div>
                <div style={{ fontWeight: 700, fontSize: 14 }}>{toDelete.name ?? "—"}</div>
                <div className="mgmt-modal-email">{toDelete.email}</div>
              </div>
              <span className={`at-badge at-badge-${toDelete.planStatus.toLowerCase()}`} style={{ marginLeft: "auto" }}>
                {planLabel(toDelete.planStatus)}
              </span>
            </div>
            <label className="mgmt-confirm-label">
              Tapez l&apos;adresse email pour confirmer
            </label>
            <input
              type="email"
              className="mgmt-confirm-input"
              placeholder={toDelete.email}
              value={confirmEmail}
              onChange={e => { setConfirmEmail(e.target.value); setError(null); }}
              disabled={isPending}
            />
            {error && <p className="mgmt-error">{error}</p>}
            <div className="mgmt-modal-actions">
              <button className="mgmt-cancel-btn" onClick={closeModal} disabled={isPending}>
                Annuler
              </button>
              <button
                className="mgmt-confirm-btn"
                onClick={handleDelete}
                disabled={isPending || confirmEmail.trim().toLowerCase() !== toDelete.email.toLowerCase()}
              >
                {isPending ? "Suppression…" : "Supprimer définitivement"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
