import type { Metadata } from "next";
import { LegalPage, Section, DataTable, Callout, Dashes } from "../_components/LegalPage";
import { EDITOR, LEGAL_UPDATED } from "../_lib/editor";

export const metadata: Metadata = {
  title: "Politique de confidentialité",
  description: "Comment Kordia collecte, utilise et protège les données personnelles des gérants et des voyageurs. RGPD.",
};

const SECTIONS = [
  { id: "art1", label: "Qui est responsable" },
  { id: "art2", label: "Données traitées" },
  { id: "art3", label: "Finalités et bases légales" },
  { id: "art4", label: "Durées de conservation" },
  { id: "art5", label: "Sécurité" },
  { id: "art6", label: "Prestataires" },
  { id: "art7", label: "Transferts hors UE" },
  { id: "art8", label: "Vos droits" },
  { id: "art9", label: "Cookies" },
  { id: "art10", label: "Modifications" },
  { id: "art11", label: "Contact" },
];

const g = "green" as const;

export default function ConfidentialitePage() {
  return (
    <LegalPage
      tag="Protection des données"
      accent={g}
      title="Politique de"
      highlight="confidentialité"
      subtitle="Ce que Kordia collecte, pourquoi, combien de temps, avec qui, et comment exercer vos droits. Pour les gérants d'hébergement comme pour leurs voyageurs."
      meta={[`Dernière mise à jour : ${LEGAL_UPDATED}`, "Lecture : 8 min"]}
      sections={SECTIONS}
    >
      <Section n={1} id="art1" title="Qui est responsable" accent={g}>
        <p>Kordia est édité par <strong>{EDITOR.legalName}</strong>, {EDITOR.address}, <a href={`mailto:${EDITOR.email}`}>{EDITOR.email}</a>. Selon les données, Kordia n&apos;a pas le même rôle :</p>
        <Dashes items={[
          <><strong>Responsable du traitement</strong> pour les données des gérants (compte, abonnement, facturation, support) et des visiteurs du site (formulaire de contact).</>,
          <><strong>Sous-traitant</strong> pour les données des voyageurs (réservations, contrats, signatures). Le responsable est alors le gérant de l&apos;hébergement, qui utilise Kordia pour gérer ses locations. Kordia ne traite ces données que sur ses instructions, dans le cadre de l&apos;<a href="/legal/dpa">accord de traitement des données</a>.</>,
        ]} />
        <Callout green>
          <strong>Vous êtes voyageur ?</strong> Pour toute question sur vos données ou pour exercer vos droits, adressez-vous d&apos;abord au gérant de l&apos;hébergement, dont les coordonnées figurent sur votre contrat. Kordia l&apos;aidera à vous répondre. Vous pouvez aussi écrire à <a href={`mailto:${EDITOR.email}`}>{EDITOR.email}</a> : nous transmettrons votre demande.
        </Callout>
      </Section>

      <Section n={2} id="art2" title="Données traitées" accent={g}>
        <h3>Gérants (utilisateurs de Kordia)</h3>
        <DataTable head={["Catégorie", "Détail"]} rows={[
          [<strong key="a">Compte</strong>, "Email, nom, mot de passe ou connexion Google (gérés par Clerk)"],
          [<strong key="b">Hébergements</strong>, "Nom, adresse, email et téléphone de l'établissement, logo, tarifs, options, modèles de contrat, médiateur, liens iCal"],
          [<strong key="c">Documents</strong>, "Fichiers joints aux emails envoyés aux voyageurs (RIB, règlement intérieur…)"],
          [<strong key="d">Abonnement</strong>, "Offre, statut, historique de paiement. Les données de carte bancaire sont saisies et conservées par Stripe ; Kordia ne les voit jamais."],
          [<strong key="e">Usage</strong>, "Préférences d'affichage, progression du guide de démarrage, rapports d'erreur techniques"],
        ]} />

        <h3>Voyageurs (clients des gérants)</h3>
        <DataTable head={["Catégorie", "Détail", "Source"]} rows={[
          [<strong key="a">Identité et contact</strong>, "Nom, prénom, email, téléphone, adresse postale", "Formulaire de réservation ou saisie du gérant"],
          [<strong key="b">Séjour</strong>, "Dates, hébergement ou chambres, nombre de voyageurs et d'adultes, options, repas, montants, notes du gérant, motif d'un éventuel refus", "Formulaire ou gérant"],
          [<strong key="c">Préférences de repas</strong>, "Régimes ou allergies signalés pour les repas (maisons d'hôtes)", "Gérant, avec l'accord du voyageur"],
          [<strong key="d">Signature</strong>, "Nom saisi, date et heure, adresse IP, statut du lien de signature envoyé par email", "Collecte automatique à la signature"],
        ]} />
        <p>Une allergie peut révéler une information de santé. Le gérant ne la saisit qu&apos;avec l&apos;accord exprès du voyageur, et seulement pour le service des repas. Kordia ne collecte aucune donnée bancaire des voyageurs : l&apos;acompte est réglé directement au gérant.</p>

        <h3>Visiteurs du site</h3>
        <p>Formulaire de contact : nom, email, message. Données techniques : adresse IP et navigateur, utilisées pour la sécurité (limitation des abus) et le diagnostic des erreurs.</p>
      </Section>

      <Section n={3} id="art3" title="Finalités et bases légales" accent={g}>
        <DataTable head={["Finalité", "Base légale (RGPD, art. 6)"]} rows={[
          ["Créer et gérer le compte, fournir le service", "Exécution du contrat (6.1.b)"],
          ["Abonnement, paiement, facturation", "Exécution du contrat (6.1.b) et obligation légale comptable (6.1.c)"],
          ["Emails de service (rappels d'essai, avertissement avant suppression, notifications)", "Exécution du contrat (6.1.b)"],
          ["Traiter les réservations, générer et faire signer les contrats pour le compte du gérant", "Base choisie par le gérant, en général l'exécution du contrat de location ou les mesures précontractuelles (6.1.b)"],
          ["Conserver la preuve des signatures", "Intérêt légitime du gérant à prouver le contrat (6.1.f)"],
          ["Préférences de repas pouvant révéler une allergie", "Consentement exprès du voyageur, recueilli par le gérant (art. 9.2.a)"],
          ["Sécurité, prévention des abus, diagnostic des erreurs", "Intérêt légitime de Kordia (6.1.f)"],
          ["Répondre aux messages du formulaire de contact", "Intérêt légitime de Kordia (6.1.f)"],
          ["Nouveautés Kordia par email (gérants)", "Consentement, retirable à tout moment dans les paramètres (6.1.a)"],
        ]} />
        <p>Aucune décision produisant des effets juridiques n&apos;est prise de façon entièrement automatisée.</p>
      </Section>

      <Section n={4} id="art4" title="Durées de conservation" accent={g}>
        <DataTable head={["Données", "Durée"]} rows={[
          ["Compte, hébergements, réservations, contrats, preuves de signature, documents", "Tant que le compte existe. Après la fin de l'essai sans abonnement, ou la fin de l'abonnement : avertissement par email 30 jours après, puis suppression définitive 60 jours après (2 mois)."],
          ["Réservation supprimée par le gérant", "Supprimée immédiatement de la base active"],
          ["Factures et pièces comptables", "10 ans (article L.123-22 du Code de commerce), conservées par Stripe"],
          ["Messages du formulaire de contact", "3 ans après le dernier échange"],
          ["Rapports d'erreur techniques", "90 jours au plus"],
          ["Compteurs anti-abus (adresse IP)", "Quelques minutes, en mémoire"],
        ]} />
        <p>Le gérant reste responsable de la durée pendant laquelle il garde les contrats de ses voyageurs. Il peut les télécharger à tout moment depuis ses archives, et doit le faire avant la suppression de son compte s&apos;il veut les conserver plus longtemps.</p>
      </Section>

      <Section n={5} id="art5" title="Sécurité" accent={g}>
        <Dashes items={[
          "Échanges chiffrés en HTTPS (TLS) ; base de données chiffrée au repos par notre hébergeur de données.",
          "Authentification déléguée à Clerk : mots de passe jamais stockés par Kordia, connexion Google possible.",
          "Liens de signature uniques et à durée limitée (30 jours).",
          "Accès aux données de production limité à l'éditeur.",
        ]} />
        <p>Les documents joints par les gérants sont aujourd&apos;hui accessibles par une adresse web longue et non devinable, mais publique : ne transmettez cette adresse qu&apos;à vos voyageurs. En cas de violation de données présentant un risque, nous prévenons la CNIL dans les 72 heures et, pour les données des voyageurs, les gérants concernés sans délai.</p>
      </Section>

      <Section n={6} id="art6" title="Prestataires" accent={g}>
        <p>Kordia ne vend, ne loue et ne cède aucune donnée. Seuls les prestataires suivants y ont accès, pour le strict besoin de leur service :</p>
        <DataTable head={["Prestataire", "Rôle", "Lieu", "Garantie"]} rows={[
          [<strong key="1">Vercel Inc.</strong>, "Hébergement de l'application", "États-Unis", "Data Privacy Framework"],
          [<strong key="2">Supabase Pte. Ltd.</strong>, "Base de données et fichiers", "Union européenne", "Clauses contractuelles types"],
          [<strong key="3">Clerk, Inc.</strong>, "Comptes et connexion", "États-Unis", "Data Privacy Framework"],
          [<strong key="4">Resend, Inc.</strong>, "Envoi des emails", "États-Unis", "Data Privacy Framework"],
          [<strong key="5">Stripe Payments Europe, Ltd.</strong>, "Paiement et factures", "Irlande (avec transferts vers Stripe, Inc.)", "Data Privacy Framework"],
          [<strong key="6">Functional Software, Inc. (Sentry)</strong>, "Rapports d'erreur", "États-Unis", "Data Privacy Framework"],
          [<strong key="7">Google Ireland Ltd.</strong>, "Connexion avec Google, si vous la choisissez", "Irlande / États-Unis", "Data Privacy Framework"],
        ]} />
        <p>Les autorités peuvent aussi obtenir des données sur réquisition légale.</p>
      </Section>

      <Section n={7} id="art7" title="Transferts hors UE" accent={g}>
        <p>Certains prestataires sont établis aux États-Unis. Ces transferts reposent sur la décision d&apos;adéquation de la Commission européenne du 10 juillet 2023 (EU-U.S. Data Privacy Framework), à laquelle ces prestataires ont adhéré, et à défaut sur les clauses contractuelles types de la Commission. Vous pouvez en obtenir copie sur demande.</p>
      </Section>

      <Section n={8} id="art8" title="Vos droits" accent={g}>
        <p>Vous disposez des droits d&apos;accès, de rectification, d&apos;effacement, de limitation, de portabilité et d&apos;opposition (articles 15 à 21 du RGPD), du droit de retirer votre consentement à tout moment, et du droit de définir des directives sur le sort de vos données après votre décès (article 85 de la loi Informatique et Libertés).</p>
        <p>Gérants : écrivez à <a href={`mailto:${EDITOR.email}`}>{EDITOR.email}</a>. Vous pouvez aussi supprimer votre compte depuis vos paramètres. Voyageurs : voir l&apos;encadré de l&apos;article 1.</p>
        <p>Nous répondons dans un délai d&apos;un mois, prolongeable de deux mois pour une demande complexe (nous vous en informerons). Une pièce d&apos;identité peut être demandée en cas de doute sur votre identité.</p>
        <Callout green>
          Si vous estimez que vos droits ne sont pas respectés, vous pouvez saisir la <strong>CNIL</strong>, 3 place de Fontenoy, TSA 80715, 75334 Paris Cedex 07 — <a href="https://www.cnil.fr/fr/plaintes" target="_blank" rel="noreferrer">cnil.fr/fr/plaintes</a>.
        </Callout>
      </Section>

      <Section n={9} id="art9" title="Cookies" accent={g}>
        <p>Kordia n&apos;utilise que des cookies et stockages locaux <strong>nécessaires</strong> au service. Ils sont dispensés de consentement (article 82 de la loi Informatique et Libertés). Aucun cookie publicitaire, de mesure d&apos;audience ou de suivi entre sites.</p>
        <DataTable head={["Nom", "Rôle", "Durée"]} rows={[
          [<strong key="1">__session, __client_uat</strong>, "Connexion au compte (Clerk), sur kordia.fr", "Session à 1 an"],
          [<strong key="2">__client</strong>, "Connexion au compte (Clerk), sur clerk.kordia.fr", "Jusqu'à la déconnexion"],
          [<strong key="3">kordia_gs_*</strong>, "Avancement du guide « Bien démarrer » dans le tableau de bord", "1 an"],
          [<strong key="4">theme, kordia:tour:*, kordia.bookingLinksBanner.collapsed</strong>, "Stockage local du navigateur : thème clair ou sombre, visites guidées vues, bandeau replié", "Jusqu'à effacement par vous"],
        ]} />
        <p>Lors d&apos;une erreur, Sentry peut enregistrer une rediffusion de la page concernée, avec tous les textes masqués, pour nous aider à corriger le problème. Les paiements se font sur la page sécurisée de Stripe, qui applique sa propre politique de cookies.</p>
      </Section>

      <Section n={10} id="art10" title="Modifications" accent={g}>
        <p>Cette politique peut évoluer. En cas de changement important, les gérants sont prévenus par email au moins 15 jours avant. La date de mise à jour figure en haut de la page.</p>
      </Section>

      <Section n={11} id="art11" title="Contact" accent={g}>
        <p>Email : <a href={`mailto:${EDITOR.email}`}>{EDITOR.email}</a><br />Courrier : {EDITOR.legalName}, {EDITOR.address}</p>
      </Section>
    </LegalPage>
  );
}
