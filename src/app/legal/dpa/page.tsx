import type { Metadata } from "next";
import { LegalPage, Section, DataTable, Dashes } from "../_components/LegalPage";
import { EDITOR, LEGAL_UPDATED } from "../_lib/editor";

export const metadata: Metadata = {
  title: "Accord de traitement des données",
  description: "Accord de sous-traitance (article 28 du RGPD) entre Kordia et les gérants qui l'utilisent pour traiter les données de leurs voyageurs.",
};

const SECTIONS = [
  { id: "art1", label: "Parties et objet" },
  { id: "art2", label: "Description du traitement" },
  { id: "art3", label: "Instructions" },
  { id: "art4", label: "Confidentialité" },
  { id: "art5", label: "Sécurité" },
  { id: "art6", label: "Sous-traitants ultérieurs" },
  { id: "art7", label: "Assistance" },
  { id: "art8", label: "Violation de données" },
  { id: "art9", label: "Fin du traitement" },
  { id: "art10", label: "Audits" },
  { id: "art11", label: "Obligations du gérant" },
];

const g = "green" as const;

export default function DpaPage() {
  return (
    <LegalPage
      tag="Protection des données"
      accent={g}
      title="Accord de traitement"
      highlight="des données"
      subtitle="Le contrat de sous-traitance prévu par l'article 28 du RGPD, pour les données de vos voyageurs. Il fait partie des CGU et s'applique dès la création de votre compte."
      meta={[`Dernière mise à jour : ${LEGAL_UPDATED}`]}
      sections={SECTIONS}
    >
      <Section n={1} id="art1" title="Parties et objet" accent={g}>
        <p>Le présent accord est conclu entre l&apos;Utilisateur de Kordia (le « gérant »), <strong>responsable du traitement</strong>, et {EDITOR.legalName}, {EDITOR.address}, éditeur de Kordia, <strong>sous-traitant</strong>. Il précise comment Kordia traite, pour le compte du gérant, les données personnelles de ses voyageurs. Il est accepté avec les <a href="/legal/cgu">CGU</a> et dure aussi longtemps que le compte du gérant.</p>
      </Section>

      <Section n={2} id="art2" title="Description du traitement" accent={g}>
        <DataTable head={["Élément", "Description"]} rows={[
          ["Objet et finalités", "Recevoir les demandes de réservation, générer, envoyer, faire signer et archiver les contrats de location, relancer les voyageurs, suivre les acomptes, afficher le planning"],
          ["Opérations", "Collecte via la page de réservation, enregistrement, consultation, génération de documents, envoi d'emails, conservation, suppression"],
          ["Personnes concernées", "Voyageurs et clients du gérant"],
          ["Données", "Identité, email, téléphone, adresse postale, dates et composition du séjour, options et repas, montants, notes, motif de refus, données de signature (nom saisi, date et heure, adresse IP)"],
          ["Données sensibles", "Allergies ou régimes alimentaires éventuellement saisis par le gérant, avec l'accord exprès du voyageur"],
          ["Durée", "Pendant la durée du compte, puis suppression selon l'article 9"],
        ]} />
      </Section>

      <Section n={3} id="art3" title="Instructions" accent={g}>
        <p>Kordia ne traite les données que sur instruction documentée du gérant. Ces instructions sont constituées des CGU, du présent accord et des actions du gérant dans l&apos;application (créer, modifier, envoyer, supprimer). Kordia n&apos;utilise pas ces données pour son propre compte, ne les vend pas et ne s&apos;en sert pas pour de la prospection. Si une instruction lui paraît contraire au RGPD, il en informe le gérant.</p>
      </Section>

      <Section n={4} id="art4" title="Confidentialité" accent={g}>
        <p>Seul l&apos;éditeur a accès aux données de production, uniquement lorsque c&apos;est nécessaire (support demandé par le gérant, correction d&apos;un incident, obligation légale). Il est tenu à la confidentialité.</p>
      </Section>

      <Section n={5} id="art5" title="Sécurité" accent={g}>
        <p>Kordia met en œuvre des mesures adaptées au risque (article 32 du RGPD) : chiffrement des échanges (HTTPS), base de données chiffrée au repos par l&apos;hébergeur, authentification déléguée à un prestataire spécialisé, liens de signature uniques à durée limitée, cloisonnement des données par compte, sauvegardes de l&apos;hébergeur de données. Kordia améliore ces mesures dans le temps et en informe le gérant en cas de changement significatif.</p>
      </Section>

      <Section n={6} id="art6" title="Sous-traitants ultérieurs" accent={g}>
        <p>Le gérant autorise Kordia à recourir aux prestataires suivants, liés à Kordia par des engagements de protection des données au moins équivalents :</p>
        <DataTable head={["Prestataire", "Rôle", "Lieu et garantie"]} rows={[
          ["Vercel Inc.", "Hébergement de l'application", "États-Unis, Data Privacy Framework"],
          ["Supabase Pte. Ltd.", "Base de données et fichiers", "Union européenne"],
          ["Resend, Inc.", "Envoi des emails aux voyageurs", "États-Unis, Data Privacy Framework"],
          ["Functional Software, Inc. (Sentry)", "Rapports d'erreur, textes masqués", "États-Unis, Data Privacy Framework"],
        ]} />
        <p>Kordia informe le gérant par email au moins 30 jours avant d&apos;ajouter ou de remplacer un sous-traitant ultérieur. Le gérant peut s&apos;y opposer pour un motif légitime ; à défaut d&apos;accord, il peut résilier sans frais.</p>
      </Section>

      <Section n={7} id="art7" title="Assistance" accent={g}>
        <p>Kordia aide le gérant à répondre aux demandes des voyageurs (accès, rectification, effacement…) : le gérant peut modifier ou supprimer une réservation depuis l&apos;application, et Kordia lui transmet sans délai toute demande qu&apos;il reçoit directement. Kordia fournit aussi les informations utiles à une analyse d&apos;impact ou à une consultation de la CNIL, si le gérant en a besoin.</p>
      </Section>

      <Section n={8} id="art8" title="Violation de données" accent={g}>
        <p>Kordia notifie au gérant toute violation de données le concernant dans les meilleurs délais, et au plus tard 48 heures après en avoir eu connaissance, avec les informations disponibles (nature, données et personnes concernées, conséquences probables, mesures prises), pour lui permettre de notifier la CNIL et, si nécessaire, les voyageurs.</p>
      </Section>

      <Section n={9} id="art9" title="Fin du traitement" accent={g}>
        <p>Pendant toute la durée du compte, le gérant peut télécharger ses contrats depuis ses archives. Lorsque le compte est supprimé par le gérant, les données sont effacées immédiatement. À la fin de l&apos;essai sans abonnement ou de l&apos;abonnement, elles sont effacées 60 jours après, avec un email d&apos;avertissement envoyé 30 jours après la fin (CGU, article 13). Kordia ne conserve aucune copie, sauf obligation légale.</p>
      </Section>

      <Section n={10} id="art10" title="Audits" accent={g}>
        <p>Kordia met à disposition du gérant, sur demande à <a href={`mailto:${EDITOR.email}`}>{EDITOR.email}</a>, les informations nécessaires pour démontrer le respect du présent accord. Un audit sur place, à la charge du gérant, peut être organisé avec un préavis de 30 jours, au plus une fois par an sauf violation de données.</p>
      </Section>

      <Section n={11} id="art11" title="Obligations du gérant" accent={g}>
        <Dashes items={[
          "informer ses voyageurs du traitement de leurs données (article 13 du RGPD), par exemple dans son contrat ou sur sa page de réservation ;",
          "ne saisir que les données nécessaires, et une allergie ou un régime seulement avec l'accord exprès du voyageur ;",
          "fixer la durée de conservation de ses contrats et télécharger ceux qu'il veut garder avant la suppression de son compte ;",
          "répondre aux demandes de ses voyageurs, avec l'aide de Kordia.",
        ]} />
      </Section>
    </LegalPage>
  );
}
