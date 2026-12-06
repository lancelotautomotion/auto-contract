import type { ReactNode } from "react";
import LegalSidebarClient from "./LegalSidebarClient";

type Accent = "violet" | "green";

export function LegalPage({
  tag,
  accent = "violet",
  title,
  highlight,
  subtitle,
  meta,
  sections,
  children,
}: {
  tag: string;
  accent?: Accent;
  title: string;
  highlight: string;
  subtitle: ReactNode;
  meta: string[];
  sections: { id: string; label: string }[];
  children: ReactNode;
}) {
  return (
    <>
      <div className="ph-wrap">
        <div className="ph-inner">
          <div className={`ph-tag ${accent}`}>{tag}</div>
          <h1 className="ph-title">
            {title} <span className={accent === "green" ? "g" : "v"}>{highlight}</span>
          </h1>
          <p className="ph-subtitle">{subtitle}</p>
          <div className="ph-meta">
            {meta.map((m) => <span key={m}>{m}</span>)}
          </div>
        </div>
      </div>

      <div className="legal-layout">
        <LegalSidebarClient
          links={sections.map((s, i) => ({ href: `#${s.id}`, label: `${i + 1}. ${s.label}` }))}
        />
        <div className="legal-content" data-accent={accent}>{children}</div>
      </div>
    </>
  );
}

export function Section({
  n,
  id,
  title,
  accent = "violet",
  children,
}: {
  n: number;
  id: string;
  title: string;
  accent?: Accent;
  children: ReactNode;
}) {
  return (
    <>
      <h2 id={id}>
        <span className={accent === "green" ? "num-g" : "num"}>{String(n).padStart(2, "0")}.</span> {title}
      </h2>
      {children}
    </>
  );
}

export function InfoTable({ rows }: { rows: [string, ReactNode][] }) {
  return (
    <table className="info-table">
      <tbody>
        {rows.map(([k, v]) => (
          <tr key={k}><td>{k}</td><td>{v}</td></tr>
        ))}
      </tbody>
    </table>
  );
}

export function DataTable({ head, rows }: { head: string[]; rows: ReactNode[][] }) {
  return (
    <div style={{ overflowX: "auto", marginBottom: "16px" }}>
      <table className="data-table">
        <thead><tr>{head.map((h) => <th key={h}>{h}</th>)}</tr></thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i}>{r.map((c, j) => <td key={j}>{c}</td>)}</tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function Callout({ green, children }: { green?: boolean; children: ReactNode }) {
  return <div className={`legal-callout${green ? " green" : ""}`}>{children}</div>;
}

export function Dashes({ items }: { items: ReactNode[] }) {
  return (
    <p>
      {items.map((it, i) => (
        <span key={i}>— {it}{i < items.length - 1 ? <br /> : null}</span>
      ))}
    </p>
  );
}
