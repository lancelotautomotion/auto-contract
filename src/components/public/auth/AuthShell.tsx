import Link from 'next/link';
import { Check, ChevronLeft } from 'lucide-react';
import { jakartaWithItalic } from '@/lib/fonts';
import '@/styles/public.css';
import '@/styles/auth.css';
import AuthFit from './AuthFit';

type Mode = 'sign-in' | 'sign-up';

/* One calm column, nothing competing with the form: the page frame is the
   homepage hero frame, the form sits straight on its surface. */
export default function AuthShell({ mode, children }: { mode: Mode; children: React.ReactNode }) {
  return (
    <div className={`kp ka ${jakartaWithItalic.className}`}>
      <div className="ka-frame">
        <div className="ka-card">
          <header className="ka-top">
            <Link href="/" className="ka-back"><ChevronLeft size={16} strokeWidth={2} />Accueil</Link>
            <Link href="/" className="ka-logo" aria-label="Kordia, retour à l’accueil">
              <img src="/logotype_KORDIA.svg" alt="Kordia" />
            </Link>
            <span aria-hidden />
          </header>

          <main className="ka-main" id="contenu">
            <h1 className="ka-sr">{mode === 'sign-in' ? 'Se connecter à Kordia' : 'Créer un compte Kordia'}</h1>
            <div className="ka-form kp-in" style={{ ['--i' as string]: 0 }}>
              <nav className="ka-tabs" aria-label="Connexion ou inscription">
                <Link href="/sign-in" className={mode === 'sign-in' ? 'is-on' : ''} aria-current={mode === 'sign-in' ? 'page' : undefined}>Se connecter</Link>
                <Link href="/sign-up" className={mode === 'sign-up' ? 'is-on' : ''} aria-current={mode === 'sign-up' ? 'page' : undefined}>Créer un compte</Link>
              </nav>
              {children}
            </div>
          </main>

          <footer className="ka-foot">
            {mode === 'sign-up' && (
              <ul className="ka-trust">
                <li><Check size={14} strokeWidth={2.4} />1 mois offert</li>
                <li><Check size={14} strokeWidth={2.4} />Sans carte bancaire</li>
                <li><Check size={14} strokeWidth={2.4} />Résiliable à tout moment</li>
              </ul>
            )}
            <p className="ka-legal">
              En continuant, vous acceptez les <Link href="/legal/cgu">conditions d’utilisation</Link> et la <Link href="/legal/confidentialite">politique de confidentialité</Link>.
            </p>
          </footer>
        </div>
        <AuthFit />
      </div>
    </div>
  );
}
