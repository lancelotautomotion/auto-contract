import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { clerkClient } from "@clerk/nextjs/server";
import { stripe } from "@/lib/stripe";
import { sendDeletionWarning } from "@/lib/trialEmails";
import { collectUserFileUrls, deleteStorageFiles } from "@/lib/accountFiles";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const DAY_MS = 24 * 60 * 60 * 1000;
const WARNING_AFTER_MS = 30 * DAY_MS;  // J+30 : email d'avertissement
const DELETE_AFTER_MS  = 60 * DAY_MS;  // J+60 : suppression totale
// L'email annonce « suppression dans 30 jours » : on ne supprime jamais avant.
const NOTICE_MS        = 30 * DAY_MS;

// Retourne la date à partir de laquelle le compte est inactif
function inactiveSince(user: { planExpiredAt: Date | null; trialEndsAt: Date | null }): Date | null {
  return user.planExpiredAt ?? user.trialEndsAt ?? null;
}

export async function GET(req: Request) {
  const authHeader = req.headers.get("authorization");
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return new NextResponse("Unauthorized", { status: 401 });
  }

  const now = Date.now();
  const results = { warned: 0, deleted: 0, errors: 0, skipped: 0 };

  // Un essai terminé reste en TRIAL en base : il faut l'inclure explicitement.
  const expiredUsers = await prisma.user.findMany({
    where: {
      OR: [
        { planStatus: "EXPIRED" },
        { planStatus: "TRIAL", trialEndsAt: { lt: new Date(now) } },
      ],
    },
  });

  const clerk = await clerkClient();

  for (const user of expiredUsers) {
    const since = inactiveSince(user);
    if (!since) { results.skipped++; continue; }

    const inactiveMs = now - since.getTime();

    try {
      if (
        inactiveMs >= DELETE_AFTER_MS &&
        user.deletionWarningAt &&
        now - user.deletionWarningAt.getTime() >= NOTICE_MS
      ) {
        // ── Suppression totale ──────────────────────────────────────
        await deleteStorageFiles(await collectUserFileUrls(user.id));

        if (user.stripeSubscriptionId) {
          try { await stripe.subscriptions.cancel(user.stripeSubscriptionId); } catch {}
        }

        await prisma.user.delete({ where: { id: user.id } });

        try { await clerk.users.deleteUser(user.clerkId); } catch {}

        results.deleted++;

      } else if (inactiveMs >= WARNING_AFTER_MS && !user.deletionWarningAt) {
        // ── Email d'avertissement ───────────────────────────────────
        await sendDeletionWarning({ to: user.email, name: user.name });
        await prisma.user.update({
          where: { id: user.id },
          data: { deletionWarningAt: new Date() },
        });
        results.warned++;

      } else {
        results.skipped++;
      }
    } catch (err) {
      console.error("[account-cleanup] error for user", user.id, err);
      results.errors++;
    }
  }

  return NextResponse.json({ ok: true, ...results });
}
