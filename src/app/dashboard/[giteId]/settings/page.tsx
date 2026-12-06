import SettingsView from "@/app/dashboard/settings/SettingsView";

export default async function SettingsPage({ params }: { params: Promise<{ giteId: string }> }) {
  const { giteId } = await params;
  return <SettingsView giteId={giteId} />;
}
