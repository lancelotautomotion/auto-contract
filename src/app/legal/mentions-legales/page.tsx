import type { Metadata } from "next";
import { LegalPage, Section, InfoTable } from "../_components/LegalPage";
import { EDITOR, HOST, LEGAL_UPDATED } from "../_lib/editor";

export const metadata: Metadata = {
  title: "Mentions légales",
  description: "Mentions légales de Kordia, logiciel de gestion de contrats de location saisonnière.",
};

const SECTIONS = [
  { id: "art1", label: "Éditeur" },
  { id: "art2", label: "Hébergement" },
  { id: "art3", label: "Stockage des données" },
  { id: "art4", label: "Propriété intellectuelle" },
  { id: "art5", label: "Données personnelles et cookies" },
  { id: "art6", label: "Signaler un contenu" },
  { id: "art7", label: "Liens hypertextes" },
  { id: "art8", label: "Contact" },
];

export default function MentionsLegalesPage() {
  return (
    <LegalPage
      tag="Juridique"
      title="Mentions"
      highlight="légales"
      subtitle={<>Informations prévues par l&apos;article 1-1 de la loi n° 2004-575 du 21 juin 2004 pour la confiance dans l&apos;économie numérique (LCEN).</>}
      meta={[`Dernière mise à jour : ${LEGAL_UPDATED}`]}
      sections={SECTIONS}
    >
      <Section n={1} id="art1" title="Éditeur">
        <p>Le site <strong>{EDITOR.site}</strong> et l&apos;application Kordia sont édités par :</p>
        <InfoTable rows={[
          ["Éditeur", EDITOR.legalName],
          ["Statut", EDITOR.status],
          ["Marque", `${EDITOR.brand}, propriété de ${EDITOR.legalName}`],
          ["SIREN", EDITOR.siren],
          ["SIRET", EDITOR.siret],
          ["Adresse", `${EDITOR.address} (${EDITOR.addressNote})`],
          ["Téléphone", <a key="t" href={`tel:${EDITOR.phoneHref}`}>{EDITOR.phone}</a>],
          ["Email", <a key="e" href={`mailto:${EDITOR.email}`}>{EDITOR.email}</a>],
          ["TVA", EDITOR.vat],
          ["Directeur de la publication", EDITOR.name],
        ]} />
      </Section>

      <Section n={2} id="art2" title="Hébergement">
        <p>Le site et l&apos;application sont hébergés par :</p>
        <InfoTable rows={[
          ["Hébergeur", HOST.name],
          ["Adresse", HOST.address],
          ["Contact", <a key="c" href={HOST.contact} target="_blank" rel="noreferrer">vercel.com/contact</a>],
        ]} />
      </Section>

      <Section n={3} id="art3" title="Stockage des données">
        <p>La base de données et les fichiers (documents des hébergements, logos) sont stockés par <strong>Supabase Pte. Ltd.</strong>, 65 Chulia Street #38-02/03, OCBC Centre, Singapour 049513 (<a href="https://supabase.com" target="_blank" rel="noreferrer">supabase.com</a>). Les autres prestataires techniques et le lieu de traitement des données sont listés dans la <a href="/legal/confidentialite#art6">politique de confidentialité</a>.</p>
      </Section>

      <Section n={4} id="art4" title="Propriété intellectuelle">
        <p>Les textes, graphismes, logos, logiciels et la structure du site et de l&apos;application sont protégés par le droit d&apos;auteur. La marque <strong>Kordia</strong> et son logo appartiennent à {EDITOR.legalName}.</p>
        <p>Toute reproduction ou réutilisation, totale ou partielle, sans autorisation écrite préalable est interdite et peut constituer une contrefaçon (articles L.335-2 et suivants du Code de la propriété intellectuelle).</p>
        <p>Les contenus saisis par les utilisateurs (descriptions, photos, modèles de contrat) restent leur propriété.</p>
      </Section>

      <Section n={5} id="art5" title="Données personnelles et cookies">
        <p>Le traitement des données personnelles, vos droits et la liste des cookies sont décrits dans la <a href="/legal/confidentialite">politique de confidentialité</a>. Le site ne dépose aucun cookie publicitaire ni de mesure d&apos;audience.</p>
      </Section>

      <Section n={6} id="art6" title="Signaler un contenu">
        <p>Kordia héberge des contenus publiés par ses utilisateurs, notamment les pages publiques de réservation des hébergements. Pour signaler un contenu que vous estimez illicite, écrivez à <a href={`mailto:${EDITOR.email}?subject=Signalement%20de%20contenu`}>{EDITOR.email}</a> en indiquant l&apos;adresse de la page, le contenu visé, les raisons du signalement et vos coordonnées. Cette adresse est aussi le point de contact unique prévu par le règlement européen sur les services numériques (articles 11 et 12 du règlement (UE) 2022/2065), en français ou en anglais.</p>
      </Section>

      <Section n={7} id="art7" title="Liens hypertextes">
        <p>Le site peut contenir des liens vers des sites tiers, dont l&apos;éditeur ne contrôle pas le contenu. Les liens vers {EDITOR.site} sont libres, à condition de ne pas nuire à l&apos;image de Kordia.</p>
      </Section>

      <Section n={8} id="art8" title="Contact">
        <p>Email : <a href={`mailto:${EDITOR.email}`}>{EDITOR.email}</a> · Téléphone : <a href={`tel:${EDITOR.phoneHref}`}>{EDITOR.phone}</a><br />Courrier : {EDITOR.legalName}, {EDITOR.address}</p>
      </Section>
    </LegalPage>
  );
}
