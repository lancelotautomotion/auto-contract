"use client";

import { useState, useEffect } from "react";
import { CalendarDays, Plus, RefreshCw, Trash2 } from "lucide-react";

const PLATFORMS: { value: string; label: string; hint: string }[] = [
  { value: "airbnb",          label: "Airbnb",            hint: "Calendrier → Exporter → Copier le lien iCal" },
  { value: "abritel",         label: "Abritel / VRBO",    hint: "Calendrier → Synchroniser → Exporter l'URL iCal" },
  { value: "booking",         label: "Booking.com",       hint: "Extranet → Calendrier → Exporter le calendrier" },
  { value: "gites_de_france", label: "Gîtes de France",  hint: "Espace pro → Calendrier → Exporter (iCal)" },
  { value: "autre",           label: "Autre plateforme",  hint: "Copiez l'URL .ics fournie par la plateforme" },
];

const PLATFORM_COLORS: Record<string, string> = {
  airbnb: "#FF385C", abritel: "#1B6BCD", booking: "#003580",
  gites_de_france: "#5A8A3B", autre: "#7F77DD",
};

interface Feed { id: string; platform: string; label: string; url: string; syncedAt: string | null; roomId?: string | null; }
interface RoomLite { id: string; name: string; }

function platformLabel(p: string) { return PLATFORMS.find(x => x.value === p)?.label ?? p; }
function fmtSync(iso: string | null): { label: string; status: 'ok' | 'warn' | 'never' } {
  if (!iso) return { label: "Jamais synchronisé", status: 'never' };
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  const hours = Math.floor(mins / 60);
  const days = Math.floor(hours / 24);
  let label: string;
  if (mins < 1) label = "À l'instant";
  else if (mins < 60) label = `Il y a ${mins} min`;
  else if (hours < 24) label = `Il y a ${hours}h`;
  else label = `Il y a ${days}j`;
  const status = hours < 6 ? 'ok' : hours < 48 ? 'warn' : 'never';
  return { label, status };
}

