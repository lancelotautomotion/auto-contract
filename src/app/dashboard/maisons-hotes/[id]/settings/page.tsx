import SettingsView from "@/app/dashboard/settings/SettingsView";

export default async function GuesthouseSettingsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <SettingsView guesthouseId={id} />;
}
