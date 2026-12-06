"use client";

import { confirmDialog, notify } from "@/app/dashboard/_ui/Dialog";
import { useMemo, useState } from "react";
import { Sun, Clock, Utensils, Plus as PlusCircle, Trash2 } from "lucide-react";
import MealFormModal, { TAG_OPTIONS, type MealDraft, type MealService, type MealTag } from "./[id]/restauration/MealFormModal";

export type { MealService } from "./[id]/restauration/MealFormModal";

export interface GuesthouseMeal {
  id: string;
  name: string;
  description: string | null;
  price: number;
  service: MealService;
  tags: MealTag[];
  active: boolean;
}

// Ordre d'affichage des sections par moment de service
const SERVICE_SECTIONS: { value: MealService; label: string; icon: React.ReactNode }[] = [
  {
    value: "BREAKFAST",
    label: "Petits-déjeuners",
    icon: <Sun size={16} strokeWidth={1.7} />,
  },
  {
    value: "LUNCH",
    label: "Déjeuners",
    icon: <Clock size={16} strokeWidth={1.7} />,
  },
  {
    value: "DINNER",
    label: "Dîners / Table d'hôtes",
    icon: <Utensils size={16} strokeWidth={1.7} />,
  },
  {
    value: "OTHER",
    label: "Autres formules",
    icon: <PlusCircle size={16} strokeWidth={1.7} />,
  },
];

const TAG_MAP = Object.fromEntries(TAG_OPTIONS.map((t) => [t.value, t]));

function MealTagBadge({ tag }: { tag: MealTag }) {
  const cfg = TAG_MAP[tag];
  if (!cfg) return null;
  return (
    <span style={{
      display: "inline-flex", alignItems: "center",
      fontSize: "10.5px", fontWeight: 700,
      padding: "2px 8px", borderRadius: "20px",
      background: cfg.bg, color: cfg.color,
    }}>
      {cfg.label}
    </span>
  );
}

