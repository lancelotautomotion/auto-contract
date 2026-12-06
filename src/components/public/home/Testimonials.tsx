import { MoveHorizontal } from 'lucide-react';
import { Reveal, Stagger, StaggerItem } from '../Reveal';

const QUOTES = [
  { tone: 'is-violet is-big', initials: 'HL', name: 'Hervé Loubier', role: '2 gîtes en Dordogne', quote: "J'avais tout en papier, tout sur Word. Kordia m'a permis de professionnaliser en quelques jours. Mes locataires sont bluffés par la signature électronique — ils n'avaient jamais fait ça pour une location de vacances." },
  { tone: '', initials: 'MV', name: 'Marie-Claire V.', role: 'Gîte dans le Luberon', quote: "Avant je passais une heure par contrat. Maintenant c'est 3 minutes. Mes locataires signent le jour même." },
  { tone: 'is-night', initials: 'FB', name: 'François B.', role: '3 gîtes en Bretagne', quote: "La signature électronique change tout. Mes clients signent depuis l'étranger en 30 secondes. Plus besoin de relancer trois fois." },
  { tone: '', initials: 'SL', name: 'Sophie L.', role: "Chambre d'hôtes en Alsace", quote: "Le calendrier avec les statuts m'a changé la vie. Je vois tout d'un coup d'œil, plus aucun flou sur mes réservations." },
  { tone: '', initials: 'JM', name: 'Jean-Luc M.', role: 'Gîte dans les Vosges', quote: "Les relances automatiques quand un locataire n'a pas signé, c'est un vrai gain de temps. Je n'ai plus à courir après personne." },
  { tone: '', initials: 'CD', name: 'Caroline D.', role: '2 chalets en Savoie', quote: "L'archivage est parfait. Tous mes contrats en un seul endroit, téléchargeables à tout moment. Mon comptable adore." },
  { tone: 'is-night is-big', initials: 'PR', name: 'Pierre-Antoine R.', role: 'Gîte rural en Normandie', quote: "J'ai testé pendant les 30 jours gratuits et j'ai tout de suite vu la différence. Le passage à l'abonnement était une évidence. Kordia me fait gagner des heures chaque semaine et mes contrats ont enfin un aspect professionnel." },
];

export default function Testimonials() {
  return (
    <section className="kp-section" id="temoignages" aria-labelledby="quotes-title" style={{ paddingTop: 0 }}>
      <div className="kp-wrap">
        <Reveal className="kp-head">
          <p className="kp-eyebrow is-g">Témoignages</p>
          <h2 id="quotes-title" className="kp-h2">Ce qu&apos;en disent <span className="kp-g">nos gérants.</span></h2>
          <p className="kp-lead">Des propriétaires de gîtes partout en France qui ont repris le contrôle de leurs locations.</p>
        </Reveal>
        <Stagger className="kp-quotes" gap={0.06}>
          {QUOTES.map((q) => (
            <StaggerItem key={q.name} as="figure" className={`kp-quote ${q.tone}`}>
              <blockquote>« {q.quote} »</blockquote>
              <figcaption>
                <span className="kp-quote-av" aria-hidden>{q.initials}</span>
                <span>
                  <span className="kp-quote-name">{q.name}</span>
                  <span className="kp-quote-role">{q.role}</span>
                </span>
              </figcaption>
            </StaggerItem>
          ))}
        </Stagger>
        <p className="kp-swipe-hint" aria-hidden><MoveHorizontal size={15} strokeWidth={1.8} /> Faites glisser pour lire la suite</p>
      </div>
    </section>
  );
}
