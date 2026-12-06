import type { Metadata } from "next";
import { LegalPage, Section, Callout, Dashes, InfoTable } from "../_components/LegalPage";
import { EDITOR, LEGAL_UPDATED } from "../_lib/editor";

export const metadata: Metadata = {
  title: "Conditions générales de vente",
  description: "Conditions de l'abonnement Kordia : offres, prix, paiement, résiliation.",
};

const SECTIONS = [
  { id: "art1", label: "Objet" },
  { id: "art2", label: "Prestataire" },
  { id: "art3", label: "Clients professionnels" },
  { id: "art4", label: "Essai gratuit" },
  { id: "art5", label: "Offres et prix" },
  { id: "art6", label: "Souscription et paiement" },
  { id: "art7", label: "Retard de paiement" },
  { id: "art8", label: "Durée et résiliation" },
  { id: "art9", label: "Changement de prix" },
  { id: "art10", label: "Rétractation" },
  { id: "art11", label: "Support et responsabilité" },
  { id: "art12", label: "Droit applicable et litiges" },
];

export default function CGVPage() {
  return (
    <LegalPage
      tag="Juridique"
      title="Conditions générales"
      highlight="de vente"
      subtitle="Les conditions de l'abonnement Kordia. Essai gratuit 30 jours, sans carte bancaire et sans engagement."
      meta={[`Version en vigueur : ${LEGAL_UPDATED}`]}
      sections={SECTIONS}
    >
      <Callout green>
        <strong>En résumé :</strong>{" "}offre Essentiel à 10 €/mois pour 1 hébergement, 20 €/mois de 2 à 5 hébergements ; offre Maison d&apos;Hôtes à 20 €/mois. TVA non applicable. 30 jours d&apos;essai gratuit, puis abonnement mensuel sans engagement, résiliable à tout moment.
      </Callout>

      <Section n={1} id="art1" title="Objet">
        <p>Les présentes conditions générales de vente (« CGV ») s&apos;appliquent à tout abonnement payant à Kordia. Elles complètent les <a href="/legal/cgu">conditions générales d&apos;utilisation</a> (« CGU ») et prévalent sur elles pour le prix, le paiement et la durée de l&apos;abonnement. Elles sont acceptées lors de la souscription.</p>
      </Section>

      <Section n={2} id="art2" title="Prestataire">
        <InfoTable rows={[
          ["Prestataire", EDITOR.legalName],
          ["Statut", EDITOR.status],
          ["SIREN", EDITOR.siren],
          ["SIRET", EDITOR.siret],
          ["Adresse", EDITOR.address],
          ["Téléphone", EDITOR.phone],
          ["Email", <a key="e" href={`mailto:${EDITOR.email}`}>{EDITOR.email}</a>],
          ["TVA", EDITOR.vat],
        ]} />
      </Section>

      <Section n={3} id="art3" title="Clients professionnels">
        <p>Kordia est vendu exclusivement à des professionnels. Au moment de souscrire, le client déclare agir pour les besoins de son activité de location d&apos;hébergements ; cette déclaration est enregistrée avec la date de souscription. Les règles du Code de la consommation propres aux consommateurs (droit de rétractation, médiation de la consommation) ne s&apos;appliquent donc pas à l&apos;abonnement. Toute personne qui n&apos;agit pas à titre professionnel ne doit pas souscrire.</p>
      </Section>

      <Section n={4} id="art4" title="Essai gratuit">
        <Dashes items={[
          "Tout nouveau compte bénéficie de 30 jours d'essai gratuit à compter de l'inscription, avec toutes les fonctionnalités de son offre.",
          "Aucune carte bancaire n'est demandée ; l'essai ne se transforme jamais automatiquement en abonnement payant.",
          "Des emails rappellent la fin de l'essai 15 jours, 5 jours et 1 jour avant, puis le jour même.",
          "À la fin de l'essai sans souscription, l'accès est limité aux archives et aux paramètres. Les données sont supprimées 60 jours après la fin de l'essai, après un email d'avertissement (CGU, article 13).",
        ]} />
      </Section>

      <Section n={5} id="art5" title="Offres et prix">
        <Dashes items={[
          <><strong>Essentiel</strong> (gîtes et locations entières) : 10 €/mois pour 1 hébergement, 20 €/mois de 2 à 5 hébergements gérés depuis le même compte. Le prix suit automatiquement le nombre d&apos;hébergements actifs.</>,
          <><strong>Maison d&apos;Hôtes</strong> : 20 €/mois, jusqu&apos;à 5 chambres sur un même site.</>,
          <><strong>Kordia Étape</strong> (gîtes d&apos;étape, dortoirs) : prochainement, au prix indicatif de 25 €/mois, qui sera confirmé à l&apos;ouverture.</>,
        ]} />
        <p>Prix nets, en euros. <strong>{EDITOR.vat}</strong> : aucune TVA n&apos;est ajoutée. Si l&apos;éditeur devient redevable de la TVA, les clients en sont informés au moins 30 jours à l&apos;avance (article 9). Les codes promotionnels s&apos;appliquent selon les conditions indiquées lors de leur diffusion.</p>
      </Section>

      <Section n={6} id="art6" title="Souscription et paiement">
        <p>La souscription se fait depuis la page Abonnement de l&apos;application. Le paiement est traité par <strong>Stripe</strong> sur sa page sécurisée, par carte bancaire ou par l&apos;un des autres moyens qu&apos;elle propose. Kordia n&apos;a jamais accès aux numéros de carte.</p>
        <p>L&apos;abonnement est payable d&apos;avance, chaque mois à la date anniversaire de la souscription. Les factures sont disponibles dans <strong>Paramètres → Gérer l&apos;abonnement</strong> et envoyées par email.</p>
      </Section>

      <Section n={7} id="art7" title="Retard de paiement">
        <p>Si un paiement échoue, Stripe procède à de nouvelles tentatives et le client est prévenu par email. Faute de régularisation, l&apos;abonnement prend fin et l&apos;accès est limité comme à la fin d&apos;un abonnement (article 8).</p>
        <p>Conformément à l&apos;article L.441-10 du Code de commerce, toute somme impayée à l&apos;échéance porte de plein droit des pénalités de retard au taux d&apos;intérêt appliqué par la Banque centrale européenne à son opération de refinancement la plus récente, majoré de 10 points, ainsi qu&apos;une indemnité forfaitaire de 40 € pour frais de recouvrement.</p>
      </Section>

      <Section n={8} id="art8" title="Durée et résiliation">
        <Dashes items={[
          "Abonnement mensuel, renouvelé automatiquement chaque mois, sans durée minimale.",
          <>Résiliation à tout moment depuis <strong>Paramètres → Gérer l&apos;abonnement</strong> : elle prend effet à la fin du mois déjà payé, sans autre frais.</>,
          "Le mois commencé n'est pas remboursé au prorata.",
          "À la fin de l'abonnement, l'accès est limité aux archives et aux paramètres ; les données sont supprimées 60 jours après, après un email d'avertissement (CGU, article 13).",
        ]} />
      </Section>

      <Section n={9} id="art9" title="Changement de prix">
        <p>Tout changement de prix est annoncé par email au moins 30 jours avant de s&apos;appliquer. Le client qui le refuse peut résilier avant cette date ; à défaut, le nouveau prix s&apos;applique à l&apos;échéance suivante.</p>
      </Section>

      <Section n={10} id="art10" title="Rétractation">
        <p>L&apos;abonnement étant réservé aux professionnels, il n&apos;ouvre pas de droit de rétractation. À titre commercial, Kordia étudie toute demande de remboursement envoyée à <a href={`mailto:${EDITOR.email}`}>{EDITOR.email}</a> dans les 7 jours suivant la première souscription, sans obligation de l&apos;accepter.</p>
      </Section>

      <Section n={11} id="art11" title="Support et responsabilité">
        <p>Le support répond par email, en général sous 48 heures ouvrées. Les engagements de Kordia sur la disponibilité du service et sa responsabilité sont ceux des articles 10 et 11 des <a href="/legal/cgu">CGU</a>.</p>
      </Section>

      <Section n={12} id="art12" title="Droit applicable et litiges">
        <p>Les CGV sont soumises au droit français. En cas de litige, les parties cherchent d&apos;abord une solution amiable : écrivez à <a href={`mailto:${EDITOR.email}`}>{EDITOR.email}</a>. À défaut d&apos;accord dans un délai de 30 jours, le litige est porté devant la juridiction compétente selon les règles de droit commun.</p>
      </Section>
    </LegalPage>
  );
}
