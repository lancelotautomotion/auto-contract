"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { House, CalendarDays, LayoutGrid, Building2, Menu } from "lucide-react";

interface Props {
  base: string;
  guesthouseMode: boolean;
  pendingCount: number;
  moreOpen: boolean;
  onMore: () => void;
}

export default function MobileTabBar({ base, guesthouseMode, pendingCount, moreOpen, onMore }: Props) {
  const pathname = usePathname();
  const [pending, setPending] = useState<{ href: string; from: string } | null>(null);
  const pendingHref = pending && pending.from === pathname ? pending.href : null;
  const isHome = pathname === base || pathname === "/dashboard" || pathname === "/dashboard/maisons-hotes";
  const third = guesthouseMode
    ? { href: `${base}/planning`, label: "Planning", Icon: LayoutGrid }
    : { href: `${base}/etablissement`, label: "Hébergement", Icon: Building2 };

  const items = [
    { href: base, label: "Accueil", Icon: House, active: isHome && !moreOpen },
    { href: `${base}/reservations`, label: "Réservations", Icon: CalendarDays, active: pathname.startsWith(`${base}/reservations`) && !moreOpen, badge: pendingCount },
    { href: third.href, label: third.label, Icon: third.Icon, active: pathname.startsWith(third.href) && !moreOpen },
  ];

  const shown = pendingHref
    ? items.map(it => ({ ...it, active: it.href === pendingHref }))
    : items;

  return (
    <nav className={`tabbar${pendingHref ? " is-pending" : ""}`} aria-label="Navigation principale">
      {shown.map(({ href, label, Icon, active, badge }) => (
        <Link key={href} href={href} className={`tabbar-item${active ? " active" : ""}${pendingHref === href ? " is-loading" : ""}`} aria-current={active ? "page" : undefined}
          onClick={e => { if (e.metaKey || e.ctrlKey || e.shiftKey) return; if (href !== pathname) setPending({ href, from: pathname }); }}>
          <Icon size={22} strokeWidth={active ? 2 : 1.6} />
          <span>{label}</span>
          {badge ? <span className="tabbar-badge" aria-label={`${badge} demande${badge > 1 ? "s" : ""} en attente`}>{badge}</span> : null}
        </Link>
      ))}
      <button type="button" data-tour="more" className={`tabbar-item${moreOpen ? " active" : ""}`} onClick={onMore} aria-expanded={moreOpen} aria-haspopup="dialog">
        <Menu size={22} strokeWidth={moreOpen ? 2 : 1.6} />
        <span>Plus</span>
      </button>
    </nav>
  );
}
