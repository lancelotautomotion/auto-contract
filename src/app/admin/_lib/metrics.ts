import { isEssai } from "@/lib/essai";
import { prisma } from "@/lib/prisma";

const DAY = 86_400_000;
const TZ = "Europe/Paris";

// Offset (ms) of Europe/Paris vs UTC at a given instant.
function parisOffset(at: Date): number {
  const p = new Intl.DateTimeFormat("en-US", {
    timeZone: TZ, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", minute: "2-digit", second: "2-digit",
  }).formatToParts(at);
  const v = (t: string) => Number(p.find(x => x.type === t)?.value);
  return Date.UTC(v("year"), v("month") - 1, v("day"), v("hour"), v("minute"), v("second")) - Math.floor(at.getTime() / 1000) * 1000;
}

// Midnight in Paris for the Paris calendar day containing `at`.
export function parisDayStart(at: Date): Date {
  const local = new Date(at.getTime() + parisOffset(at));
  const midnightLocal = Date.UTC(local.getUTCFullYear(), local.getUTCMonth(), local.getUTCDate());
  const guess = new Date(midnightLocal - parisOffset(new Date(midnightLocal)));
  return new Date(midnightLocal - parisOffset(guess));
}

// Monday 00:00 Paris of the week containing `at`.
function parisWeekStart(at: Date): Date {
  const day = parisDayStart(at);
  const local = new Date(day.getTime() + parisOffset(day));
  const dow = (local.getUTCDay() + 6) % 7;
  return parisDayStart(new Date(day.getTime() - dow * DAY + 12 * 3600_000));
}

// Prix catalogue (voir src/lib/stripe.ts) : Essentiel 10 € pour 1 hébergement,
// 20 € de 2 à 5 ; Maison d'Hôtes 20 € ; Kordia Étape 25 €.
function monthlyPrice(tier: string, offerType: string, properties: number): number {
  if (tier === "etape") return 25;
  if (tier === "hote" || offerType === "guesthouse") return 20;
  return properties <= 1 ? 10 : 20;
}

const median = (xs: number[]): number | null => {
  if (!xs.length) return null;
  const s = [...xs].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
};
const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);
const pct = (a: number, b: number) => (b > 0 ? Math.round((a / b) * 100) : null);
const delta = (cur: number, prev: number) => (prev > 0 ? Math.round(((cur - prev) / prev) * 100) : null);
const nights = (a: Date, b: Date) => Math.max(1, Math.round((b.getTime() - a.getTime()) / DAY));
const VOID = new Set(["CANCELLED", "REFUSED"]);

