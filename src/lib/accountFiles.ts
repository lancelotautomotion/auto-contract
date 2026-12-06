import { prisma } from "@/lib/prisma";

const BUCKET = "uploads";

// Every Supabase Storage file owned by a user: documents and logos of gîtes and maisons d'hôtes.
export async function collectUserFileUrls(userId: string): Promise<string[]> {
  const [gites, guesthouses] = await Promise.all([
    prisma.gite.findMany({ where: { userId }, select: { logoUrl: true, documents: { select: { fileUrl: true } } } }),
    prisma.guesthouse.findMany({ where: { userId }, select: { logoUrl: true, documents: { select: { fileUrl: true } } } }),
  ]);
  const urls: string[] = [];
  for (const p of [...gites, ...guesthouses]) {
    if (p.logoUrl) urls.push(p.logoUrl);
    for (const d of p.documents) urls.push(d.fileUrl);
  }
  return urls;
}

export async function deleteStorageFiles(fileUrls: string[]): Promise<void> {
  const supabaseUrl = process.env.SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!supabaseUrl || !serviceKey || fileUrls.length === 0) return;

  const prefix = `/object/public/${BUCKET}/`;
  const paths = fileUrls
    .map((url) => {
      const i = url.indexOf(prefix);
      return i === -1 ? null : decodeURIComponent(url.slice(i + prefix.length));
    })
    .filter((p): p is string => !!p);
  if (paths.length === 0) return;

  const res = await fetch(`${supabaseUrl}/storage/v1/object/${BUCKET}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${serviceKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({ prefixes: paths }),
  });
  if (!res.ok) console.error("[accountFiles] Supabase delete failed:", res.status, await res.text().catch(() => ""));
}
