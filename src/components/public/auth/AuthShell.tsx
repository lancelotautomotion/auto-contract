import Link from 'next/link';
import { Check, ChevronLeft, FileCheck2, ShieldCheck } from 'lucide-react';
import { jakartaWithItalic } from '@/lib/fonts';
import { SIGNATURE } from '../signature';
import '@/styles/public.css';
import '@/styles/auth.css';

type Mode = 'sign-in' | 'sign-up';

const COPY: Record<Mode, { kicker: string; title: React.ReactNode; lead: string }> = {
  'sign-in': {
    kicker: '// Espace gérant',
    title: <>Content de vous <span className="kp-v">revoir.</span></>,
    lead: 'Vos réservations, contrats et acomptes vous attendent exactement où vous les avez laissés.',
  },
  'sign-up': {
    kicker: '// 1 mois offert',
    title: <>Votre premier contrat signé, <span className="kp-g">aujourd’hui.</span></>,
    lead: 'Créez votre compte, renseignez votre gîte, envoyez un contrat. Le locataire signe depuis son téléphone.',
  },
};

/** A signed contract, as the host sees it in Kordia: the promise of the product, shown still. */
function Receipt() {
  return (
    <figure className="ka-receipt" aria-hidden>
      <div className="ka-receipt-head">
        <span className="ka-receipt-ico"><FileCheck2 size={16} strokeWidth={2} /></span>
        <div><strong>Contrat de location</strong><small>Gîte Les Lavandes</small></div>
        <span className="ka-chip">Signé</span>
      </div>
      <dl className="ka-receipt-rows">
        <div><dt>Locataire</dt><dd>Martin Dupont</dd></div>
        <div><dt>Séjour</dt><dd>12 → 19 juillet</dd></div>
        <div><dt>Acompte</dt><dd className="is-ok"><Check size={12} strokeWidth={3} />420 € reçu</dd></div>
      </dl>
      <div className="ka-receipt-sign">
        <svg viewBox="0 0 172 56" fill="none"><path d={SIGNATURE} stroke="#22213A" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" /></svg>
        <span>Lu et approuvé · Martin Dupont</span>
      </div>
      <figcaption><ShieldCheck size={12} strokeWidth={2.2} />Signature eIDAS · horodatée 14:34:07</figcaption>
    </figure>
  );
}

export default function AuthShell({ mode, children }: { mode: Mode; children: React.ReactNode }) {
  const c = COPY[mode];
  return (
    <div className={`kp ka ${jakartaWithItalic.className}`}>
      <div className="ka-layout">
        <aside className="ka-side">
          <Link href="/" className="ka-logo" aria-label="Kordia, retour à l’accueil">
            <img src="/logotype_KORDIA.svg" alt="Kordia" />
          </Link>
          <div className="ka-side-body">
            <p className="kp-hero-kicker kp-in" style={{ ['--i' as string]: 0 }}>{c.kicker}</p>
            <p className="ka-title kp-in" style={{ ['--i' as string]: 1 }}>{c.title}</p>
            <p className="ka-lead kp-in" style={{ ['--i' as string]: 2 }}>{c.lead}</p>
            <div className="kp-in" style={{ ['--i' as string]: 3 }}><Receipt /></div>
          </div>
          <ul className="ka-trust">
            <li><Check size={14} strokeWidth={2.4} />Sans carte bancaire</li>
            <li><Check size={14} strokeWidth={2.4} />Signature conforme eIDAS</li>
            <li><Check size={14} strokeWidth={2.4} />Résiliable à tout moment</li>
          </ul>
        </aside>

        <main className="ka-main" id="contenu">
          <div className="ka-top">
            <Link href="/" className="ka-back"><ChevronLeft size={16} strokeWidth={2} />Accueil</Link>
            <Link href="/" className="ka-logo-m" aria-label="Kordia, retour à l’accueil">
              <img src="/logotype_KORDIA.svg" alt="Kordia" />
            </Link>
          </div>

          <div className="ka-form">
            <nav className="ka-tabs" aria-label="Connexion ou inscription">
              <Link href="/sign-in" className={mode === 'sign-in' ? 'is-on' : ''} aria-current={mode === 'sign-in' ? 'page' : undefined}>Se connecter</Link>
              <Link href="/sign-up" className={mode === 'sign-up' ? 'is-on' : ''} aria-current={mode === 'sign-up' ? 'page' : undefined}>Créer un compte</Link>
            </nav>
            {children}
          </div>

          <p className="ka-legal">
            En continuant, vous acceptez les <Link href="/legal/cgu">conditions d’utilisation</Link> et la <Link href="/legal/confidentialite">politique de confidentialité</Link>.
          </p>
        </main>
      </div>
    </div>
  );
}
