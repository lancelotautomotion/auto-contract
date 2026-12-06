import { redirect } from "next/navigation";

// « Mon compte » fait désormais partie de la page Paramètres.
export default async function ComptePage({ params }: { params: Promise<{ giteId: string }> }) {
  const { giteId } = await params;
  redirect(`/dashboard/${giteId}/settings`);
}
