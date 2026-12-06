import Link from 'next/link';

const COLS = [
  {
    title: 'Produit',
    links: [
      { href: '/comment-ca-marche', label: 'Comment ça marche' },
      { href: '/#fonctionnalites', label: 'Fonctionnalités' },
      { href: '/#tarifs', label: 'Tarifs' },
      { href: '/#temoignages', label: 'Avis' },
    ],
  },
  {
    title: 'Société',
    links: [
      { href: '/a-propos', label: 'À propos' },
      { href: '/contact', label: 'Contact' },
      { href: '/sign-in', label: 'Se connecter' },
    ],
  },
  {
    title: 'Légal',
    links: [
      { href: '/legal/mentions-legales', label: 'Mentions légales' },
      { href: '/legal/cgu', label: 'CGU' },
      { href: '/legal/cgv', label: 'CGV' },
      { href: '/legal/confidentialite', label: 'Confidentialité' },
      { href: '/legal/dpa', label: 'Traitement des données' },
    ],
  },
];

export default function PublicFooter() {
  return (
    <footer className="kp-footer">
      <div className="kp-wrap">
        <div className="kp-footer-top">
          <div className="kp-footer-brand">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="kp-logo-ink" src="/logotype_KORDIA.svg" alt="Kordia" width={106} height={28} />
            <p>La gestion administrative de votre gîte, enfin simple. Contrats, signatures, suivi : tout au même endroit.</p>
          </div>
          {COLS.map((col) => (
            <nav key={col.title} aria-label={col.title}>
              <h2>{col.title}</h2>
              <ul>
                {col.links.map((l) => (
                  <li key={l.href}><Link href={l.href}>{l.label}</Link></li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
        <div className="kp-footer-bottom">
          <span>© {new Date().getFullYear()} Kordia. Tous droits réservés.</span>
          <span>Fait avec soin en France</span>
        </div>
      </div>
    </footer>
  );
}
