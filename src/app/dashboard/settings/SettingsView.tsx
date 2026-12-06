import { auth, currentUser } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import TopbarSignOut from "@/app/dashboard/TopbarSignOut";
import { prisma } from "@/lib/prisma";
import { getTrialInfo } from "@/lib/trial";
import SettingsClient, { type PlanInfo } from "./SettingsClient";

function planInfo(tier: string, offerType: string, properties: number): Pick<PlanInfo, "name" | "price"> {
  if (tier === "etape") return { name: "Kordia Étape", price: "25 € HT / mois" };
  if (tier === "hote" || offerType === "guesthouse") return { name: "Maison d'hôtes", price: "20 € HT / mois" };
  return { name: "Essentiel", price: properties <= 1 ? "10 € HT / mois" : "20 € HT / mois" };
}

/** Page Paramètres unique (profil, abonnement, notifications, apparence, compte). */
export default async function SettingsView({ giteId, guesthouseId }: { giteId?: string; guesthouseId?: string }) {
  const { userId } = await auth();
  if (!userId) redirect("/sign-in");

  const dbUser = await prisma.user.findUnique({ where: { clerkId: userId } });
  if (!dbUser) redirect("/onboarding");

  const gite = giteId
    ? await prisma.gite.findFirst({ where: { id: giteId, userId: dbUser.id, deletedAt: null } })
    : null;
  if (giteId && !gite) redirect("/dashboard");

  if (guesthouseId) {
    const gh = await prisma.guesthouse.findFirst({ where: { id: guesthouseId, userId: dbUser.id }, select: { id: true } });
    if (!gh) redirect("/dashboard/maisons-hotes");
  }

  const clerkUser = await currentUser();
  const email = clerkUser?.emailAddresses[0]?.emailAddress ?? dbUser.email ?? "";
  const firstName = clerkUser?.firstName ?? "";
  const lastName = clerkUser?.lastName ?? "";
  const fullName = `${firstName} ${lastName}`.trim();
  const initials = ((firstName[0] ?? "") + (lastName[0] ?? "")).toUpperCase() || (email[0] ?? "?").toUpperCase();

  let trial = null;
  try { trial = getTrialInfo(dbUser); } catch (e) { console.error("[settings] getTrialInfo error:", e); }

  const properties = dbUser.offerType === "guesthouse"
    ? 1
    : await prisma.gite.count({ where: { userId: dbUser.id, deletedAt: null } });

  const plan: PlanInfo = {
    ...planInfo(dbUser.planTier, dbUser.offerType, properties),
    status: trial?.isExpired ? "EXPIRED" : (trial?.planStatus ?? "TRIAL"),
    daysLeft: trial?.daysLeft ?? null,
    trialEndsAt: trial?.trialEndsAt?.toISOString() ?? null,
    hasStripeCustomer: Boolean(dbUser.stripeCustomerId),
  };

  return (
    <>
      <div className="topbar">
        <div className="topbar-left"><div className="topbar-breadcrumb">Kordia / <span>Paramètres</span></div></div>
        <div className="topbar-right"><TopbarSignOut /></div>
      </div>

      <div className="content st-page">
        <div className="page-title">
          <h1>Paramètres<span className="v">.</span></h1>
          <div className="sub">Votre compte, votre abonnement et vos préférences</div>
        </div>

        <SettingsClient
          fullName={fullName}
          email={email}
          initials={initials}
          plan={plan}
          notifications={gite ? {
            giteId: gite.id,
            email: gite.notificationEmail ?? "",
            newReservation: gite.notifNewReservation,
            contractSigned: gite.notifContractSigned,
            news: gite.notifPrysmNews,
          } : null}
          kind={guesthouseId ? "guesthouse" : "gite"}
        />
      </div>
    </>
  );
}
