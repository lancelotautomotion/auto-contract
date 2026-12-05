import { Sun, Clock, Utensils, Plus, AlertTriangle } from "lucide-react";

interface MealAgg { count: number; labels: Set<string> }
interface Alert { client: string; note: string }

const SERVICE_LABEL: Record<string, string> = {
  BREAKFAST: "Petit-déj",
  LUNCH: "Déjeuner",
  DINNER: "Dîner",
  OTHER: "Autre",
};

const SERVICE_ICON: Record<string, React.ReactNode> = {
  BREAKFAST: <Sun size={16} strokeWidth={1.7} />,
  LUNCH: <Clock size={16} strokeWidth={1.7} />,
  DINNER: <Utensils size={16} strokeWidth={1.7} />,
  OTHER: <Plus size={16} strokeWidth={1.7} />,
};

// Services that count against the table capacity (i.e. "served at the table")
const CAPACITY_SERVICES = new Set(["BREAKFAST", "LUNCH", "DINNER"]);

const SERVICE_ORDER = ["BREAKFAST", "LUNCH", "DINNER", "OTHER"];

function relativeLabel(d: Date, today: Date): string | null {
  const diff = Math.round((d.getTime() - today.getTime()) / 86400000);
  if (diff === 0) return "Aujourd'hui";
  if (diff === 1) return "Demain";
  return null;
}

function MealProgressBar({ count, capacity }: { count: number; capacity: number }) {
  if (capacity <= 0) return null;
  const pct = Math.min(100, Math.round((count / capacity) * 100));
  const full = count >= capacity;
  const nearFull = pct >= 80;
  const barColor = full ? "#b91c1c" : nearFull ? "#C87D4A" : "#7F77DD";
  return (
    <div style={{ marginTop: "5px" }}>
      <div style={{ height: "3px", background: "var(--k-surface-2)", borderRadius: "10px", overflow: "hidden" }}>
        <div style={{ height: "100%", width: `${pct}%`, background: barColor, borderRadius: "10px", transition: "width .3s" }} />
      </div>
    </div>
  );
}

export interface DailyForecast {
  date: Date;
  services: Map<string, MealAgg>;
  alerts: Alert[];
}

export default function DailyForecastCard({
  day,
  today,
  tableDhotesCapacity = 0,
}: {
  day: DailyForecast;
  today: Date;
  tableDhotesCapacity?: number;
}) {
  const rel = relativeLabel(day.date, today);
  const dateFmt = day.date.toLocaleDateString("fr-FR", { weekday: "short", day: "2-digit", month: "short" });
  const services = SERVICE_ORDER.filter((s) => day.services.has(s));
  const empty = services.length === 0 && day.alerts.length === 0;
  const isToday = rel === "Aujourd'hui";
  const hasCapacity = tableDhotesCapacity > 0;

  return (
    <div
      style={{
        border: isToday ? "1.5px solid #5B52B5" : "1px solid #EFEDE8",
        borderRadius: "12px",
        background: isToday ? "#FBFAFF" : "#FFFFFF",
        padding: "14px",
        display: "flex",
        flexDirection: "column",
        gap: "10px",
        minHeight: "140px",
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: "8px" }}>
        <div>
          {rel && (
            <div style={{ fontSize: "10.5px", fontWeight: 700, color: isToday ? "#5B52B5" : "#689D71", textTransform: "uppercase", letterSpacing: "0.08em" }}>
              {rel}
            </div>
          )}
          <div style={{ fontSize: "13.5px", fontWeight: 700, color: "var(--ink)", textTransform: "capitalize" }}>
            {dateFmt}
          </div>
        </div>
      </div>

      {empty ? (
        <div style={{ fontSize: "12px", color: "var(--ink-lighter)", fontStyle: "italic", margin: "auto 0" }}>
          Aucun repas prévu.
        </div>
      ) : (
        <>
          {services.length > 0 && (
            <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
              {services.map((s) => {
                const agg = day.services.get(s)!;
                const showCapacity = hasCapacity && CAPACITY_SERVICES.has(s);
                const full = showCapacity && agg.count >= tableDhotesCapacity;
                const nearFull = showCapacity && !full && agg.count / tableDhotesCapacity >= 0.8;
                const countColor = full ? "#b91c1c" : nearFull ? "#C87D4A" : "var(--ink)";
                return (
                  <div key={s} style={{
                    display: "flex", alignItems: "flex-start", gap: "10px",
                    padding: "8px 10px", background: "var(--k-surface-2)", borderRadius: "8px",
                  }}>
                    <span style={{ color: "var(--k-brand-text)", flexShrink: 0, display: "inline-flex", marginTop: "1px" }}>{SERVICE_ICON[s]}</span>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: "11px", fontWeight: 700, color: "var(--ink-lighter)", textTransform: "uppercase", letterSpacing: "0.06em" }}>
                        {SERVICE_LABEL[s] ?? s}
                      </div>
                      {agg.labels.size > 0 && (
                        <div style={{ fontSize: "11.5px", color: "var(--ink-lighter)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                          {Array.from(agg.labels).join(" · ")}
                        </div>
                      )}
                      {showCapacity && (
                        <MealProgressBar count={agg.count} capacity={tableDhotesCapacity} />
                      )}
                    </div>
                    <div style={{ textAlign: "right", flexShrink: 0, lineHeight: 1 }}>
                      {showCapacity ? (
                        <>
                          <span style={{ fontSize: "18px", fontWeight: 700, color: countColor }}>{agg.count}</span>
                          <span style={{ fontSize: "12px", color: "var(--ink-lighter)", fontWeight: 500 }}> / {tableDhotesCapacity}</span>
                        </>
                      ) : (
                        <span style={{ fontSize: "18px", fontWeight: 700, color: "var(--ink)" }}>{agg.count}</span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {day.alerts.length > 0 && (
            <div style={{
              background: "var(--k-danger-tint)", border: "1px solid #F5B5B5",
              borderRadius: "8px", padding: "8px 10px",
              display: "flex", flexDirection: "column", gap: "6px",
            }}>
              <div style={{ display: "flex", alignItems: "center", gap: "6px", color: "var(--k-danger-text)", fontSize: "10.5px", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.08em" }}>
                <AlertTriangle size={13} strokeWidth={1.7} />
                Alertes
              </div>
              {day.alerts.map((a, i) => (
                <div key={i} style={{ fontSize: "12px", color: "#7A1F1F", lineHeight: 1.35 }}>
                  <strong style={{ color: "var(--k-danger-text)" }}>{a.client}</strong>
                  <span style={{ color: "#7A1F1F" }}> · {a.note}</span>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}

export { SERVICE_ORDER };
