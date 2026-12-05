import type { Metadata } from "next";
import { jakarta } from "@/lib/fonts";
import "@/styles/admin.css";

export const metadata: Metadata = { title: { absolute: "Kordia Admin" } };
export const dynamic = "force-dynamic";

const font = jakarta;

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={`${font.className} admin-root`}>
      <header className="admin-header">
        <div className="admin-header-inner">
          <div className="admin-header-brand">
            <img
              src="/logotype_KORDIA.svg"
              alt="Kordia"
              className="admin-header-logoimg"
            />
            <span className="admin-header-badge">Admin</span>
          </div>
          <span className="admin-header-env">Vue CEO · Read-only</span>
        </div>
      </header>
      <main className="admin-main">{children}</main>
    </div>
  );
}
