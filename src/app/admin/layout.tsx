import type { Metadata } from "next";
import { jakarta } from "@/lib/fonts";
import Link from "next/link";
import "@/styles/admin.css";

export const metadata: Metadata = { title: { absolute: "Kordia Admin" } };
export const dynamic = "force-dynamic";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={`${jakarta.className} admin-root k-themed`}>
      <header className="admin-header">
        <div className="admin-header-inner">
          <div className="admin-header-brand">
            <img src="/logotype_KORDIA.svg" alt="Kordia" className="admin-header-logoimg" />
            <span className="admin-header-badge">Admin</span>
          </div>
          <Link href="/dashboard" className="admin-header-link">Retour à l&apos;app</Link>
        </div>
      </header>
      <main className="admin-main">{children}</main>
    </div>
  );
}
