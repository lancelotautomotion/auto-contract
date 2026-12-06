import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";

export default async function SettingsRedirectPage() {
  const { userId } = await auth();
  if (!userId) redirect("/sign-in");

  const dbUser = await prisma.user.findUnique({ where: { clerkId: userId } });
  if (!dbUser) redirect("/onboarding");

  if (dbUser.offerType === "guesthouse") {
    const gh = await prisma.guesthouse.findFirst({
      where: { userId: dbUser.id },
      orderBy: { createdAt: "asc" },
      select: { id: true },
    });
    if (gh) redirect(`/dashboard/maisons-hotes/${gh.id}/settings`);
  }

  const gite = await prisma.gite.findFirst({
    where: { userId: dbUser.id, deletedAt: null },
    orderBy: { createdAt: "asc" },
    select: { id: true },
  });
  if (!gite) redirect("/onboarding");

  redirect(`/dashboard/${gite.id}/settings`);
}
