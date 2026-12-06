import Link from 'next/link';
import { ArrowRight, Check } from 'lucide-react';
import HeroStage from './HeroStage';

export default function Hero() {
  return (
    <section className="kp-hero" aria-labelledby="hero-title">
      <div className="kp-wrap kp-hero-grid">
        <div className="kp-hero-copy">
          <p className="kp-pill kp-in" style={{ ['--i' as string]: 0 }}>
            <b>30 jours offerts</b> Sans carte bancaire
          </p>
          <h1 id="hero-title" className="kp-display kp-in" style={{ ['--i' as string]: 1 }}>
            Vos contrats de location, <span className="kp-g">générés et signés</span> <span className="kp-v">en 3&nbsp;minutes.</span>
          </h1>
          <p className="kp-lead kp-in" style={{ ['--i' as string]: 2 }}>
            Fini le copier-coller sur Word. Kordia génère le contrat, l&apos;envoie par email et le fait signer en ligne. Le locataire signe en 30 secondes depuis son téléphone, sans créer de compte.
          </p>
          <div className="kp-hero-actions kp-in" style={{ ['--i' as string]: 3 }}>
            <Link className="kp-btn kp-btn-violet kp-btn-lg" href="/sign-up">
              Essayer gratuitement 1 mois <ArrowRight size={18} strokeWidth={2} />
            </Link>
            <Link className="kp-btn kp-btn-ghost kp-btn-lg" href="/comment-ca-marche">
              Voir comment ça marche
            </Link>
          </div>
          <ul className="kp-hero-trust kp-in" style={{ ['--i' as string]: 4 }}>
            <li><Check size={15} strokeWidth={2.4} />Configuré en 5 minutes</li>
            <li><Check size={15} strokeWidth={2.4} />Signature conforme eIDAS</li>
            <li><Check size={15} strokeWidth={2.4} />Résiliable à tout moment</li>
          </ul>
        </div>
        <HeroStage />
      </div>
    </section>
  );
}
