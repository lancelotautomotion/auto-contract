import { auth, currentUser } from "@clerk/nextjs/server";
import TopbarSignOut from "@/app/dashboard/TopbarSignOut";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { type GiteCalendarData } from "@/app/dashboard/CalendarView";
import CopyBookingUrlButton from "@/app/dashboard/CopyBookingUrlButton";
import DashboardMain from "@/app/dashboard/DashboardMain";
import { Plus, Info, CalendarDays, FileText, Check, Clock } from "lucide-react";
import { cookies } from "next/headers";
import GettingStarted, { type GettingStartedProps } from "@/app/dashboard/_ui/GettingStarted";
import { ESSAI_MARKER, GS_COOKIE_HIDE, GS_COOKIE_SEEN, GS_COOKIE_SKIP_ICAL, GS_COOKIE_SKIP_LOGO } from "@/lib/essai";
import Tour from "@/app/dashboard/_ui/Tour";

const GITE_COLORS = ['#7F77DD', '#689D71', '#E08B4A'];

export default async function DashboardPage({ params }: { params: Promise<{ giteId: string }> }) {
  const { giteId } = await params;
  const { userId } = await auth();
  if (!userId) redirect("/sign-in");

  let firstName = 'vous';
  let clerkLastName = '';
  let clerkEmail = '';
  try {
    const user = await currentUser();
    firstName = user?.firstName ?? 'vous';
    clerkLastName = user?.lastName ?? '';
    clerkEmail = user?.primaryEmailAddress?.emailAddress ?? user?.emailAddresses?.[0]?.emailAddress ?? '';
  } catch { /* Clerk API error on fresh session */ }

  const today = new Date();
  const dateStr = today.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  const dateLabel = dateStr.charAt(0).toUpperCase() + dateStr.slice(1);

  const dbUser = await prisma.user.findUnique({ where: { clerkId: userId } }).catch(() => null);
  if (!dbUser) redirect("/onboarding");

  const gite = await prisma.gite.findFirst({ where: { id: giteId, userId: dbUser.id, deletedAt: null } }).catch(() => null);
  if (!gite) redirect("/dashboard");

  const isMultiPlan = dbUser.planTier === 'multi';

  let pendingReservations: Array<{ id: string; clientFirstName: string; clientLastName: string; checkIn: Date; checkOut: Date }> = [];
  let reservations: Array<{ id: string; clientFirstName: string; clientLastName: string; checkIn: Date; checkOut: Date; status: string; contract: { status: string; emailStatus: string } | null }> = [];
  let multiGites: GiteCalendarData[] | undefined;

  try {
    // Fetch gîte list: all for multi plan, just current for essential
    const allUserGites = isMultiPlan
      ? await prisma.gite.findMany({ where: { userId: dbUser.id, deletedAt: null }, orderBy: { createdAt: 'asc' } })
      : [gite];

    const allGiteIds = allUserGites.map(g => g.id);

    const [res1, allRes, allIcalFeeds] = await Promise.all([
      prisma.reservation.findMany({ where: { giteId, status: 'PENDING_REVIEW' }, orderBy: { createdAt: 'desc' } }),
      prisma.reservation.findMany({ where: { giteId: { in: allGiteIds } }, include: { contract: true }, orderBy: { checkIn: 'asc' } }),
      prisma.icalFeed.findMany({ where: { giteId: { in: allGiteIds } } }),
    ]);

    pendingReservations = res1;
    reservations = allRes.filter(r => r.giteId === giteId);

    // Build per-gîte data for unified calendar
    const gitesData: GiteCalendarData[] = allUserGites.map((g, i) => ({
      id: g.id,
      name: g.name,
      color: GITE_COLORS[i] ?? '#7F77DD',
      reservations: allRes
        .filter(r => r.giteId === g.id && r.status !== 'REFUSED')
        .map(r => ({
          id: r.id, clientFirstName: r.clientFirstName, clientLastName: r.clientLastName,
          checkIn: r.checkIn.toISOString(), checkOut: r.checkOut.toISOString(),
          status: r.status, contractStatus: r.contract?.status ?? null,
          depositReceived: r.contract?.depositReceived ?? false, rent: null,
        })),
      icalBlocked: allIcalFeeds
        .filter(f => f.giteId === g.id)
        .flatMap(feed => ((feed.blockedDates as Array<{ start: string; end: string }>) ?? []).map(e => ({
          start: e.start, end: e.end, platform: feed.platform, label: feed.label,
        }))),
    }));

    multiGites = gitesData;
  } catch { /* render with empty state */ }

  const contractsGenerated = reservations.filter(r => r.contract?.status === 'GENERATED' || r.contract?.status === 'SIGNED').length;
  const contractsSigned = reservations.filter(r => r.contract?.status === 'SIGNED').length;

  const fmt = (d: Date) => new Date(d).toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' });

  let gettingStarted: GettingStartedProps | null = null;
  try {
    const jar = await cookies();
    if (!jar.get(GS_COOKIE_HIDE)) {
      const [sentCount, icalCount, essai] = await Promise.all([
        prisma.contract.count({ where: { emailSentAt: { not: null }, reservation: { gite: { userId: dbUser.id } } } }),
        prisma.icalFeed.count({ where: { giteId } }),
        prisma.reservation.findFirst({
          where: { giteId, notes: { startsWith: ESSAI_MARKER }, OR: [{ contract: null }, { contract: { emailSentAt: null } }] },
          orderBy: { createdAt: 'desc' }, select: { id: true },
        }),
      ]);
      const done = {
        logo: !!gite.logoUrl,
        contract: !!gite.contractTemplateGeneral || sentCount > 0,
        send: sentCount > 0,
        ical: icalCount > 0,
      };
      const skipIcal = !!jar.get(GS_COOKIE_SKIP_ICAL);
      const skipLogo = !!jar.get(GS_COOKIE_SKIP_LOGO);
      const allDone = (done.logo || skipLogo) && done.contract && done.send && (done.ical || skipIcal);
      const accountDays = (today.getTime() - dbUser.createdAt.getTime()) / 86_400_000;
      const eligible = accountDays < 60 || !done.send;
      const mode = !allDone ? 'progress' : jar.get(GS_COOKIE_SEEN) ? 'celebrate' : null;
      if (eligible && mode) {
        const email = clerkEmail || dbUser.email;
        gettingStarted = {
          kind: 'gite', mode, done, skipIcal, skipLogo, essaiId: essai?.id ?? null, email,
          links: { etab: `/dashboard/${giteId}/etablissement`, newResa: `/dashboard/${giteId}/reservations/new`, resaBase: `/dashboard/${giteId}/reservations` },
          essaiPayload: {
            giteId,
            clientFirstName: firstName === 'vous' ? 'Votre' : firstName, clientLastName: clerkLastName || 'Nom',
            clientEmail: email, clientPhone: gite.phone ?? '',
            rent: 450, deposit: 135, cleaningFee: gite.cleaningFee, touristTax: gite.touristTax, selectedOptionIds: [],
          },
        };
      }
    }
  } catch { /* la carte est facultative */ }

  return (
    <>
      <div className="topbar">
        <div className="topbar-left">
          <div className="topbar-breadcrumb">Kordia / <span>Tableau de bord</span></div>
        </div>
        <div className="topbar-right"><TopbarSignOut /></div>
      </div>

      <div className="content" style={{ maxWidth: '1200px', width: '100%' }}>
        <Tour id="home" />
        <div className="dash-header">
          <div>
            <div className="dash-greeting">Bonjour, {firstName}<span className="v">.</span></div>
            <div className="dash-date">{dateLabel}</div>
          </div>
          <div className="header-actions">
            <CopyBookingUrlButton slug={gite.slug ?? null} />
            <Link href={`/dashboard/${giteId}/reservations/new`} className="btn btn-violet" data-tour="new-resa">
              <Plus size={14} strokeWidth={1.5} color="#fff" />
              Nouvelle réservation
            </Link>
          </div>
        </div>

        {gettingStarted && <GettingStarted {...gettingStarted} />}

        {pendingReservations.length > 0 && (
          <div className="pending-banner">
            <div className="pb-header">
              <div className="pb-icon">
                <Info size={18} strokeWidth={1.4} />
              </div>
              <div>
                <div className="pb-title">{pendingReservations.length} nouvelle{pendingReservations.length > 1 ? 's' : ''} demande{pendingReservations.length > 1 ? 's' : ''} à valider</div>
                <div className="pb-sub">Des clients ont soumis une demande via votre formulaire de réservation.</div>
              </div>
            </div>
            <div className="pb-items">
              {pendingReservations.map(r => (
                <Link key={r.id} href={`/dashboard/${giteId}/reservations/${r.id}/complete`} className="pb-item">
                  <div className="pb-item-left">
                    <span className="pb-item-name">{r.clientFirstName} {r.clientLastName}</span>
                    <span className="pb-item-dates">{fmt(r.checkIn)} → {fmt(r.checkOut)}</span>
                  </div>
                  <span className="pb-item-cta">Compléter →</span>
                </Link>
              ))}
            </div>
          </div>
        )}

        <div className="stats-row">
          <div className="stat-card green"><div className="sc-top"><div className="sc-label">Réservations</div><div className="sc-icon g"><CalendarDays size={16} strokeWidth={1.4} color="#4A7353" /></div></div><div className="sc-num">{reservations.length}</div></div>
          <div className="stat-card violet"><div className="sc-top"><div className="sc-label">Contrats générés</div><div className="sc-icon v"><FileText size={16} strokeWidth={1.4} color="#5B52B5" /></div></div><div className="sc-num">{contractsGenerated}</div></div>
          <div className="stat-card green"><div className="sc-top"><div className="sc-label">Contrats signés</div><div className="sc-icon g"><Check size={16} strokeWidth={1.4} color="#4A7353" /></div></div><div className="sc-num">{contractsSigned}</div></div>
          <div className="stat-card amber"><div className="sc-top"><div className="sc-label">En attente</div><div className="sc-icon a"><Clock size={16} strokeWidth={1.4} color="#8C6A00" /></div></div><div className="sc-num">{pendingReservations.length}</div>{pendingReservations.length === 0 && <div className="sc-change up">Tout est à jour</div>}</div>
        </div>

        <DashboardMain multiGites={multiGites ?? []} currentGiteId={giteId} />
      </div>
    </>
  );
}
