"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, X } from "lucide-react";
import { confirmDialog, notify } from "../_ui/Dialog";

type Reservation = {
  id: string;
  status: string;
  clientFirstName: string;
  clientLastName: string;
  clientEmail: string;
  checkIn: string;
  checkOut: string;
  rent: number | null;
  contractStatus: string | null;
  emailStatus: string | null;
  essai?: boolean;
};

type Props = {
  reservations: Reservation[];
  giteId?: string;
  hrefBase?: string; // overrides giteId-based URL
};

const AVATAR_COLORS = [
  { bg: 'var(--green-light)', color: 'var(--green-dark)' },
  { bg: 'var(--violet-light)', color: 'var(--violet-dark)' },
  { bg: 'var(--amber-light)', color: 'var(--amber-dark)' },
];

function getAvatarColor(name: string) {
  let hash = 0;
  for (const c of name) hash = (hash * 31 + c.charCodeAt(0)) & 0xffff;
  return AVATAR_COLORS[hash % AVATAR_COLORS.length];
}

function getPill(r: Reservation) {
  if (r.status === 'REFUSED') return { cls: 'pill-refused', label: 'Refusée' };
  if (r.status === 'PENDING_REVIEW') return { cls: 'pill-a', label: 'Nouvelle demande' };
  if (r.contractStatus === 'SIGNED') return { cls: 'pill-g', label: 'Signé' };
  if (r.contractStatus === 'GENERATED' && r.emailStatus === 'SENT') return { cls: 'pill-a', label: 'En attente' };
  if (r.contractStatus === 'GENERATED') return { cls: 'pill-v', label: 'Contrat généré' };
  return { cls: 'pill-a', label: 'Sans contrat' };
}

const PER_PAGE = 10;

