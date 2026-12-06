import { Check, Copy, FileText } from 'lucide-react';
import { Stagger, StaggerItem, Reveal } from '../Reveal';

export default function Bento() {
  return (
    <section className="kp-section" aria-labelledby="bento-title" style={{ paddingTop: 0 }}>
      <div className="kp-wrap">
        <Reveal className="kp-head">
          <p className="kp-eyebrow is-v">Et aussi</p>
          <h2 id="bento-title" className="kp-h2">Pensé pour les gîtes, <span className="kp-v">jusqu&apos;au détail.</span></h2>
        </Reveal>
        <Stagger className="kp-bento" gap={0.07}>
          <StaggerItem className="kp-tile is-night is-wide">
            <h3>Vos locataires réservent en direct.</h3>
            <p>Un lien à partager sur votre site, vos réseaux ou par SMS, et aussi pour les demandes reçues par téléphone. La demande arrive dans Kordia, prête à devenir un contrat.</p>
            <div className="kp-tile-vis">
              <div className="kp-url" aria-hidden>
                <code>kordia.fr/book/les-lavandes</code>
                <span className="kp-url-copy">
                  <span><Copy size={13} strokeWidth={2.2} /> Copier</span>
                  <span><Check size={13} strokeWidth={2.6} /> Copié</span>
                </span>
              </div>
            </div>
          </StaggerItem>

          <StaggerItem className="kp-tile">
            <h3>Des emails à votre nom.</h3>
            <p>Les emails aux locataires partent au nom de votre gîte, avec votre logo. Kordia reste discret.</p>
            <div className="kp-tile-vis">
              <div className="kp-mail" aria-hidden>
                <b>Gîte Les Lavandes</b>
                <span>Votre contrat de location · 12 → 19 juillet</span>
              </div>
            </div>
          </StaggerItem>

          <StaggerItem className="kp-tile">
            <h3>Chambres d&apos;hôtes comprises.</h3>
            <p>Réservation par chambre et gestion de la demi-pension avec l&apos;offre Maison d&apos;Hôtes.</p>
            <div className="kp-tile-vis">
              <div className="kp-rooms" aria-hidden>
                <span className="kp-room"><i style={{ background: '#689D71' }} />Chambre Olivier</span>
                <span className="kp-room"><i style={{ background: '#7F77DD' }} />Chambre Lavande</span>
                <span className="kp-room"><i style={{ background: '#E0A82E' }} />Suite Thym</span>
              </div>
            </div>
          </StaggerItem>

          <StaggerItem className="kp-tile">
            <h3>Fini le double booking.</h3>
            <p>Collez vos liens iCal Airbnb et Booking : les dates déjà prises sont bloquées dans votre planning.</p>
            <div className="kp-tile-vis">
              <div className="kp-sync" aria-hidden>
                <span className="kp-sync-src">Airbnb</span>
                <span className="kp-sync-line" />
                <span className="kp-sync-src" style={{ background: 'var(--p-violet-tint)', color: 'var(--p-violet-ink)' }}>Kordia</span>
                <span className="kp-sync-line" />
                <span className="kp-sync-src">Booking</span>
              </div>
            </div>
          </StaggerItem>

          <StaggerItem className="kp-tile is-night">
            <h3>Tout est archivé.</h3>
            <p>Chaque contrat signé est conservé en PDF, téléchargeable à tout moment. Votre comptable vous remerciera.</p>
            <div className="kp-tile-vis">
              <div className="kp-files" aria-hidden>
                {['Contrat_Dupont_juillet.pdf', 'Contrat_Bernard_juin.pdf', 'Contrat_Leroy_mai.pdf'].map((f) => (
                  <span key={f} className="kp-file"><FileText size={15} strokeWidth={1.8} />{f}</span>
                ))}
              </div>
            </div>
          </StaggerItem>
        </Stagger>
      </div>
    </section>
  );
}
