import { Check, Copy, CreditCard, FileCheck2, FileText, Link2, Mail, Paperclip, RotateCw, ShieldCheck } from 'lucide-react';
import { SIGNATURE } from '@/components/public/signature';

/* Still screens of the product, one per step. Decorative: the text beside
   each one carries the information, so they are hidden from assistive tech. */

function Win({ crumb, children }: { crumb: string; children: React.ReactNode }) {
  return (
    <div className="cm-win" aria-hidden>
      <div className="cm-win-bar"><i /><i /><i /><span>{crumb}</span></div>
      <div className="cm-win-body">{children}</div>
    </div>
  );
}

function Setup() {
  return (
    <Win crumb="Mon hébergement">
      <div className="cm-ident">
        <span className="cm-logo-tile">GL</span>
        <div><strong>Gîte Les Lavandes</strong><small>Chemin des Oliviers, 84400 Apt</small></div>
      </div>
      <div className="cm-rows">
        <div><span>Modèle de contrat</span><b className="cm-chip is-ok"><Check size={11} strokeWidth={3} />Prêt</b></div>
        <div><span>Pièces jointes</span><span className="cm-files"><b><Paperclip size={11} strokeWidth={2.2} />RIB.pdf</b><b><Paperclip size={11} strokeWidth={2.2} />Règlement.pdf</b></span></div>
        <div><span>Options</span><span className="cm-files"><b>Ménage 60 €</b><b>Linge 15 €</b></span></div>
      </div>
      <div className="cm-link">
        <Link2 size={14} strokeWidth={2.2} />
        <span>kordia.fr/book/gite-les-lavandes</span>
        <b><Copy size={12} strokeWidth={2.2} />Copier</b>
      </div>
    </Win>
  );
}

const DAYS = ['L', 'M', 'M', 'J', 'V', 'S', 'D', 'L', 'M', 'M', 'J', 'V', 'S', 'D'];

function Booking() {
  return (
    <Win crumb="Réservations">
      <div className="cm-req">
        <span className="cm-av">MD</span>
        <div><strong>Martin Dupont</strong><small>Via votre lien de réservation · il y a 4 min</small></div>
        <b className="cm-chip is-v">Nouvelle</b>
      </div>
      <div className="cm-plan">
        <div className="cm-plan-days">{DAYS.map((d, i) => <span key={i} className={i >= 5 && i <= 11 ? 'is-in' : ''}>{d}</span>)}</div>
        <div className="cm-plan-track"><i style={{ left: `${(5 / 14) * 100}%`, width: `${(7 / 14) * 100}%` }}>12 → 19 juil.</i></div>
      </div>
      <div className="cm-money">
        <div><small>Loyer</small><strong>1 400 €</strong></div>
        <div><small>Acompte 30 %</small><strong>420 €</strong></div>
        <div><small>Taxe de séjour</small><strong>24,64 €</strong></div>
      </div>
      <div className="cm-btn is-v">Préparer le contrat</div>
    </Win>
  );
}

function Email() {
  return (
    <Win crumb="Boîte de réception · Martin">
      <div className="cm-mail-head">
        <span className="cm-av is-g">GL</span>
        <div><strong>Gîte Les Lavandes</strong><small>Votre contrat de location · 12 → 19 juillet</small></div>
        <em>09:12</em>
      </div>
      <div className="cm-mail-text">
        <p>Bonjour Martin,</p>
        <p>Voici votre contrat pour votre séjour au Gîte Les Lavandes. Vous pouvez le lire et le signer en ligne.</p>
      </div>
      <div className="cm-files is-mail"><b><FileText size={11} strokeWidth={2.2} />Contrat.pdf</b><b><Paperclip size={11} strokeWidth={2.2} />RIB.pdf</b><b><Paperclip size={11} strokeWidth={2.2} />Règlement.pdf</b></div>
      <div className="cm-btn is-v">Lire et signer le contrat</div>
      <div className="cm-note"><RotateCw size={12} strokeWidth={2.2} />Relance automatique si le contrat n’est pas signé</div>
    </Win>
  );
}

function Sign() {
  return (
    <Win crumb="Signature · téléphone de Martin">
      <label className="cm-field-label">Tapez votre nom complet</label>
      <div className="cm-field">Martin Dupont<i /></div>
      <div className="cm-pad">
        <svg viewBox="0 0 172 56" fill="none"><path d={SIGNATURE} stroke="#22213A" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" /></svg>
        <span>Aperçu de la signature apposée sur le contrat</span>
      </div>
      <div className="cm-consent"><span><Check size={10} strokeWidth={3.4} /></span>J’ai lu et j’accepte les conditions du contrat.</div>
      <div className="cm-btn is-g"><Check size={13} strokeWidth={3} />Contrat signé</div>
      <div className="cm-proof"><ShieldCheck size={12} strokeWidth={2.2} />eIDAS · 14:34:07 · IP 82.64.x.x</div>
    </Win>
  );
}

function Deposit() {
  return (
    <Win crumb="Réservation · Martin Dupont">
      <ol className="cm-log">
        <li className="is-done"><span><Mail size={12} strokeWidth={2.2} /></span><div><strong>Contrat envoyé</strong><small>Lun. 09:12</small></div></li>
        <li className="is-done"><span><Check size={12} strokeWidth={3} /></span><div><strong>Signé par Martin</strong><small>Mer. 14:34 · acompte en attente</small></div></li>
        <li className="is-now"><span><CreditCard size={12} strokeWidth={2.2} /></span><div><strong>Acompte reçu · 420 €</strong><small>Vous l’avez coché à réception du virement</small></div></li>
      </ol>
      <div className="cm-pdf">
        <span><FileCheck2 size={15} strokeWidth={2} /></span>
        <div><strong>Contrat signé.pdf</strong><small>Envoyé à Martin, copie pour vous</small></div>
        <b className="cm-chip is-ok">Envoyé</b>
      </div>
    </Win>
  );
}

export default function Screen({ n }: { n: string }) {
  if (n === '01') return <Setup />;
  if (n === '02') return <Booking />;
  if (n === '03') return <Email />;
  if (n === '04') return <Sign />;
  return <Deposit />;
}
