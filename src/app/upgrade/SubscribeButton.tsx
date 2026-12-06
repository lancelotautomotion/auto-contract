"use client";

import { useState } from "react";

interface Props {
  disabled?: boolean;
  plan?: "essential" | "hote";
}

export default function SubscribeButton({ disabled, plan = "essential" }: Props) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [accepted, setAccepted] = useState(false);

  const accent = plan === "hote" ? "#689D71" : "#7F77DD";
  const accentLoading = plan === "hote" ? "#8FB698" : "#9A94E0";

  const handleClick = async () => {
    if (!accepted) {
      setError("Cochez la case ci-dessus pour continuer.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/stripe/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ plan, termsAccepted: true }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.url) {
        setError(data.error ?? "Impossible de démarrer le paiement.");
        setLoading(false);
        return;
      }
      window.location.href = data.url;
    } catch {
      setError("Erreur réseau. Vérifiez votre connexion.");
      setLoading(false);
    }
  };

  const label = loading
    ? "Redirection vers le paiement…"
    : "Souscrire";

  return (
    <div>
      {!disabled && (
        <label style={{ display: "flex", alignItems: "flex-start", gap: "8px", fontSize: "12px", color: "#71716E", lineHeight: 1.5, margin: "0 0 12px", textAlign: "left", cursor: "pointer" }}>
          <input
            type="checkbox"
            checked={accepted}
            onChange={(e) => { setAccepted(e.target.checked); setError(null); }}
            style={{ marginTop: "2px", accentColor: accent, flexShrink: 0 }}
          />
          <span>
            Je souscris pour les besoins de mon activité professionnelle de location et j&apos;accepte les{" "}
            <a href="/legal/cgv" target="_blank" rel="noreferrer" style={{ color: accent }}>conditions générales de vente</a>.
          </span>
        </label>
      )}
      <button
        type="button"
        disabled={disabled || loading}
        onClick={handleClick}
        style={{
          width: "100%",
          padding: "16px",
          fontSize: "15px",
          fontWeight: 700,
          backgroundColor: disabled ? "#C9D4CC" : loading ? accentLoading : accent,
          color: "#FFFFFF",
          border: "none",
          borderRadius: "11px",
          cursor: disabled || loading ? "not-allowed" : "pointer",
          transition: "background-color .15s",
        }}
      >
        {label}
      </button>
      {error && (
        <p style={{ fontSize: "12px", color: "#B23A3A", textAlign: "center", margin: "10px 0 0", lineHeight: 1.5 }}>
          {error}
        </p>
      )}
    </div>
  );
}
