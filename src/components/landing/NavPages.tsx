'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

export default function NavPages() {
  const pathname = usePathname();

  return (
    <nav className="nav-pages">
      <div className="nav-pages-inner">
        <Link className="nav-pages-logo" href="/">
          <img src="/logotype_KORDIA.svg" alt="Kordia" style={{ height: 36, width: 'auto', display: 'block' }} />
        </Link>
        <ul className="nav-pages-links">
          <li><Link href="/#fonctionnalites">Fonctionnalités</Link></li>
          <li><Link href="/#tarifs">Tarifs</Link></li>
          <li>
            <Link href="/contact" className={pathname === '/contact' ? 'active' : ''}>
              Contact
            </Link>
          </li>
          <li>
            <Link href="/a-propos" className={pathname === '/a-propos' ? 'active' : ''}>
              À propos
            </Link>
          </li>
        </ul>
        <div className="nav-pages-cta">
          <Link className="btn btn-ghost" href="/sign-in">Se connecter</Link>
          <Link className="btn btn-violet" href="/sign-up">Essai gratuit</Link>
        </div>
      </div>
    </nav>
  );
}
