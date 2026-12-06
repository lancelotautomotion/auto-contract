import type { Metadata } from "next";
import { auth } from "@clerk/nextjs/server";
import { jakarta } from "@/lib/fonts";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import '@/styles/dashboard.css';
import SentryUserContext from "./SentryUserContext";
import DialogHost from "./_ui/Dialog";

export const metadata: Metadata = { title: { absolute: "Tableau de bord — Kordia" } };
export const dynamic = 'force-dynamic';

const font = jakarta;

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { userId: clerkId } = await auth();
  if (!clerkId) redirect('/sign-in');

  try {
    const dbUser = await prisma.user.findUnique({ where: { clerkId } });
    if (!dbUser) redirect('/onboarding');

    // Les comptes Maison d'hôtes n'ont pas de gîte : on ne force pas l'onboarding gîte.
    if (dbUser.offerType !== 'guesthouse') {
      const gite = await prisma.gite.findFirst({ where: { userId: dbUser.id, deletedAt: null } });
      if (!gite || !gite.name?.trim() || gite.name === 'Mon Gîte') redirect('/onboarding');
    }
  } catch (err) {
    if ((err as { digest?: string })?.digest?.startsWith('NEXT_')) throw err;
  }

  return (
    <div className={font.className}>
      <SentryUserContext />
      {children}
      <DialogHost className={font.className} />
    </div>
  );
}
