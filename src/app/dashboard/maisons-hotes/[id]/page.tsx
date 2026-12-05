import { auth, currentUser } from "@clerk/nextjs/server";
import { cookies } from "next/headers";
import GettingStarted, { type GettingStartedProps } from "@/app/dashboard/_ui/GettingStarted";
import { ESSAI_MARKER, GS_COOKIE_HIDE, GS_COOKIE_SEEN, GS_COOKIE_SKIP_ICAL, GS_COOKIE_SKIP_LOGO } from "@/lib/essai";
import { redirect, notFound } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import TopbarSignOut from "@/app/dashboard/TopbarSignOut";
import { nightsBetween } from "@/lib/billing";
import MonthSelector from "./MonthSelector";
import { BarChart2, Euro, CreditCard, CalendarDays, Utensils, ArrowDownUp, Home } from "lucide-react";
import Tour from "@/app/dashboard/_ui/Tour";

export const dynamic = "force-dynamic";

const SERVICE_LABEL: Record<string, string> = {
  BREAKFAST: "Petit-déjeuner",
  LUNCH: "Déjeuner",
  DINNER: "Dîner / Table d'hôtes",
  OTHER: "Autre",
};

// Nuits d'une réservation tombant dans [mStart, mEnd) — borne inférieure incluse, supérieure exclue
function nightsOverlap(checkIn: Date, checkOut: Date, mStart: Date, mEnd: Date): number {
  const start = Math.max(checkIn.getTime(), mStart.getTime());
  const end   = Math.min(checkOut.getTime(), mEnd.getTime());
  if (end <= start) return 0;
  return Math.round((end - start) / 86_400_000);
}