export default function MealsManager({
  guesthouseId,
  initialMeals,
}: {
  guesthouseId: string;
  initialMeals: GuesthouseMeal[];
}) {
  const [meals, setMeals] = useState<GuesthouseMeal[]>(initialMeals);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<GuesthouseMeal | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const grouped = useMemo(() => {
    const map = new Map<MealService, GuesthouseMeal[]>();
    for (const s of SERVICE_SECTIONS) map.set(s.value, []);
    for (const m of meals) {
      const bucket = map.get(m.service) ?? [];
      bucket.push(m);
      map.set(m.service, bucket);
    }
    return map;
  }, [meals]);

  const openNew = () => { setEditing(null); setModalOpen(true); };
  const openEdit = (m: GuesthouseMeal) => { setEditing(m); setModalOpen(true); };

  const handleSubmit = async (draft: MealDraft) => {
    setSaving(true);
    setError("");
    try {
      const payload = {
        name: draft.name.trim(),
        description: draft.description.trim() || null,
        price: draft.price,
        service: draft.service,
        tags: draft.tags,
      };
      if (draft.id) {
        const res = await fetch(`/api/guesthouse/${guesthouseId}/meals/${draft.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        const data = await res.json();
        if (!res.ok) { setError(data.error ?? "Erreur lors de la mise à jour."); return; }
        setMeals((ms) => ms.map((m) => (m.id === draft.id ? data.meal : m)));
      } else {
        const res = await fetch(`/api/guesthouse/${guesthouseId}/meals`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        const data = await res.json();
        if (!res.ok) { setError(data.error ?? "Erreur lors de la création."); return; }
        setMeals((ms) => [...ms, data.meal]);
      }
      setModalOpen(false);
    } finally {
      setSaving(false);
    }
  };

  const updateMeal = async (id: string, patch: Partial<GuesthouseMeal>) => {
    const prev = meals;
    setMeals((ms) => ms.map((m) => (m.id === id ? { ...m, ...patch } : m)));
    try {
      const res = await fetch(`/api/guesthouse/${guesthouseId}/meals/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patch),
      });
      if (!res.ok) setMeals(prev);
    } catch { setMeals(prev); }
  };

  const removeMeal = async (id: string) => {
    const name = meals.find((m) => m.id === id)?.name;
    const ok = await confirmDialog({
      title: name ? `Supprimer la formule « ${name} » ?` : "Supprimer cette formule ?",
      message: "Elle ne sera plus proposée aux clients. Les réservations déjà faites ne changent pas.",
      confirmLabel: "Supprimer",
    });
    if (!ok) return;
    const prev = meals;
    setMeals((ms) => ms.filter((m) => m.id !== id));
    try {
      const res = await fetch(`/api/guesthouse/${guesthouseId}/meals/${id}`, { method: "DELETE" });
      if (!res.ok) { setMeals(prev); notify("La formule n’a pas pu être supprimée.", "error"); }
      else notify("Formule supprimée");
    } catch { setMeals(prev); notify("Impossible de contacter le serveur.", "error"); }
  };

  const draftFromMeal = (m: GuesthouseMeal | null): MealDraft | null =>
    m ? {
      id: m.id,
      name: m.name,
      description: m.description ?? "",
      price: String(m.price),
      service: m.service,
      tags: m.tags ?? [],
    } : null;

  return (
    <div className="form-card">
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "12px", marginBottom: "8px" }}>
        <div>
          <div className="form-card-title" style={{ marginBottom: "4px" }}>
            <Utensils size={14} strokeWidth={1.7} />
            Mes formules ({meals.length})
          </div>
          <p style={{ fontSize: "13px", color: "var(--ink-lighter)", margin: 0 }}>
            Configurez vos formules. Elles seront proposées dans le formulaire de réservation et apparaîtront sur le contrat.
          </p>
        </div>
        <button type="button" className="btn btn-green" onClick={openNew}>
          <PlusCircle size={14} strokeWidth={1.6} color="#fff" />
          Nouvelle formule
        </button>
      </div>

      {meals.length === 0 ? (
        <div style={{
          marginTop: "16px", padding: "32px 16px",
          background: "var(--k-surface-2)", borderRadius: "12px",
          textAlign: "center", fontSize: "13px", color: "var(--ink-lighter)",
        }}>
          Aucune formule pour le moment. Cliquez sur <strong>Nouvelle formule</strong> pour démarrer.
        </div>
      ) : (
        <div style={{ marginTop: "16px", display: "flex", flexDirection: "column", gap: "20px" }}>
          {SERVICE_SECTIONS.map((s) => {
            const items = grouped.get(s.value) ?? [];
            if (items.length === 0) return null;
            return (
              <section key={s.value}>
                <div style={{
                  display: "flex", alignItems: "center", gap: "8px",
                  fontSize: "11px", fontWeight: 700, color: "var(--k-brand-text)",
                  textTransform: "uppercase", letterSpacing: "0.08em",
                  marginBottom: "10px",
                }}>
                  <span style={{ color: "var(--k-brand-text)" }}>{s.icon}</span>
                  {s.label} <span style={{ color: "var(--k-ink-3)", fontWeight: 600 }}>· {items.length}</span>
                </div>

                <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                  {items.map((meal) => (
                    <div
                      key={meal.id}
                      style={{
                        border: "1px solid var(--k-line-soft)",
                        borderRadius: "12px",
                        padding: "14px 16px",
                        background: meal.active ? "#FFFFFF" : "#FAF9F6",
                        display: "flex", gap: "12px",
                        alignItems: "flex-start", flexWrap: "wrap",
                      }}
                    >
                      <div style={{ flex: "1 1 240px", minWidth: 0 }}>
                        <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
                          <span style={{ fontSize: "14px", fontWeight: 700, color: "var(--ink)" }}>{meal.name}</span>
                          {(meal.tags ?? []).map((t) => <MealTagBadge key={t} tag={t} />)}
                          {!meal.active && (
                            <span style={{ fontSize: "10.5px", fontWeight: 700, color: "var(--k-ink-2)", background: "var(--k-surface-2)", padding: "2px 8px", borderRadius: "20px" }}>
                              Inactif
                            </span>
                          )}
                        </div>
                        {meal.description && (
                          <p style={{ fontSize: "12.5px", color: "var(--ink-lighter)", margin: "6px 0 0", whiteSpace: "pre-wrap" }}>
                            {meal.description}
                          </p>
                        )}
                      </div>
                      <div style={{ fontSize: "14px", fontWeight: 700, color: "var(--k-success-text)", flexShrink: 0, alignSelf: "center" }}>
                        {meal.price.toLocaleString("fr-FR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} €
                      </div>
                      <div style={{ display: "flex", gap: "6px", flexShrink: 0, alignSelf: "center" }}>
                        <button type="button" className="btn btn-outline" style={{ fontSize: "12px", padding: "6px 12px" }} onClick={() => openEdit(meal)}>
                          Modifier
                        </button>
                        <button
                          type="button"
                          className={`btn ${meal.active ? "btn-outline" : "btn-violet"}`}
                          style={{ fontSize: "12px", padding: "6px 12px" }}
                          onClick={() => updateMeal(meal.id, { active: !meal.active })}
                        >
                          {meal.active ? "Actif" : "Inactif"}
                        </button>
                        <button type="button" className="option-del" onClick={() => removeMeal(meal.id)} title="Supprimer" aria-label="Supprimer">
                          <Trash2 size={14} strokeWidth={1.4} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      )}

      {error && <p style={{ fontSize: "12px", color: "var(--k-danger-text)", marginTop: "10px" }}>{error}</p>}

      <MealFormModal
        open={modalOpen}
        initial={draftFromMeal(editing)}
        onClose={() => setModalOpen(false)}
        onSubmit={handleSubmit}
        saving={saving}
      />
    </div>
  );
}
