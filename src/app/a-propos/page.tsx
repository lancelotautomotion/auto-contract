import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import PublicShell from '@/components/public/PublicShell';
import { Reveal } from '@/components/public/Reveal';
import FinalCta from '@/components/public/home/FinalCta';
import './a-propos.css';

export const metadata: Metadata = {
  title: 'À propos',
  description: "L'histoire derrière Kordia : un outil né d'un gîte familial, pour libérer les propriétaires indépendants de la paperasse.",
};

const PAINS = [
  'Une heure sur Word pour chaque contrat.',
  'Des relances pour récupérer la signature.',
  'Le doute de savoir si tout était bien en règle.',
  'Un suivi au cas par cas, réservation par réservation.',
];

const CHANGES = [
  { before: 'Une heure sur Word', now: 'Le contrat se crée depuis la réservation', detail: 'Le locataire remplit le formulaire en ligne, le contrat est prêt en un clic et part par email.' },
  { before: 'Les relances à la main', now: 'Le locataire signe depuis son téléphone', detail: 'Sans imprimer, sans scanner, sans créer de compte. Si la signature tarde, Kordia relance pour vous.' },
  { before: 'Le doute', now: 'Une signature électronique eIDAS, horodatée', detail: 'Dès que vous marquez l’acompte reçu, le contrat signé part en PDF au locataire et à vous.' },
  { before: 'Le suivi au cas par cas', now: 'Chaque séjour et son statut, au même endroit', detail: 'Envoyé, signé, acompte reçu : le planning vous dit où en est chaque contrat.' },
];

const VALUES = [
  { title: 'Simplicité', desc: "Pas de formation, pas de complexité. Si ce n'est pas simple, ce n'est pas Kordia." },
  { title: 'Transparence', desc: 'Des tarifs clairs, pas de frais cachés. Vous savez ce que vous payez.' },
  { title: 'Indépendance', desc: 'Aider les propriétaires à se libérer des plateformes. Vos règles, vos revenus.' },
  { title: 'Proximité', desc: 'Un humain derrière chaque réponse. Pas de ticket perdu.' },
];

function Founder({ size = 'sm' }: { size?: 'sm' | 'lg' }) {
  return (
    <span className={`ap-founder is-${size}`}>
      <span className="ap-av" aria-hidden>LL</span>
      <span>
        <span className="ap-founder-name">Lancelot Loubier</span>
        <span className="ap-founder-role">Fondateur de Kordia</span>
      </span>
    </span>
  );
}

export default function AProposPage() {
  return (
    <PublicShell>
      <section className="kp-hero ap-hero" aria-labelledby="about-title">
        <div className="kp-hero-frame">
          <div className="kp-hero-card ap-hero-card">
            <h1 id="about-title" className="kp-display kp-in" style={{ ['--i' as string]: 0 }}>
              Kordia est né dans <span className="kp-g">un gîte familial.</span>
            </h1>
            <p className="kp-lead kp-in" style={{ ['--i' as string]: 1 }}>
              Mes parents tiennent un gîte depuis que je suis gamin. Kordia, c&apos;est l&apos;outil que j&apos;ai construit pour leur enlever la paperasse, puis ouvert à tous les gérants indépendants.
            </p>
            <div className="kp-in" style={{ ['--i' as string]: 2 }}><Founder /></div>
          </div>
        </div>
      </section>

      <section className="kp-section" aria-labelledby="about-story">
        <div className="kp-wrap ap-story">
          <Reveal className="ap-story-head">
            <h2 id="about-story" className="kp-h2">La même galère, <span className="kp-v">à chaque location.</span></h2>
          </Reveal>
          <div className="ap-story-body">
            <Reveal>
              <p className="ap-text">Depuis tout petit, je file un coup de main à mes parents, surtout sur la paperasse. Les contrats de location, c&apos;était toujours la même chose :</p>
            </Reveal>
            <Reveal>
              <ol className="ap-pains">
                {PAINS.map((p, i) => (
                  <li key={p}><b>0{i + 1}</b>{p}</li>
                ))}
              </ol>
            </Reveal>
            <Reveal>
              <p className="ap-text">Alors j&apos;ai fini par leur construire <strong>un outil sur mesure.</strong> En le faisant, je me suis dit que d&apos;autres gérants vivaient sûrement la même chose.</p>
            </Reveal>
            <Reveal as="figure" className="ap-quote">
              <blockquote>« On méritait tous un outil aussi pro que les grandes plateformes, sans la complexité ni les commissions. »</blockquote>
              <figcaption><Founder /></figcaption>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="kp-section" aria-labelledby="about-change">
        <div className="kp-wrap">
          <Reveal className="kp-head">
            <h2 id="about-change" className="kp-h2">Ce que ça a changé, <span className="kp-g">chez nous d&apos;abord.</span></h2>
            <p className="kp-lead">Chaque galère a trouvé sa réponse dans Kordia.</p>
          </Reveal>
          <ul className="ap-changes">
            {CHANGES.map((c) => (
              <Reveal as="li" key={c.now} className="ap-change">
                <s className="ap-before">{c.before}</s>
                <ArrowRight className="ap-arrow" size={16} strokeWidth={2} aria-hidden />
                <div className="ap-now">
                  <strong>{c.now}</strong>
                  <p>{c.detail}</p>
                </div>
              </Reveal>
            ))}
          </ul>
          <Reveal className="ap-more">
            <Link href="/comment-ca-marche" className="kp-btn kp-btn-ghost">Voir comment ça marche <ArrowRight size={16} strokeWidth={2} /></Link>
          </Reveal>
        </div>
      </section>

      <section className="kp-section" aria-labelledby="about-values">
        <div className="kp-wrap">
          <Reveal className="kp-head">
            <h2 id="about-values" className="kp-h2">Ce qui guide <span className="kp-v">chaque décision.</span></h2>
          </Reveal>
          <ol className="ap-values">
            {VALUES.map((v, i) => (
              <Reveal as="li" key={v.title} className="ap-value" delay={i * 0.05}>
                <b>0{i + 1}</b>
                <h3>{v.title}</h3>
                <p>{v.desc}</p>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      <section className="kp-section" aria-labelledby="about-human">
        <div className="kp-wrap">
          <Reveal className="ap-human">
            <span className="ap-av is-lg" aria-hidden>LL</span>
            <h2 id="about-human">Une question, une idée ? <span>C&apos;est moi qui vous réponds.</span></h2>
            <p>Kordia est un outil indépendant. Pas de centre d&apos;appels, pas de robot : vous écrivez, un humain vous lit.</p>
            <Link href="/contact" className="kp-btn kp-btn-ghost">Nous écrire <ArrowRight size={16} strokeWidth={2} /></Link>
          </Reveal>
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