export default async function GuesthouseDashboardPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ month?: string }>;
}) {
  const { id } = await params;
  const { month: monthParam } = await searchParams;

  const { userId } = await auth();
  if (!userId) redirect("/sign-in");

  const dbUser = await prisma.user.findUnique({ where: { clerkId: userId } });
  if (!dbUser) redirect("/onboarding");

  const guesthouse = await prisma.guesthouse.findFirst({
    where: { id, userId: dbUser.id, deletedAt: null },
    include: {
      rooms: true,
      reservations: {
        where: { status: { notIn: ["REFUSED", "CANCELLED"] } },
        include: {
          reservationRooms: { include: { room: { select: { name: true } } } },
          meals: true,
        },
        orderBy: { checkIn: "asc" },
      },
    },
  });
  if (!guesthouse) notFound();

  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  let gettingStarted: GettingStartedProps | null = null;
  try {
    const jar = await cookies();
    if (!jar.get(GS_COOKIE_HIDE)) {
      const [sentCount, icalCount, essai, clerk] = await Promise.all([
        prisma.contract.count({ where: { emailSentAt: { not: null }, reservation: { OR: [{ gite: { userId: dbUser.id } }, { guesthouse: { userId: dbUser.id } }] } } }),
        prisma.guesthouseIcalFeed.count({ where: { room: { guesthouseId: id } } }),
        prisma.reservation.findFirst({
          where: { guesthouseId: id, notes: { startsWith: ESSAI_MARKER }, OR: [{ contract: null }, { contract: { emailSentAt: null } }] },
          orderBy: { createdAt: "desc" }, select: { id: true },
        }),
        currentUser().catch(() => null),
      ]);
      const rooms = guesthouse.rooms.filter(r => r.active);
      const done = {
        rooms: rooms.length > 0,
        logo: !!guesthouse.logoUrl,
        contract: !!guesthouse.contractTemplateGeneral || sentCount > 0,
        send: sentCount > 0,
        ical: icalCount > 0,
      };
      const skipIcal = !!jar.get(GS_COOKIE_SKIP_ICAL);
      const skipLogo = !!jar.get(GS_COOKIE_SKIP_LOGO);
      const allDone = done.rooms && (done.logo || skipLogo) && done.contract && done.send && (done.ical || skipIcal);
      const eligible = (now.getTime() - dbUser.createdAt.getTime()) / 86_400_000 < 60 || !done.send;
      const mode = !allDone ? "progress" : jar.get(GS_COOKIE_SEEN) ? "celebrate" : null;
      if (eligible && mode) {
        const email = clerk?.primaryEmailAddress?.emailAddress ?? clerk?.emailAddresses?.[0]?.emailAddress ?? dbUser.email;
        const room = rooms[0];
        const rent = room ? Math.round(room.basePrice * 3) : 0;
        gettingStarted = {
          kind: "guesthouse", mode, done, skipIcal, skipLogo, essaiId: essai?.id ?? null, email,
          links: { etab: `/dashboard/maisons-hotes/${id}/hebergement`, newResa: `/dashboard/maisons-hotes/${id}/reservations/new`, resaBase: `/dashboard/maisons-hotes/${id}/reservations` },
          essaiPayload: room ? {
            guesthouseId: id, roomIds: [room.id], adultsCount: Math.min(2, Math.max(1, room.capacity)), meals: [],
            clientFirstName: clerk?.firstName || "Votre", clientLastName: clerk?.lastName || "Nom",
            clientEmail: email, clientPhone: guesthouse.phone ?? "",
            rent, deposit: Math.round(rent * (guesthouse.defaultDepositPercentage ?? 30) / 100),
          } : null,
        };
      }
    }
  } catch { /* la carte est facultative */ }

  // ── Mois sélectionné ─────────────────────────────────────────────────────
  let selYear  = now.getFullYear();
  let selMonth = now.getMonth(); // 0-indexed
  if (monthParam && /^\d{4}-\d{2}$/.test(monthParam)) {
    const [y, m] = monthParam.split("-").map(Number);
    selYear  = y;
    selMonth = m - 1;
  }
  const monthStart    = new Date(selYear, selMonth, 1);
  const monthEnd      = new Date(selYear, selMonth + 1, 1); // exclusive
  const daysInMonth   = Math.round((monthEnd.getTime() - monthStart.getTime()) / 86_400_000);

  // ── Calculs stats mensuels ────────────────────────────────────────────────
  const activeRooms        = guesthouse.rooms.filter((r) => r.active).length;
  const availableRoomNights = daysInMonth * activeRooms; // nuits-chambre disponibles

  // Réservations qui chevauchent le mois (au moins 1 nuit dans le mois)
  const relevantResas = guesthouse.reservations.filter((r) => {
    const ci = new Date(r.checkIn);
    const co = new Date(r.checkOut);
    return co > monthStart && ci < monthEnd;
  });

  // Chambre-nuits occupées : chaque réservation × nombre de chambres × nuits dans le mois
  let occupiedRoomNights = 0;
  for (const r of relevantResas) {
    const nights    = nightsOverlap(new Date(r.checkIn), new Date(r.checkOut), monthStart, monthEnd);
    const roomCount = r.reservationRooms.length > 0 ? r.reservationRooms.length : 1;
    occupiedRoomNights += nights * roomCount;
  }
  const occupancyRate = availableRoomNights > 0
    ? Math.round((occupiedRoomNights / availableRoomNights) * 100)
    : 0;

  // CA mensuel proraté : loyer × (nuits dans le mois / durée totale)
  let revenueMonth = 0;
  for (const r of relevantResas) {
    if (r.rent == null || r.rent === 0) continue;
    const totalNights = nightsBetween(r.checkIn, r.checkOut);
    if (totalNights === 0) continue;
    const nights = nightsOverlap(new Date(r.checkIn), new Date(r.checkOut), monthStart, monthEnd);
    revenueMonth += (r.rent * nights) / totalNights;
  }
  revenueMonth = Math.round(revenueMonth * 100) / 100;

  // RevPAR = CA / nuits-chambre disponibles
  const revpar = availableRoomNights > 0
    ? Math.round((revenueMonth / availableRoomNights) * 100) / 100
    : 0;

  // Réservations dont le checkIn tombe dans le mois (pour durée moy. + comptage)
  const resasCheckInMonth = relevantResas.filter((r) => {
    const ci = new Date(r.checkIn);
    return ci >= monthStart && ci < monthEnd;
  });
  const avgStay = resasCheckInMonth.length > 0
    ? Math.round(
        (resasCheckInMonth.reduce((s, r) => s + nightsBetween(r.checkIn, r.checkOut), 0) /
          resasCheckInMonth.length) * 10
      ) / 10
    : 0;

  // Repas du mois : somme des quantités pour toutes les réservations actives dans le mois
  const mealsMonth = relevantResas.reduce(
    (s, r) => s + r.meals.reduce((ms, m) => ms + m.quantity, 0),
    0
  );

  // ── Prochaines arrivées ───────────────────────────────────────────────────
  const upcoming = guesthouse.reservations
    .filter((r) => new Date(r.checkIn) >= today)
    .slice(0, 5);

  // ── Aujourd'hui en cuisine ────────────────────────────────────────────────
  const todayResas = guesthouse.reservations.filter((r) => {
    const ci = new Date(r.checkIn); ci.setHours(0, 0, 0, 0);
    const co = new Date(r.checkOut); co.setHours(0, 0, 0, 0);
    return today >= ci && today < co;
  });
  const kitchenToday = new Map<string, { service: string; count: number; labels: string[] }>();
  for (const r of todayResas) {
    for (const m of r.meals) {
      const key  = m.service;
      const prev = kitchenToday.get(key) ?? { service: key, count: 0, labels: [] };
      prev.count += m.quantity;
      if (!prev.labels.includes(m.label)) prev.labels.push(m.label);
      kitchenToday.set(key, prev);
    }
  }
  const kitchenRows = Array.from(kitchenToday.values()).sort((a, b) => {
    const order = ["BREAKFAST", "LUNCH", "DINNER", "OTHER"];
    return order.indexOf(a.service) - order.indexOf(b.service);
  });

  const fmt      = (d: Date) => new Date(d).toLocaleDateString("fr-FR", { day: "2-digit", month: "long", year: "numeric" });
  const fmtMoney = (n: number) => `${n.toLocaleString("fr-FR", { minimumFractionDigits: 0, maximumFractionDigits: 2 })} €`;

  return (
    <>
      <div className="topbar">
        <div className="topbar-left">
          <div className="topbar-breadcrumb">Kordia / <span>Tableau de bord</span></div>
        </div>
        <div className="topbar-right"><TopbarSignOut /></div>
      </div>

      <div className="content" style={{ maxWidth: "1200px", width: "100%" }}>
        <Tour id="home" />
        <div className="dash-header">
          <div>
            <div className="dash-greeting">{guesthouse.name}</div>
            <div className="dash-date">
              {guesthouse.rooms.length} chambre{guesthouse.rooms.length > 1 ? "s" : ""} · {now.toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" })}
            </div>
          </div>
        </div>

        {gettingStarted && <GettingStarted {...gettingStarted} />}

        {/* STATS MENSUELLES */}
        <div style={{ marginBottom: "20px" }}>

          {/* Sélecteur mois/année */}
          <MonthSelector selYear={selYear} selMonth={selMonth} />

          {/* Ligne 1 : 3 stats principales */}
          <div className="gh-grid gh-grid-3">

            {/* Taux d'occupation */}
            <div className={`stat-card ${occupancyRate >= 70 ? "green" : occupancyRate >= 40 ? "amber" : "ink"}`}>
              <div className="sc-top">
                <span className="sc-label">Taux d&apos;occupation</span>
                <span className={`sc-icon ${occupancyRate >= 70 ? "g" : occupancyRate >= 40 ? "a" : "i"}`}>
                  <BarChart2 size={14} strokeWidth={1.4} />
                </span>
              </div>
              <div className="sc-num" style={{ color: occupancyRate >= 70 ? "var(--green)" : occupancyRate >= 40 ? "var(--amber)" : "var(--ink)" }}>
                {occupancyRate}<span style={{ fontSize: "18px", fontWeight: 600, color: "var(--ink-soft)" }}>%</span>
              </div>
              {/* Barre de progression */}
              <div style={{ marginTop: "10px", height: "4px", background: "var(--line)", borderRadius: "4px", overflow: "hidden" }}>
                <div style={{ height: "100%", width: `${Math.min(occupancyRate, 100)}%`, background: occupancyRate >= 70 ? "var(--green)" : occupancyRate >= 40 ? "var(--amber)" : "var(--ink-soft)", borderRadius: "4px", transition: "width .4s" }} />
              </div>
              <div className="sc-change" style={{ color: "var(--ink-lighter)", fontWeight: 400 }}>
                {occupiedRoomNights} / {availableRoomNights} nuits-chambre
              </div>
            </div>

            {/* CA mensuel */}
            <div className="stat-card green">
              <div className="sc-top">
                <span className="sc-label">Chiffre d&apos;affaires</span>
                <span className="sc-icon g">
                  <Euro size={14} strokeWidth={1.4} />
                </span>
              </div>
              <div className="sc-num" style={{ color: "var(--green)", fontSize: revenueMonth >= 10000 ? "24px" : "32px" }}>{fmtMoney(revenueMonth)}</div>
              <div className="sc-change" style={{ color: "var(--ink-lighter)", fontWeight: 400 }}>loyers proratés sur le mois</div>
            </div>

            {/* RevPAR */}
            <div className="stat-card violet">
              <div className="sc-top">
                <span className="sc-label">RevPAR</span>
                <span className="sc-icon v">
                  <CreditCard size={14} strokeWidth={1.4} />
                </span>
              </div>
              <div className="sc-num" style={{ color: "var(--violet)" }}>{fmtMoney(revpar)}</div>
              <div className="sc-change" style={{ color: "var(--ink-lighter)", fontWeight: 400 }}>CA / nuit-chambre disponible</div>
            </div>
          </div>

          {/* Ligne 2 : 2 stats secondaires + les deux blocs opérationnels */}
          <div className="gh-grid gh-grid-4">

            {/* Durée moy. séjour */}
            <div className="stat-card violet">
              <div className="sc-top">
                <span className="sc-label">Durée moy.</span>
                <span className="sc-icon v">
                  <CalendarDays size={14} strokeWidth={1.4} />
                </span>
              </div>
              <div className="sc-num" style={{ color: "var(--violet)" }}>{avgStay > 0 ? avgStay : "—"}<span style={{ fontSize: "14px", fontWeight: 500, color: "var(--ink-soft)" }}>{avgStay > 0 ? " n." : ""}</span></div>
              <div className="sc-change" style={{ color: "var(--ink-lighter)", fontWeight: 400 }}>{resasCheckInMonth.length} arrivée{resasCheckInMonth.length > 1 ? "s" : ""} dans le mois</div>
            </div>

            {/* Repas servis */}
            <div className="stat-card green">
              <div className="sc-top">
                <span className="sc-label">Repas servis</span>
                <span className="sc-icon g">
                  <Utensils size={14} strokeWidth={1.4} />
                </span>
              </div>
              <div className="sc-num" style={{ color: "var(--green)" }}>{mealsMonth}</div>
              <div className="sc-change" style={{ color: "var(--ink-lighter)", fontWeight: 400 }}>toutes formules</div>
            </div>

            {/* Prochaines arrivées */}
            <div className="form-card" style={{ gridColumn: "span 2" }}>
              <div className="form-card-title">
                <ArrowDownUp size={14} strokeWidth={1.4} />
                Prochaines arrivées
              </div>
              {upcoming.length === 0 ? (
                <p style={{ fontSize: "13px", color: "var(--ink-lighter)", fontStyle: "italic" }}>Aucune arrivée prévue.</p>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                  {upcoming.slice(0, 3).map((r) => {
                    const hasMeals     = r.meals.length > 0;
                    const hasAllergies = (r.dietaryNotes ?? "").trim().length > 0;
                    return (
                      <Link
                        key={r.id}
                        href={`/dashboard/maisons-hotes/${id}/reservations/${r.id}`}
                        style={{ display: "flex", gap: "8px", padding: "8px 10px", border: "1px solid var(--k-line-soft)", borderRadius: "10px", textDecoration: "none", color: "inherit", alignItems: "center" }}
                      >
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ fontSize: "13px", fontWeight: 700, color: "var(--ink)" }}>{r.clientFirstName} {r.clientLastName}</div>
                          <div style={{ fontSize: "11px", color: "var(--ink-lighter)" }}>{fmt(r.checkIn)} → {fmt(r.checkOut)}{r.reservationRooms.length > 0 ? ` · ${r.reservationRooms.map((rr) => rr.room?.name ?? rr.roomName).join(", ")}` : ""}</div>
                        </div>
                        <div style={{ display: "flex", gap: "4px" }}>
                          {hasMeals && <span style={{ fontSize: "10px", fontWeight: 700, background: "#E6F0E8", color: "var(--k-success-text)", padding: "2px 7px", borderRadius: "20px" }}>Repas</span>}
                          {hasAllergies && <span style={{ fontSize: "10px", fontWeight: 700, background: "var(--k-danger-tint)", color: "var(--k-danger-text)", padding: "2px 7px", borderRadius: "20px" }}>Allergies</span>}
                        </div>
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>

          </div>
        </div>

        {/* AUJOURD'HUI EN CUISINE */}
        <div className="form-card">
          <div className="form-card-title">
            <Home size={14} strokeWidth={1.4} />
            Aujourd&apos;hui en cuisine
          </div>
          {kitchenRows.length === 0 ? (
            <p style={{ fontSize: "13px", color: "var(--ink-lighter)", fontStyle: "italic" }}>Aucun repas à préparer aujourd&apos;hui.</p>
          ) : (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "10px" }}>
              {kitchenRows.map((row) => (
                <div key={row.service} style={{ padding: "12px 14px", background: "var(--k-surface-2)", borderRadius: "10px" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "4px" }}>
                    <span style={{ fontSize: "11px", fontWeight: 700, color: "var(--k-brand-text)", textTransform: "uppercase", letterSpacing: "0.5px" }}>
                      {SERVICE_LABEL[row.service] ?? row.service}
                    </span>
                    <span style={{ fontSize: "20px", fontWeight: 700, color: "var(--ink)" }}>{row.count}</span>
                  </div>
                  <div style={{ fontSize: "12px", color: "var(--ink-lighter)" }}>{row.labels.join(" · ")}</div>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>
    </>
  );
}
