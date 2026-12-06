import Link from 'next/link';
import { ArrowRight, Check } from 'lucide-react';
import HeroScene from './HeroScene';

const CLAUSES = 'ARTICLE 1 — DÉSIGNATION · Gîte Les Lavandes, 6 personnes · ARTICLE 2 — DURÉE · du 12/07 16:00 au 19/07 10:00 · ARTICLE 3 — LOYER · 1 400,00 € TTC · ARTICLE 4 — ACOMPTE · 420,00 € à la signature · ARTICLE 5 — DÉPÔT DE GARANTIE · 400,00 € · ARTICLE 6 — TAXE DE SÉJOUR · 0,88 €/nuit/adulte · SIGNÉ ÉLECTRONIQUEMENT · eIDAS UE 910/2014 · HORODATAGE 14:32:07 · ';

const KINDS = ['gîtes', "chambres d'hôtes", 'mas', 'chalets', 'meublés de tourisme', 'longères', 'gîtes de groupe', 'cabanes', 'maisons de vacances', 'gîtes d’étape'];

export default function Hero() {
  return (
    <section className="kp-hero" aria-labelledby="hero-title">
      <div className="kp-hero-frame">
        <div className="kp-hero-card">
          <div className="kp-hero-clauses" aria-hidden>{CLAUSES.repeat(14)}</div>
          <HeroScene />
          <div className="kp-hero-center">
            <p className="kp-hero-kicker kp-in" style={{ ['--i' as string]: 0 }}>{'// Contrats de location saisonnière'}</p>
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
              <li><Check size={15} strokeWidth={2.4} />Sans carte bancaire</li>
              <li><Check size={15} strokeWidth={2.4} />Signature conforme eIDAS</li>
              <li><Check size={15} strokeWidth={2.4} />Résiliable à tout moment</li>
            </ul>
          </div>
          <div className="kp-kinds">
            <p className="kp-sr">Kordia est pensé pour les gîtes, chambres d&apos;hôtes, mas, chalets, meublés de tourisme et tous les hébergements saisonniers.</p>
            <span className="kp-kinds-label">Pour les</span>
            <div className="kp-kinds-track" aria-hidden>
              <ul className="kp-kinds-row">
                {[...KINDS, ...KINDS].map((k, i) => <li key={i}>{k}</li>)}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
