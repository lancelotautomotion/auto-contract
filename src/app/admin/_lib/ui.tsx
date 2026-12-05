import type { ReactNode } from "react";

export const eur = (n: number | null | undefined) =>
  n === null || n === undefined ? "—" : new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR", maximumFractionDigits: 0 }).format(n);
export const plural = (n: number, one: string, many = `${one}s`) => `${n.toLocaleString("fr-FR")} ${n > 1 ? many : one}`;
export const num = (n: number) => n.toLocaleString("fr-FR");
export const duration = (h: number | null) => {
  if (h === null) return "—";
  if (h < 1) return `${Math.max(1, Math.round(h * 60))} min`;
  if (h < 48) return `${Math.round(h)} h`;
  return `${Math.round(h / 24)} j`;
};
const TZ = "Europe/Paris";
export const dShort = (d: Date | string) => new Date(d).toLocaleDateString("fr-FR", { day: "numeric", month: "short", timeZone: TZ });
export const dLong = (d: Date | string) => new Date(d).toLocaleDateString("fr-FR", { day: "2-digit", month: "short", year: "numeric", timeZone: TZ });

export function Delta({ value, suffix = "" }: { value: number | null; suffix?: string }) {
  if (value === null) return null;
  const cls = value > 0 ? "up" : value < 0 ? "down" : "flat";
  return <span className={`ad-delta ${cls}`}>{value > 0 ? "+" : ""}{value}%{suffix}</span>;
}

export function Kpi({ label, value, hint, delta, tone, i = 0 }: { label: string; value: ReactNode; hint?: ReactNode; delta?: number | null; tone?: "good" | "warn" | "bad"; i?: number }) {
  return (
    <div className={`ad-kpi ad-rise${tone ? ` tone-${tone}` : ""}`} style={{ "--i": i } as React.CSSProperties}>
      <div className="ad-kpi-label">{label}</div>
      <div className="ad-kpi-value">{value}{delta !== undefined && <Delta value={delta ?? null} />}</div>
      {hint && <div className="ad-kpi-hint">{hint}</div>}
    </div>
  );
}

export function Section({ title, sub, children, id }: { title: string; sub?: ReactNode; children: ReactNode; id?: string }) {
  return (
    <section className="ad-section" id={id}>
      <header className="ad-section-head">
        <h2>{title}</h2>
        {sub && <p>{sub}</p>}
      </header>
      {children}
    </section>
  );
}

export function WeekBars({ title, total, values, weeks, tone = "brand" }: { title: string; total: ReactNode; values: number[]; weeks: Date[]; tone?: "brand" | "success" }) {
  const max = Math.max(1, ...values);
  const W = 100 / values.length;
  return (
    <div className={`ad-card ad-chart tone-${tone} ad-rise`}>
      <div className="ad-chart-head">
        <span className="ad-kpi-label">{title}</span>
        <span className="ad-chart-total">{total}</span>
      </div>
      <div className="ad-bars" role="img" aria-label={`${title} : ${values.join(", ")} par semaine sur 12 semaines`}>
        {values.map((v, i) => (
          <div key={i} className={`ad-bar${i === values.length - 1 ? " is-current" : ""}`} style={{ width: `${W}%`, "--i": i } as React.CSSProperties}>
            <span className="ad-bar-val">{v > 0 ? v : ""}</span>
            <span className="ad-bar-fill" style={{ height: `${(v / max) * 100}%` }} title={`Semaine du ${dShort(weeks[i])} : ${v}`} />
          </div>
        ))}
      </div>
      <div className="ad-bars-axis">
        <span>{dShort(weeks[0])}</span>
        <span>{dShort(weeks[Math.floor(weeks.length / 2)])}</span>
        <span>Cette semaine</span>
      </div>
    </div>
  );
}

export function Empty({ children }: { children: ReactNode }) {
  return <div className="ad-empty">{children}</div>;
}