export async function loadMetrics() {
  const now = new Date();
  const today = parisDayStart(now);
  const yesterday = parisDayStart(new Date(today.getTime() - 12 * 3600_000));
  const d7 = new Date(now.getTime() - 7 * DAY);
  const d14 = new Date(now.getTime() - 14 * DAY);
  const d30 = new Date(now.getTime() - 30 * DAY);
  const d60 = new Date(now.getTime() - 60 * DAY);
  const in7 = new Date(now.getTime() + 7 * DAY);

  const [users, allReservations, gitesCount, guesthousesCount, roomsCount, icalGite, icalRoom] = await Promise.all([
    prisma.user.findMany({
      orderBy: { createdAt: "desc" },
      select: {
        id: true, email: true, name: true, createdAt: true, planStatus: true, planTier: true, offerType: true,
        trialEndsAt: true, planExpiredAt: true, stripeSubscriptionId: true,
        gites: { where: { deletedAt: null }, select: { id: true } },
        guesthouses: { where: { deletedAt: null }, select: { id: true } },
      },
    }),
    prisma.reservation.findMany({
      select: {
        id: true, createdAt: true, status: true, checkIn: true, checkOut: true, rent: true, deposit: true, notes: true,
        gite: { select: { id: true, name: true, city: true, userId: true, deletedAt: true } },
        guesthouse: { select: { id: true, name: true, city: true, userId: true, deletedAt: true } },
        contract: {
          select: {
            status: true, createdAt: true, emailSentAt: true, emailStatus: true, signedAt: true,
            depositReceived: true, depositReceivedAt: true, reminderCount: true, lastReminderAt: true,
          },
        },
      },
    }),
    prisma.gite.count({ where: { deletedAt: null } }),
    prisma.guesthouse.count({ where: { deletedAt: null } }),
    prisma.room.count({ where: { active: true, guesthouse: { deletedAt: null } } }),
    prisma.icalFeed.findMany({ where: { gite: { deletedAt: null } }, select: { syncedAt: true } }),
    prisma.guesthouseIcalFeed.findMany({ where: { room: { guesthouse: { deletedAt: null } } }, select: { syncedAt: true } }),
  ]);

  // Les réservations d'essai (« Essayer sur moi-même ») faussent revenus et volumes : comptées à part.
  const essais = allReservations.filter(r => isEssai(r.notes));
  const reservations = allReservations.filter(r => !isEssai(r.notes));
  const essaiStats = {
    created: essais.length,
    accounts: new Set(essais.map(r => r.gite?.userId).filter(Boolean)).size,
    sent: essais.filter(r => r.contract?.emailSentAt).length,
    signed: essais.filter(r => r.contract?.signedAt).length,
  };

  // ── Par utilisateur ───────────────────────────────────────────────────────
  type U = (typeof users)[number] & {
    properties: number; resCount: number; firstRes?: Date; firstSent?: Date; firstSigned?: Date; lastActivity?: Date; signedRent: number;
  };
  const byId = new Map<string, U>(users.map(u => [u.id, { ...u, properties: u.gites.length + u.guesthouses.length, resCount: 0, signedRent: 0 }]));
  const touch = (u: U, key: "firstRes" | "firstSent" | "firstSigned", d: Date | null | undefined) => {
    if (!d) return;
    if (!u[key] || d < u[key]!) u[key] = d;
    if (!u.lastActivity || d > u.lastActivity) u.lastActivity = d;
  };

  type P = { id: string; name: string; city: string | null; kind: "gite" | "maison"; owner: string; res: number; signed: number; rent: number };
  const props = new Map<string, P>();

  for (const r of reservations) {
    const prop = r.gite ?? r.guesthouse;
    if (!prop) continue;
    const u = byId.get(prop.userId);
    if (u) {
      u.resCount++;
      touch(u, "firstRes", r.createdAt);
      touch(u, "firstSent", r.contract?.emailSentAt);
      touch(u, "firstSigned", r.contract?.signedAt);
      if (r.contract?.status === "SIGNED" && !VOID.has(r.status)) u.signedRent += r.rent ?? 0;
    }
    if (!prop.deletedAt) {
      const p = props.get(prop.id) ?? { id: prop.id, name: prop.name, city: prop.city, kind: r.gite ? "gite" : "maison", owner: u?.email ?? "—", res: 0, signed: 0, rent: 0 };
      p.res++;
      if (r.contract?.status === "SIGNED" && !VOID.has(r.status)) { p.signed++; p.rent += r.rent ?? 0; }
      props.set(prop.id, p);
    }
  }
  const all = [...byId.values()];

  // ── Revenus ───────────────────────────────────────────────────────────────
  const paying = all.filter(u => u.planStatus === "ACTIVE");
  const mrr = sum(paying.map(u => monthlyPrice(u.planTier, u.offerType, u.properties)));
  const trials = all.filter(u => u.planStatus === "TRIAL");
  const trialsLive = trials.filter(u => !u.trialEndsAt || u.trialEndsAt >= now);
  const trialsOverdue = trials.filter(u => u.trialEndsAt && u.trialEndsAt < now);
  const expired = all.filter(u => u.planStatus === "EXPIRED");
  const trialsEnding = trialsLive
    .filter(u => u.trialEndsAt && u.trialEndsAt <= in7)
    .sort((a, b) => a.trialEndsAt!.getTime() - b.trialEndsAt!.getTime());
  const decided = paying.length + expired.length;
  const pipelineMrr = sum(trialsLive.map(u => monthlyPrice(u.planTier, u.offerType, u.properties)));
  const churn30 = expired.filter(u => u.planExpiredAt && u.planExpiredAt >= d30).length;

  // ── Acquisition (fenêtres glissantes) ─────────────────────────────────────
  const inRange = (d: Date, a: Date, b: Date = now) => d >= a && d < b;
  const signups7 = all.filter(u => inRange(u.createdAt, d7)).length;
  const signupsPrev7 = all.filter(u => inRange(u.createdAt, d14, d7)).length;
  const signups30 = all.filter(u => inRange(u.createdAt, d30)).length;
  const signupsPrev30 = all.filter(u => inRange(u.createdAt, d60, d30)).length;

  // ── Séries hebdomadaires (12 semaines, lundi Paris) ───────────────────────
  const thisWeek = parisWeekStart(now);
  const weeks = Array.from({ length: 12 }, (_, i) => parisWeekStart(new Date(thisWeek.getTime() - (11 - i) * 7 * DAY + 3 * DAY)));
  const bucket = (dates: (Date | null | undefined)[]) => {
    const out = weeks.map(() => 0);
    for (const d of dates) {
      if (!d || d < weeks[0]) continue;
      let i = weeks.length - 1;
      while (i > 0 && d < weeks[i]) i--;
      out[i]++;
    }
    return out;
  };
  const series = {
    weeks,
    signups: bucket(all.map(u => u.createdAt)),
    reservations: bucket(reservations.map(r => r.createdAt)),
    signed: bucket(reservations.map(r => r.contract?.signedAt)),
  };

  // ── Volume d'affaires ─────────────────────────────────────────────────────
  const live = reservations.filter(r => !VOID.has(r.status));
  const signedRes = live.filter(r => r.contract?.status === "SIGNED");
  const signed30 = signedRes.filter(r => r.contract!.signedAt && r.contract!.signedAt >= d30);
  const signedPrev30 = signedRes.filter(r => r.contract!.signedAt && inRange(r.contract!.signedAt, d60, d30));
  const rentSigned = sum(signedRes.map(r => r.rent ?? 0));
  const rentSigned30 = sum(signed30.map(r => r.rent ?? 0));
  const rentSignedPrev30 = sum(signedPrev30.map(r => r.rent ?? 0));
  const depositsIn = sum(signedRes.filter(r => r.contract!.depositReceived).map(r => r.deposit ?? 0));
  const depositsOpen = signedRes.filter(r => !r.contract!.depositReceived && (r.deposit ?? 0) > 0);
  const avgBasket = signedRes.length ? rentSigned / signedRes.length : null;
  const avgNights = signedRes.length ? sum(signedRes.map(r => nights(r.checkIn, r.checkOut))) / signedRes.length : null;
  const upcomingStays = live.filter(r => r.checkIn >= today && r.checkIn < new Date(today.getTime() + 30 * DAY)).length;

  // ── Contrats & emails ─────────────────────────────────────────────────────
  const contracts = reservations.map(r => r.contract).filter((c): c is NonNullable<typeof c> => !!c);
  const sent = contracts.filter(c => c.emailSentAt);
  const signedC = contracts.filter(c => c.status === "SIGNED");
  const sigDelays = signedC.filter(c => c.emailSentAt && c.signedAt).map(c => (c.signedAt!.getTime() - c.emailSentAt!.getTime()) / 3600_000).filter(h => h >= 0);
  const awaitingSig = sent.filter(c => c.status !== "SIGNED");
  const awaitingSig3d = awaitingSig.filter(c => c.emailSentAt! < new Date(now.getTime() - 3 * DAY)).length;
  const contractErrors = contracts.filter(c => c.status === "ERROR" || c.emailStatus === "ERROR").length;
  const emailsToday = sent.filter(c => c.emailSentAt! >= today).length;
  const emailsYesterday = sent.filter(c => inRange(c.emailSentAt!, yesterday, today)).length;
  const emails7 = sent.filter(c => c.emailSentAt! >= d7).length;
  const remindersToday = contracts.filter(c => c.lastReminderAt && c.lastReminderAt >= today).length;
  const reminders7 = contracts.filter(c => c.lastReminderAt && c.lastReminderAt >= d7).length;
  // Envois Resend estimés : contrat, relance, 2 emails par signature, 1 par acompte reçu.
  // Les demandes publiques, refus et emails d'essai ne sont pas tracés en base.
  const signedTodayCount = signedC.filter(c => c.signedAt! >= today).length;
  const depositsToday = contracts.filter(c => c.depositReceivedAt && c.depositReceivedAt >= today).length;
  const resendToday = emailsToday + remindersToday + signedTodayCount * 2 + depositsToday;

  // ── Demandes publiques ────────────────────────────────────────────────────
  const pendingRequests = reservations.filter(r => r.status === "PENDING_REVIEW");
  const oldestPendingDays = pendingRequests.length ? Math.floor((now.getTime() - Math.min(...pendingRequests.map(r => r.createdAt.getTime()))) / DAY) : null;
  const refused30 = reservations.filter(r => r.status === "REFUSED" && r.createdAt >= d30).length;

  // ── Activation & engagement ───────────────────────────────────────────────
  const withProperty = all.filter(u => u.properties > 0);
  const withRes = all.filter(u => u.firstRes);
  const withSent = all.filter(u => u.firstSent);
  const withSigned = all.filter(u => u.firstSigned);
  const ttvHours = median(all.filter(u => u.firstSent).map(u => (u.firstSent!.getTime() - u.createdAt.getTime()) / 3600_000));
  const cohort = all.filter(u => u.createdAt < d7 && u.createdAt >= new Date(now.getTime() - 90 * DAY));
  const activatedIn7 = cohort.filter(u => u.firstSent && u.firstSent.getTime() - u.createdAt.getTime() <= 7 * DAY).length;
  const active7 = all.filter(u => u.lastActivity && u.lastActivity >= d7).length;
  const active30 = all.filter(u => u.lastActivity && u.lastActivity >= d30).length;
  const atRisk = paying.filter(u => !u.lastActivity || u.lastActivity < d30);

  // ── iCal ──────────────────────────────────────────────────────────────────
  const feeds = [...icalGite, ...icalRoom];
  const staleFeeds = feeds.filter(f => !f.syncedAt || f.syncedAt < new Date(now.getTime() - DAY)).length;

  const late = signedRes
    .filter(r => !r.contract!.depositReceived && r.contract!.signedAt && r.contract!.signedAt < d7 && (r.deposit ?? 0) > 0)
    .sort((a, b) => a.contract!.signedAt!.getTime() - b.contract!.signedAt!.getTime())
    .slice(0, 8)
    .map(r => ({
      property: (r.gite ?? r.guesthouse)?.name ?? "—",
      checkIn: r.checkIn, checkOut: r.checkOut, deposit: r.deposit ?? 0,
      days: Math.floor((now.getTime() - r.contract!.signedAt!.getTime()) / DAY),
    }));

  return {
    now,
    revenue: {
      mrr, arr: mrr * 12, paying: paying.length, trialsLive: trialsLive.length, trialsOverdue: trialsOverdue.length,
      expired: expired.length, conversion: pct(paying.length, decided), decided, pipelineMrr, churn30,
      arpa: paying.length ? mrr / paying.length : null,
    },
    acquisition: {
      total: all.length, signups7, signups30, delta7: delta(signups7, signupsPrev7), delta30: delta(signups30, signupsPrev30),
      gite: all.filter(u => u.offerType !== "guesthouse").length, maison: all.filter(u => u.offerType === "guesthouse").length,
    },
    series,
    volume: {
      rentSigned, rentSigned30, rentDelta30: delta(rentSigned30, rentSignedPrev30), signedCount: signedRes.length,
      depositsIn, depositsOpenAmount: sum(depositsOpen.map(r => r.deposit ?? 0)), depositsOpenCount: depositsOpen.length,
      avgBasket, avgNights, upcomingStays,
    },
    contracts: {
      total: contracts.length, sent: sent.length, signed: signedC.length, signatureRate: pct(signedC.length, sent.length),
      sigDelayHours: median(sigDelays), awaiting: awaitingSig.length, awaiting3d: awaitingSig3d, errors: contractErrors,
    },
    emails: { today: emailsToday, yesterday: emailsYesterday, last7: emails7, remindersToday, reminders7, resendToday, delta: delta(emailsToday, emailsYesterday) },
    requests: { pending: pendingRequests.length, oldestPendingDays, refused30 },
    funnel: [
      { label: "Inscrits", count: all.length },
      { label: "Hébergement configuré", count: withProperty.length },
      { label: "1re réservation", count: withRes.length },
      { label: "1er contrat envoyé", count: withSent.length },
      { label: "1er contrat signé", count: withSigned.length },
      { label: "Abonné payant", count: paying.length },
    ],
    activation: {
      ttvHours, cohort: cohort.length, activatedIn7, activation7: pct(activatedIn7, cohort.length),
      essais: essaiStats,
      active7, active30, atRisk: atRisk.map(u => ({ email: u.email, name: u.name, last: u.lastActivity ?? null })),
    },
    park: { gites: gitesCount, guesthouses: guesthousesCount, rooms: roomsCount, feeds: feeds.length, staleFeeds },
    trialsEnding: trialsEnding.map(u => ({
      email: u.email, name: u.name, endsAt: u.trialEndsAt!, activated: !!u.firstSent, signed: !!u.firstSigned, properties: u.properties,
    })),
    topProperties: [...props.values()].sort((a, b) => b.rent - a.rent || b.res - a.res).slice(0, 6),
    late,
    users: all.map(u => ({
      id: u.id, name: u.name, email: u.email, planStatus: u.planStatus, createdAt: u.createdAt.toISOString(),
      gitesCount: u.properties, hasStripe: !!u.stripeSubscriptionId, offerType: u.offerType,
      reservations: u.resCount, lastActivity: u.lastActivity ? u.lastActivity.toISOString() : null,
      trialEndsAt: u.trialEndsAt ? u.trialEndsAt.toISOString() : null,
      mrr: u.planStatus === "ACTIVE" ? monthlyPrice(u.planTier, u.offerType, u.properties) : 0,
    })),
  };
}

export type Metrics = Awaited<ReturnType<typeof loadMetrics>>;
