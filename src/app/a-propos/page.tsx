import type { Metadata } from 'next';
import { CalendarDays, FileCheck2, FileText } from 'lucide-react';
import PublicShell from '@/components/public/PublicShell';
import { Reveal, Stagger, StaggerItem } from '@/components/public/Reveal';
import FinalCta from '@/components/public/home/FinalCta';

export const metadata: Metadata = {
  title: 'À propos',
  description: "L'histoire derrière Kordia : un outil né d'un gîte familial, pour libérer les propriétaires indépendants de la paperasse.",
};

const RESULTS = [
  { icon: FileText, tone: 'is-g', title: 'Contrats auto-générés', desc: 'Le gérant envoie un formulaire en ligne, le contrat se crée en 1 clic et part par email. Personnalisable et conforme loi ALUR.' },
  { icon: FileCheck2, tone: '', title: 'Signature en 30 secondes', desc: 'Le locataire signe depuis son mobile. Sans imprimer, sans scanner, sans compte. 100\u00a0% légal (eIDAS).' },
  { icon: CalendarDays, tone: 'is-g', title: 'Suivi centralisé', desc: 'Calendrier des réservations avec le statut de chaque contrat en temps réel. Fini le flou.' },
];

const VALUES = [
  { title: 'Simplicité', desc: "Pas de formation, pas de complexité. Si c'est pas simple, c'est pas Kordia." },
  { title: 'Transparence', desc: 'Tarifs clairs, pas de frais cachés. Vous savez ce que vous payez.' },
  { title: 'Indépendance', desc: 'On aide les propriétaires à se libérer des plateformes. Vos règles, vos revenus.' },
  { title: 'Proximité', desc: 'Un humain derrière chaque réponse. Pas de ticket perdu. On est là.' },
];

export default function AProposPage() {
  return (
    <PublicShell>
      <section className="kp-page-hero" aria-labelledby="about-title">
        <div className="kp-wrap kp-about-grid">
          <div className="kp-story">
            <p className="kp-eyebrow is-g kp-in" style={{ ['--i' as string]: 0 }}>Notre histoire</p>
            <h1 id="about-title" className="kp-display kp-in" style={{ ['--i' as string]: 1 }}>
              L&apos;histoire derrière <span className="kp-g">Kordia.</span>
            </h1>
            <p className="kp-lead kp-in" style={{ ['--i' as string]: 2 }}>Mes parents tiennent un gîte depuis que je suis gamin. Et depuis tout petit, je leur file un coup de main, surtout sur la paperasse.</p>
            <p className="kp-lead kp-in" style={{ ['--i' as string]: 3 }}>Les contrats de location, c&apos;était toujours la même galère : <strong>une heure sur Word</strong>, des relances pour récupérer la signature, le doute de savoir si tout était bien en règle, et un suivi au cas par cas.</p>
            <p className="kp-lead kp-in" style={{ ['--i' as string]: 4 }}>Alors j&apos;ai fini par leur construire <strong>un outil sur mesure.</strong></p>
          </div>

          <figure className="kp-founder kp-in" style={{ ['--i' as string]: 3 }}>
            <blockquote>
              On méritait tous un outil aussi pro que les grandes plateformes — sans la complexité, ni les commissions.
            </blockquote>
            <figcaption>
              <span className="kp-founder-av" aria-hidden>LL</span>
              <span>
                <span className="kp-founder-name">Lancelot Loubier</span>
                <span className="kp-founder-role">Fondateur de Kordia</span>
              </span>
            </figcaption>
          </figure>
        </div>
      </section>

      <section className="kp-section" aria-labelledby="about-results" style={{ paddingTop: 24 }}>
        <div className="kp-wrap">
          <Reveal className="kp-head">
            <h2 id="about-results" className="kp-h2">Ce que Kordia rend <span className="kp-g">possible.</span></h2>
            <p className="kp-lead">En le faisant pour mes parents, je me suis dit que d&apos;autres gérants vivaient sûrement la même chose. Voici le résultat :</p>
          </Reveal>
          <Stagger className="kp-timeline">
            {RESULTS.map((r) => (
              <StaggerItem key={r.title} className="kp-tl-card">
                <span className={`kp-ico ${r.tone}`}><r.icon size={20} strokeWidth={1.8} /></span>
                <h3>{r.title}</h3>
                <p>{r.desc}</p>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>

      <section className="kp-section" aria-labelledby="about-values" style={{ paddingTop: 0 }}>
        <div className="kp-wrap">
          <Reveal className="kp-head">
            <h2 id="about-values" className="kp-h2">Nos <span className="kp-v">valeurs.</span></h2>
            <p className="kp-lead">Ce qui guide chaque décision produit chez Kordia.</p>
          </Reveal>
          <Stagger className="kp-values">
            {VALUES.map((v, i) => (
              <StaggerItem key={v.title} className="kp-value">
                <span className="kp-value-n">0{i + 1}</span>
                <h3>{v.title}</h3>
                <p>{v.desc}</p>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>

      <FinalCta
        title="Prêt à simplifier votre gestion ?"
        text="Essayez Kordia gratuitement pendant 1 mois. Sans carte bancaire."
        cta="Commencer l’essai gratuit"
      />
    </PublicShell>
  );
}
