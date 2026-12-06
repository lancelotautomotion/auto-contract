"use client";

import { useState, useEffect } from "react";
import { Lock, ArrowRight } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import Sidebar from "./Sidebar";
import MobileTabBar from "./MobileTabBar";
import type { TrialInfo } from "@/lib/trial";
import { TourProvider } from "./_ui/Tour";

interface Props {
  children: React.ReactNode;
  pendingCount: number;
  trialInfo: TrialInfo | null;
  fontClass?: string;
  gites?: Array<{ id: string; name: string }>;
  activeGiteId?: string;
  isAdmin?: boolean;
  planActive?: boolean;
  guesthouseMode?: boolean;
  activeGuesthouseId?: string;
  tourAuto?: boolean;
}

function LockIcon() {
  return <Lock size={14} strokeWidth={1.4} />;
}

export default function DashboardShell({ children, pendingCount, trialInfo, fontClass, gites, activeGiteId, isAdmin, planActive, guesthouseMode, activeGuesthouseId, tourAuto = false }: Props) {
  const [open, setOpen] = useState(false);
  const [tooltip, setTooltip] = useState<{ x: number; y: number } | null>(null);
  const pathname = usePathname();
  const router = useRouter();

  // Close the "Plus" sheet on navigation (state reset during render, not in an effect).
  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) { setLastPath(pathname); setOpen(false); }

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  const base = guesthouseMode
    ? (activeGuesthouseId ? `/dashboard/maisons-hotes/${activeGuesthouseId}` : '/dashboard/maisons-hotes')
    : activeGiteId ? `/dashboard/${activeGiteId}` : '/dashboard';
  const activeName = gites?.find(g => g.id === activeGiteId)?.name;

  const isExpired = !isAdmin && (trialInfo?.isExpired ?? false);
  const isUnlockedPage = pathname.includes('/archives') || pathname.includes('/compte') || pathname.includes('/settings');

  return (
    <TourProvider auto={tourAuto} multi={(gites?.length ?? 0) > 1} guesthouse={!!guesthouseMode}>
    <div className={`${fontClass ?? ''} app`}>
      {open && (
        <div className="sb-overlay" onClick={() => setOpen(false)} aria-hidden="true"/>
      )}
      <Sidebar
        pendingCount={pendingCount}
        trialInfo={trialInfo}
        mobileOpen={open}
        onMobileClose={() => setOpen(false)}
        gites={gites ?? []}
        activeGiteId={activeGiteId ?? ''}
        isAdmin={isAdmin}
        planActive={planActive}
        guesthouseMode={guesthouseMode}
        activeGuesthouseId={activeGuesthouseId ?? ''}
      />
      <div className="main">
        <header className="mobile-header">
          <img src="/logotype_KORDIA.svg" alt="Kordia" className="mobile-header-logo k-logo-adaptive" />
          {activeName && <span className="mobile-header-gite">{activeName}</span>}
        </header>

        {isExpired ? (
          <>
            {/* Bannière d'expiration */}
            <div className="expired-banner">
              <div className="expired-banner-icon">
                <LockIcon />
              </div>
              <div className="expired-banner-text">
                <strong>{trialInfo?.isTrial ? <>Votre période d&apos;essai est terminée.</> : <>Votre abonnement est terminé.</>}</strong>
                {' '}Souscrivez pour retrouver l&apos;accès aux fonctionnalités. Vos données sont conservées 2 mois.
              </div>
              <button
                className="btn btn-violet expired-banner-cta"
                onClick={() => router.push('/upgrade')}
              >
                Voir les offres
                <ArrowRight size={14} strokeWidth={1.4} />
              </button>
            </div>

            {isUnlockedPage ? (
              /* Archives et compte accessibles même après expiration */
              children
            ) : (
              <>
                {/* Contenu grisé avec overlay interactif */}
                <div className="plan-locked-wrap">
                  <div
                    className="plan-locked-overlay"
                    onMouseMove={e => setTooltip({ x: e.clientX, y: e.clientY })}
                    onMouseLeave={() => setTooltip(null)}
                    onClick={() => router.push('/upgrade')}
                    aria-hidden="true"
                  />
                  <div className="plan-locked-content" aria-hidden="true">
                    {children}
                  </div>
                </div>

                {/* Tooltip curseur */}
                {tooltip && (
                  <div
                    className="plan-locked-tooltip"
                    style={{ left: tooltip.x + 14, top: tooltip.y + 14 }}
                    aria-hidden="true"
                  >
                    <LockIcon />
                    Fonction Premium
                  </div>
                )}
              </>
            )}
          </>
        ) : (
          children
        )}
      </div>
      <MobileTabBar
        base={base}
        guesthouseMode={!!guesthouseMode}
        pendingCount={pendingCount}
        moreOpen={open}
        onMore={() => setOpen(o => !o)}
      />
    </div>
    </TourProvider>
  );
}