export default function ReservationsTable({ reservations, giteId, hrefBase }: Props) {
  const base = hrefBase ?? (giteId ? `/dashboard/${giteId}/reservations` : '/dashboard');
  const router = useRouter();
  const [activeTab, setActiveTab] = useState('all');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const fmt = (d: string) =>
    new Date(d).toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' });

  function tabFilter(r: Reservation) {
    const ci = new Date(r.checkIn); ci.setHours(0, 0, 0, 0);
    const co = new Date(r.checkOut); co.setHours(0, 0, 0, 0);
    switch (activeTab) {
      case 'upcoming': return ci > today;
      case 'active': return ci <= today && co >= today;
      case 'past': return co < today;
      case 'pending': return r.contractStatus === 'GENERATED' && r.emailStatus === 'SENT';
      case 'requests': return r.status === 'PENDING_REVIEW';
      case 'refused': return r.status === 'REFUSED';
      default: return true;
    }
  }

  function count(tab: string) {
    return reservations.filter(r => {
      const ci = new Date(r.checkIn); ci.setHours(0, 0, 0, 0);
      const co = new Date(r.checkOut); co.setHours(0, 0, 0, 0);
      switch (tab) {
        case 'upcoming': return ci > today;
        case 'active': return ci <= today && co >= today;
        case 'past': return co < today;
        case 'pending': return r.contractStatus === 'GENERATED' && r.emailStatus === 'SENT';
        case 'requests': return r.status === 'PENDING_REVIEW';
        case 'refused': return r.status === 'REFUSED';
        default: return true;
      }
    }).length;
  }

  const filtered = reservations
    .filter(tabFilter)
    .filter(r => {
      if (!search) return true;
      const q = search.toLowerCase();
      return (
        `${r.clientFirstName} ${r.clientLastName}`.toLowerCase().includes(q) ||
        r.clientEmail.toLowerCase().includes(q)
      );
    });

  const totalPages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
  const safePage = Math.min(page, totalPages);
  const paginated = filtered.slice((safePage - 1) * PER_PAGE, safePage * PER_PAGE);

  const handleTabChange = (tab: string) => { setActiveTab(tab); setPage(1); };
  const handleSearch = (v: string) => { setSearch(v); setPage(1); };

  const handleDelete = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    await confirmDialog({
      title: 'Supprimer cette réservation ?',
      message: 'Le contrat associé sera également supprimé. Cette action est définitive.',
      confirmLabel: 'Supprimer',
      action: async () => {
        const res = await fetch(`/api/reservations/${id}`, { method: 'DELETE' });
        if (!res.ok) return 'La suppression n’a pas abouti. Réessayez dans un instant.';
        notify('Réservation supprimée');
        router.refresh();
      },
    });
  };

  const TABS = [
    { key: 'all', label: 'Toutes' },
    { key: 'upcoming', label: 'À venir' },
    { key: 'active', label: 'En cours' },
    { key: 'past', label: 'Passées' },
    { key: 'pending', label: 'En attente' },
    { key: 'requests', label: 'Nouvelles demandes' },
    { key: 'refused', label: 'Refusées' },
  ];

  const start = filtered.length === 0 ? 0 : (safePage - 1) * PER_PAGE + 1;
  const end = Math.min(safePage * PER_PAGE, filtered.length);

  return (
    <>
      <div className="view-tabs">
        {TABS.map(tab => (
          <button
            key={tab.key}
            className={`view-tab${activeTab === tab.key ? ' active' : ''}`}
            onClick={() => handleTabChange(tab.key)}
          >
            {tab.label} <span className="count">{count(tab.key)}</span>
          </button>
        ))}
      </div>

      <div className="table-card">
        <div className="toolbar">
          <input
            className="t-search"
            type="text"
            placeholder="Rechercher un client..."
            value={search}
            onChange={e => handleSearch(e.target.value)}
          />
        </div>

        <table className="r-table">
          <thead>
            <tr>
              <th>Client</th>
              <th>Arrivée</th>
              <th>Départ</th>
              <th>Montant</th>
              <th>Statut</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {paginated.length === 0 ? (
              <tr>
                <td colSpan={6} style={{ textAlign: 'center', padding: '40px 20px', color: 'var(--ink-lighter)', fontSize: '13px' }}>
                  Aucune réservation trouvée
                </td>
              </tr>
            ) : (
              paginated.map(r => {
                const initials = `${r.clientFirstName[0] ?? ''}${r.clientLastName[0] ?? ''}`.toUpperCase();
                const av = getAvatarColor(`${r.clientFirstName}${r.clientLastName}`);
                const pill = getPill(r);
                const detailHref = r.status === 'PENDING_REVIEW'
                  ? `${base}/${r.id}/complete`
                  : `${base}/${r.id}`;
                return (
                  <tr key={r.id} onClick={() => router.push(detailHref)}>
                    <td className="c-client">
                      <div className="client-cell">
                        <div className="cl-av" style={{ background: av.bg, color: av.color }}>{initials}</div>
                        <div>
                          <div className="cl-name">{r.clientFirstName} {r.clientLastName}{r.essai && <span className="essai-tag">Essai</span>}</div>
                          <div className="cl-email">{r.clientEmail}</div>
                        </div>
                      </div>
                    </td>
                    <td className="date c-in"><span className="c-lbl">Arrivée </span>{fmt(r.checkIn)}</td>
                    <td className="date c-out"><span className="c-lbl">Départ </span>{fmt(r.checkOut)}</td>
                    <td className="amount c-amount">{r.rent != null ? `${r.rent.toLocaleString('fr-FR')} €` : '—'}</td>
                    <td className="c-status"><span className={`pill ${pill.cls}`}>{pill.label}</span></td>
                    <td className="c-actions">
                      <div className="row-actions" onClick={e => e.stopPropagation()}>
                        <Link href={detailHref} className="row-btn" title="Voir">
                          <Eye size={12} strokeWidth={1.4} />
                        </Link>
                        {r.status !== 'REFUSED' && (
                          <button className="row-btn del" title="Supprimer" onClick={e => handleDelete(e, r.id)}>
                            <X size={10} strokeWidth={1.4} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>

        {filtered.length > 0 && (
          <div className="table-footer">
            <div className="tf-info">
              Affichage {start}–{end} sur {filtered.length} réservation{filtered.length > 1 ? 's' : ''}
            </div>
            <div className="tf-pages">
              {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
                <button
                  key={p}
                  className={`tf-page${p === safePage ? ' active' : ''}`}
                  onClick={() => setPage(p)}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </>
  );
}
