"use client";

import { useState, useRef, useEffect } from "react";
import { FileText, Paperclip, Plus, Trash2, Upload, Image as ImageIcon } from "lucide-react";

interface GiteDoc {
  id: string;
  label: string;
  fileName: string;
  mimeType: string;
  createdAt: string;
}

export default function DocumentsTab({ giteId, guesthouseId, initialDocs }: { giteId?: string; guesthouseId?: string; initialDocs: GiteDoc[] }) {
  const mode = guesthouseId ? "guesthouse" : "gite";
  const listEndpoint = mode === "guesthouse" ? `/api/guesthouse/${guesthouseId}/documents` : "/api/etablissement/documents";
  const delEndpointFor = (docId: string) =>
    mode === "guesthouse" ? `/api/guesthouse/${guesthouseId}/documents/${docId}` : `/api/etablissement/documents/${docId}`;
  const [docs, setDocs] = useState<GiteDoc[]>(initialDocs);
  const [label, setLabel] = useState('');
  const [pending, setPending] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const [drag, setDrag] = useState(false);
  const [justAdded, setJustAdded] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!confirmId) return;
    const t = setTimeout(() => setConfirmId(null), 3500);
    return () => clearTimeout(t);
  }, [confirmId]);

  const pickFile = (file: File) => {
    setError(null);
    const ext = (file.name.split('.').pop() ?? '').toLowerCase();
    if (!['pdf', 'png', 'jpg', 'jpeg', 'webp'].includes(ext)) { setError('Format non pris en charge : PDF, PNG, JPG ou WEBP.'); return; }
    if (file.size > 5 * 1024 * 1024) { setError('Fichier trop lourd : 5 Mo maximum.'); return; }
    setPending(file);
    if (!label.trim()) {
      const stem = file.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').trim();
      setLabel(stem.charAt(0).toUpperCase() + stem.slice(1));
    }
  };

  const handleUpload = async () => {
    const file = pending;
    if (!file) { fileInputRef.current?.click(); return; }
    if (!label.trim()) { setError('Donnez un nom au document.'); return; }
    setUploading(true); setError(null);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const uploadRes = await fetch('/api/upload', { method: 'POST', body: fd });
      if (!uploadRes.ok) { const d = await uploadRes.json().catch(() => ({})); setError(d.error ?? "L'envoi du fichier a échoué."); return; }
      const { url: fileUrl } = await uploadRes.json();
      const payload = mode === "guesthouse"
        ? { label: label.trim(), fileName: file.name, mimeType: file.type || 'application/octet-stream', fileUrl }
        : { giteId, label: label.trim(), fileName: file.name, mimeType: file.type || 'application/octet-stream', fileUrl };
      const res = await fetch(listEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!res.ok) { const data = await res.json().catch(() => ({})); setError(data.error ?? "Erreur lors de l'import"); return; }
      const doc = await res.json();
      setDocs(d => [...d, doc]);
      setJustAdded(doc.id);
      setLabel('');
      setPending(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
    } catch { setError("Erreur lors de l'import. Vérifiez votre connexion."); }
    finally { setUploading(false); }
  };

  const handleDelete = async (id: string) => {
    if (confirmId !== id) { setConfirmId(id); return; }
    setConfirmId(null);
    setDeletingId(id);
    try {
      const res = await fetch(delEndpointFor(id), { method: 'DELETE' });
      if (res.ok) setDocs(d => d.filter(doc => doc.id !== id));
      else setError("La suppression a échoué.");
    } finally { setDeletingId(null); }
  };

  const fmtSize = (n: number) => n < 1024 * 1024 ? `${Math.max(1, Math.round(n / 1024))} Ko` : `${(n / 1024 / 1024).toFixed(1).replace('.', ',')} Mo`;

  return (
    <div>
      <div className="form-card">
        <div className="form-card-title">
          <Paperclip size={14} strokeWidth={1.4} />
          Documents joints automatiquement
        </div>
        <p className="etab-desc">
          Joints à l&apos;email de signature et aux relances d&apos;acompte : RIB, règlement intérieur, livret d&apos;accueil…
        </p>

        {docs.length === 0 ? (
          <div className="doc-empty">
            <FileText size={20} strokeWidth={1.4} />
            <span>Aucun document pour l&apos;instant. Le RIB est le plus utile : vos locataires peuvent verser l&apos;acompte sans vous écrire.</span>
          </div>
        ) : (
          <ul className="k-list">
            {docs.map(doc => {
              const isPdf = /pdf/i.test(doc.mimeType) || /\.pdf$/i.test(doc.fileName);
              return (
                <li key={doc.id} className={`k-list-row${justAdded === doc.id ? ' is-new' : ''}${deletingId === doc.id ? ' is-leaving' : ''}`}>
                  <span className={`k-list-icon ${isPdf ? 'is-pdf' : 'is-img'}`}>
                    {isPdf ? <FileText size={16} strokeWidth={1.6} /> : <ImageIcon size={16} strokeWidth={1.6} />}
                  </span>
                  <span className="k-list-main">
                    <span className="k-list-title">{doc.label}</span>
                    <span className="k-list-sub">{doc.fileName}</span>
                  </span>
                  <button
                    type="button"
                    className={`k-list-del${confirmId === doc.id ? ' is-confirm' : ''}`}
                    disabled={deletingId === doc.id}
                    onClick={() => handleDelete(doc.id)}
                    aria-label={confirmId === doc.id ? `Confirmer la suppression de ${doc.label}` : `Supprimer ${doc.label}`}
                  >
                    {confirmId === doc.id ? 'Supprimer' : <Trash2 size={15} strokeWidth={1.6} />}
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      <div className="form-card">
        <div className="form-card-title">
          <Plus size={14} strokeWidth={1.4} />
          Ajouter un document
        </div>
        <div
          className={`upload-zone doc-drop${drag ? ' is-drag' : ''}${pending ? ' has-file' : ''}`}
          role="button"
          tabIndex={0}
          onClick={() => !uploading && fileInputRef.current?.click()}
          onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fileInputRef.current?.click(); } }}
          onDragOver={e => { e.preventDefault(); setDrag(true); }}
          onDragLeave={() => setDrag(false)}
          onDrop={e => { e.preventDefault(); setDrag(false); const f = e.dataTransfer.files?.[0]; if (f) pickFile(f); }}
        >
          {pending ? (
            <>
              <div className="upload-zone-icon"><FileText size={22} strokeWidth={1.5} /></div>
              <div className="upload-zone-text">{pending.name}</div>
              <div className="upload-zone-hint">{fmtSize(pending.size)} · toucher pour changer</div>
            </>
          ) : (
            <>
              <div className="upload-zone-icon"><Upload size={22} strokeWidth={1.5} /></div>
              <div className="upload-zone-text">Choisir un fichier ou le déposer ici</div>
              <div className="upload-zone-hint">PDF, PNG, JPG ou WEBP · 5 Mo max</div>
            </>
          )}
          {uploading && <span className="upload-progress" aria-hidden />}
        </div>
        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf,.png,.jpg,.jpeg,.webp"
          onChange={e => { const f = e.target.files?.[0]; if (f) pickFile(f); }}
          disabled={uploading}
          style={{ display: 'none' }}
        />
        {pending && (
          <div className="form-group" style={{ marginTop: '16px' }}>
            <label className="form-label" htmlFor="doc-label">Nom affiché au locataire <span className="req">*</span></label>
            <input
              id="doc-label"
              className="form-input"
              type="text"
              placeholder="Ex : RIB, Règlement intérieur, Livret d'accueil…"
              value={label}
              onChange={e => { setLabel(e.target.value); setError(null); }}
              onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); handleUpload(); } }}
            />
          </div>
        )}
        {error && <p className="etab-inline-err">{error}</p>}
        {pending && (
          <div className="doc-actions">
            <button type="button" className="btn btn-outline" disabled={uploading} onClick={() => { setPending(null); setLabel(''); setError(null); if (fileInputRef.current) fileInputRef.current.value = ''; }}>
              Annuler
            </button>
            <button type="button" className="btn btn-violet" disabled={uploading || !label.trim()} onClick={handleUpload}>
              {uploading ? 'Envoi…' : 'Ajouter le document'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