export default function IcalTab({ giteId, guesthouseId, rooms = [] }: { giteId?: string; guesthouseId?: string; rooms?: RoomLite[] }) {
  const mode = guesthouseId ? "guesthouse" : "gite";
  const listEndpoint = mode === "guesthouse" ? `/api/guesthouse/${guesthouseId}/ical` : "/api/gite/ical";
  const itemEndpointFor = (feedId: string) =>
    mode === "guesthouse" ? `/api/guesthouse/${guesthouseId}/ical/${feedId}` : `/api/gite/ical/${feedId}`;

  const [feeds, setFeeds] = useState<Feed[]>([]);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [platform, setPlatform] = useState('');
  const [customLabel, setCustomLabel] = useState('');
  const [url, setUrl] = useState('');
  const [roomId, setRoomId] = useState('');
  const [adding, setAdding] = useState(false);
  const [addError, setAddError] = useState<string | null>(null);
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const [syncError, setSyncError] = useState<string | null>(null);

  useEffect(() => {
    if (!confirmId) return;
    const t = setTimeout(() => setConfirmId(null), 3500);
    return () => clearTimeout(t);
  }, [confirmId]);

  useEffect(() => {
    const u = mode === "guesthouse" ? listEndpoint : (giteId ? `${listEndpoint}?giteId=${giteId}` : listEndpoint);
    fetch(u)
      .then(r => r.json())
      .then(d => { setFeeds(d.feeds ?? []); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  function handlePlatformChange(p: string) {
    setPlatform(p);
    if (p !== 'autre') setCustomLabel(PLATFORMS.find(x => x.value === p)?.label ?? '');
  }

  async function handleAdd() {
    if (!platform || !url) return;
    if (mode === "guesthouse" && !roomId) { setAddError("Sélectionnez une chambre."); return; }
    const label = platform === 'autre' ? customLabel || 'Autre' : (PLATFORMS.find(x => x.value === platform)?.label ?? platform);
    setAdding(true);
    setAddError(null);
    try {
      const payload = mode === "guesthouse"
        ? { platform, label, url, roomId }
        : { giteId, platform, label, url };
      const res = await fetch(listEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) { setAddError(data.error ?? "Erreur"); setAdding(false); return; }
      setFeeds(f => [...f, data.feed]);
      setPlatform(''); setCustomLabel(''); setUrl(''); setRoomId('');
      setShowForm(false);
    } catch {
      setAddError("Erreur réseau");
    } finally {
      setAdding(false);
    }
  }

  async function handleSync(feedId: string) {
    setSyncing(feedId); setSyncError(null);
    try {
      const res = await fetch(itemEndpointFor(feedId), { method: 'POST' });
      const data = await res.json().catch(() => ({}));
      if (res.ok) setFeeds(f => f.map(feed => feed.id === feedId ? { ...feed, syncedAt: data.syncedAt } : feed));
      else setSyncError(data.error ?? "La synchronisation a échoué. Vérifiez le lien du calendrier.");
    } catch { setSyncError("La synchronisation a échoué. Vérifiez votre connexion."); }
    finally { setSyncing(null); }
  }

  async function handleDelete(feedId: string) {
    if (confirmId !== feedId) { setConfirmId(feedId); return; }
    setConfirmId(null);
    setDeleting(feedId);
    try {
      const res = await fetch(itemEndpointFor(feedId), { method: 'DELETE' });
      if (res.ok) setFeeds(f => f.filter(feed => feed.id !== feedId));
    } finally { setDeleting(null); }
  }

  const roomNameFor = (id?: string | null) => rooms.find(r => r.id === id)?.name ?? "";

  const selectedPlat = PLATFORMS.find(p => p.value === platform);

  return (
    <div>
      <div className="form-card">
        <div className="form-card-title">
          <CalendarDays size={14} strokeWidth={1.4} />
          Synchronisation iCal
        </div>

        <p className="etab-desc">
          Importez les calendriers d&apos;Airbnb, Abritel ou Booking : leurs dates apparaissent sur votre planning Kordia et les conflits sont signalés automatiquement.
        </p>

        {loading ? (
          <div className="k-list"><div className="k-list-row k-skel" /></div>
        ) : feeds.length === 0 && !showForm ? (
          <div className="doc-empty">
            <CalendarDays size={20} strokeWidth={1.4} />
            <span>Aucun calendrier connecté. Ajoutez celui d&apos;Airbnb ou de Booking pour éviter les doubles réservations.</span>
          </div>
        ) : feeds.length > 0 && (
          <ul className="k-list">
            {feeds.map(feed => {
              const sync = fmtSync(feed.syncedAt);
              const isSyncing = syncing === feed.id;
              return (
                <li key={feed.id} className={`k-list-row${deleting === feed.id ? ' is-leaving' : ''}`}>
                  <span className="k-list-icon" style={{ background: PLATFORM_COLORS[feed.platform] ?? 'var(--k-brand)', color: '#fff' }}>
                    {(feed.platform === 'autre' ? feed.label : platformLabel(feed.platform)).charAt(0).toUpperCase()}
                  </span>
                  <span className="k-list-main">
                    <span className="k-list-title">
                      {feed.platform === 'autre' ? feed.label : platformLabel(feed.platform)}
                      {mode === "guesthouse" && feed.roomId && <span className="k-list-tag">{roomNameFor(feed.roomId)}</span>}
                    </span>
                    <span className={`k-list-sub ical-sync is-${isSyncing ? 'busy' : sync.status}`}>
                      <span className="ical-dot" />
                      {isSyncing ? 'Synchronisation…' : sync.status === 'never' && !feed.syncedAt ? sync.label : `Synchronisé ${sync.label.toLowerCase()}`}
                    </span>
                  </span>
                  <button type="button" className="k-list-btn" onClick={() => handleSync(feed.id)} disabled={isSyncing}
                    aria-label={`Synchroniser ${platformLabel(feed.platform)}`} title="Synchroniser maintenant">
                    <RefreshCw size={15} strokeWidth={1.6} className={isSyncing ? 'k-spin' : undefined} />
                  </button>
                  <button type="button" className={`k-list-del${confirmId === feed.id ? ' is-confirm' : ''}`} onClick={() => handleDelete(feed.id)} disabled={deleting === feed.id}
                    aria-label={confirmId === feed.id ? 'Confirmer la suppression' : `Retirer ${platformLabel(feed.platform)}`}>
                    {confirmId === feed.id ? 'Retirer' : <Trash2 size={15} strokeWidth={1.6} />}
                  </button>
                </li>
              );
            })}
          </ul>
        )}

        {syncError && <p className="etab-inline-err">{syncError}</p>}

        {!showForm && !loading && (
          <button type="button" className="add-btn" style={{ marginTop: '12px' }} onClick={() => setShowForm(true)}>
            <Plus size={12} strokeWidth={1.4} />
            Ajouter un calendrier
          </button>
        )}

        {/* Formulaire d'ajout — div, pas form (évite le form imbriqué) */}
        {showForm && (
          <div className="ical-form">
            <p style={{ fontSize: '13px', fontWeight: 700, color: 'var(--k-ink)', margin: '0 0 16px' }}>Nouveau calendrier iCal</p>

            {mode === "guesthouse" && (
              <div style={{ marginBottom: '14px' }}>
                <label className="form-label">Chambre concernée</label>
                <select className="form-select" value={roomId} onChange={e => setRoomId(e.target.value)}>
                  <option value="" disabled>Choisir une chambre…</option>
                  {rooms.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}
                </select>
              </div>
            )}

            <div style={{ marginBottom: '14px' }}>
              <label className="form-label">Plateforme</label>
              <select className="form-select" value={platform} onChange={e => handlePlatformChange(e.target.value)}>
                <option value="" disabled>Choisir une plateforme…</option>
                {PLATFORMS.map(p => <option key={p.value} value={p.value}>{p.label}</option>)}
              </select>
            </div>

            {platform === 'autre' && (
              <div style={{ marginBottom: '14px' }}>
                <label className="form-label">Nom de la plateforme</label>
                <input className="form-input" type="text" placeholder="ex : Clévacances…"
                  value={customLabel} onChange={e => setCustomLabel(e.target.value)} />
              </div>
            )}

            <div style={{ marginBottom: '6px' }}>
              <label className="form-label">URL du calendrier iCal (.ics)</label>
              <input className="form-input" type="url" placeholder="https://…"
                value={url} onChange={e => setUrl(e.target.value)} />
              {selectedPlat && <p className="form-hint">Où le trouver : {selectedPlat.hint}</p>}
            </div>

            {addError && <p style={{ fontSize: '12px', color: 'var(--k-danger-text)', margin: '8px 0 0' }}>{addError}</p>}

            <div style={{ display: 'flex', gap: '8px', marginTop: '16px' }}>
              <button type="button" className="btn btn-violet"
                onClick={handleAdd} disabled={adding || !platform || !url}>
                {adding ? 'Ajout en cours…' : 'Ajouter et synchroniser'}
              </button>
              <button type="button" className="btn btn-outline"
                onClick={() => { setShowForm(false); setAddError(null); setPlatform(''); setUrl(''); }}>
                Annuler
              </button>
            </div>
          </div>
        )}
      </div>

    </div>
  );
}
