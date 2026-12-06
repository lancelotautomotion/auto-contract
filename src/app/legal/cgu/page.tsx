import type { Metadata } from "next";
import { LegalPage, Section, Callout, Dashes } from "../_components/LegalPage";
import { EDITOR, LEGAL_UPDATED } from "../_lib/editor";

export const metadata: Metadata = {
  title: "Conditions générales d'utilisation",
  description: "Conditions d'utilisation de Kordia, logiciel de contrats de location saisonnière pour les professionnels de l'hébergement.",
};

const SECTIONS = [
  { id: "art1", label: "Objet et acceptation" },
  { id: "art2", label: "Définitions" },
  { id: "art3", label: "Compte" },
  { id: "art4", label: "Services" },
  { id: "art5", label: "Signature électronique" },
  { id: "art6", label: "Modèles de contrat" },
  { id: "art7", label: "Obligations de l'utilisateur" },
  { id: "art8", label: "Contenus et signalements" },
  { id: "art9", label: "Données personnelles" },
  { id: "art10", label: "Disponibilité" },
  { id: "art11", label: "Responsabilité" },
  { id: "art12", label: "Propriété intellectuelle" },
  { id: "art13", label: "Fin du compte" },
  { id: "art14", label: "Modification des CGU" },
  { id: "art15", label: "Droit applicable et litiges" },
  { id: "art16", label: "Contact" },
];

export default function CGUPage() {
  return (
    <LegalPage
      tag="Juridique"
      title="Conditions générales"
      highlight="d'utilisation"
      subtitle="Les règles d'utilisation de Kordia. Elles s'appliquent dès la création du compte, essai gratuit compris."
      meta={[`Dernière mise à jour : ${LEGAL_UPDATED}`, "Lecture : 9 min"]}
      sections={SECTIONS}
    >
      <Section n={1} id="art1" title="Objet et acceptation">
        <p>Les présentes conditions générales d&apos;utilisation (« CGU ») encadrent l&apos;accès et l&apos;utilisation de Kordia, service en ligne édité par {EDITOR.legalName} (voir les <a href="/legal/mentions-legales">mentions légales</a>).</p>
        <p>Kordia est réservé aux <strong>professionnels</strong> : personnes qui louent un ou plusieurs hébergements (gîte, meublé de tourisme, chambres d&apos;hôtes…) dans le cadre d&apos;une activité de location, déclarée ou non comme activité principale. En créant un compte, l&apos;utilisateur déclare agir à ce titre et accepte les présentes CGU, l&apos;<a href="/legal/dpa">accord de traitement des données</a> et la <a href="/legal/confidentialite">politique de confidentialité</a>. La souscription d&apos;un abonnement payant est en outre régie par les <a href="/legal/cgv">conditions générales de vente</a> (« CGV »), qui prévalent sur les CGU pour tout ce qui touche au prix, au paiement et à la durée de l&apos;abonnement.</p>
      </Section>

      <Section n={2} id="art2" title="Définitions">
        <Dashes items={[
          <><strong>Kordia</strong> ou <strong>l&apos;Éditeur</strong> : {EDITOR.legalName}, et le service en ligne accessible sur {EDITOR.site}.</>,
          <><strong>Utilisateur</strong> ou <strong>gérant</strong> : le professionnel titulaire d&apos;un compte.</>,
          <><strong>Voyageur</strong> : le client de l&apos;Utilisateur, qui réserve un séjour et signe un contrat de location.</>,
          <><strong>Contrat de location</strong> : le document généré par Kordia à partir du modèle et des informations saisies par l&apos;Utilisateur ou le Voyageur.</>,
          <><strong>Page de réservation</strong> : la page publique de l&apos;Utilisateur sur laquelle les Voyageurs envoient une demande.</>,
        ]} />
      </Section>

      <Section n={3} id="art3" title="Compte">
        <p>L&apos;Utilisateur fournit des informations exactes et les tient à jour. Son compte est personnel : il protège ses identifiants et répond de toute action faite depuis son compte. Il prévient Kordia sans délai de toute utilisation qu&apos;il n&apos;a pas autorisée.</p>
      </Section>

      <Section n={4} id="art4" title="Services">
        <p>Kordia permet notamment de :</p>
        <Dashes items={[
          "recevoir des demandes de réservation sur une page publique, et les accepter ou les refuser ;",
          "générer un contrat de location en PDF à partir d'un modèle personnalisable ;",
          "envoyer le contrat au Voyageur par email, avec un lien de signature électronique, et le relancer automatiquement ;",
          "suivre l'acompte, que le Voyageur règle directement à l'Utilisateur (virement ou chèque) : Kordia n'encaisse aucune somme pour le compte de l'Utilisateur ;",
          "envoyer le contrat signé aux deux parties, consulter un planning, importer des calendriers iCal et retrouver ses contrats dans des archives.",
        ]} />
        <p>Les fonctionnalités peuvent évoluer. Une fonctionnalité essentielle ne sera pas retirée en cours d&apos;abonnement sans préavis par email.</p>
      </Section>

      <Section n={5} id="art5" title="Signature électronique">
        <p>Kordia propose une <strong>signature électronique simple</strong> au sens du règlement (UE) n° 910/2014 « eIDAS ». Le Voyageur reçoit par email un lien unique, valable 30 jours, saisit son nom et confirme son accord. Kordia enregistre le nom saisi, la date et l&apos;heure, l&apos;adresse IP et l&apos;adresse email à laquelle le lien a été envoyé.</p>
        <p>Une telle signature est recevable en justice et ne peut être écartée au seul motif qu&apos;elle est électronique (article 25 d&apos;eIDAS, article 1367 du Code civil). Elle ne bénéficie pas, en revanche, de la présomption de fiabilité réservée à la signature électronique qualifiée : en cas de contestation, il revient à l&apos;Utilisateur d&apos;en établir la fiabilité, à l&apos;aide des éléments ci-dessus que Kordia lui fournit.</p>
        <p>Le PDF signé est envoyé par email à l&apos;Utilisateur et au Voyageur lorsque l&apos;Utilisateur confirme la réception de l&apos;acompte. L&apos;Utilisateur conserve cet email : c&apos;est l&apos;exemplaire de référence. Le contrat téléchargé depuis les archives est reconstitué à partir des données de la réservation et de la signature.</p>
      </Section>

      <Section n={6} id="art6" title="Modèles de contrat">
        <p>Le modèle proposé par Kordia est établi au regard du Code du tourisme et du Code civil (articles 1714 et suivants). C&apos;est une aide à la rédaction, pas un conseil juridique : Kordia n&apos;exerce pas une activité de conseil juridique et ne connaît pas la situation particulière de chaque hébergement.</p>
        <p>L&apos;Utilisateur adapte le modèle à son activité et vérifie, sous sa responsabilité, la conformité de ses contrats : état descriptif, taxe de séjour, numéro d&apos;enregistrement en mairie le cas échéant, médiateur de la consommation, conditions d&apos;annulation, assurances, etc. Il peut faire relire ses contrats par un professionnel du droit.</p>
      </Section>

      <Section n={7} id="art7" title="Obligations de l'utilisateur">
        <p>L&apos;Utilisateur s&apos;engage à :</p>
        <Dashes items={[
          "utiliser Kordia de façon loyale et conforme aux lois, notamment au Code du tourisme et au droit de la consommation dans ses relations avec les Voyageurs ;",
          "ne saisir et ne publier que des informations exactes et des contenus dont il détient les droits ;",
          "respecter ses propres obligations au titre du RGPD envers ses Voyageurs, en tant que responsable du traitement : les informer, ne collecter que les données utiles, recueillir leur accord exprès avant de saisir une allergie ou un régime alimentaire ;",
          "ne pas porter atteinte à la sécurité ou au fonctionnement de Kordia, ne pas tenter d'accéder aux données d'autres utilisateurs ;",
          "ne pas revendre ni mettre son compte à la disposition de tiers.",
        ]} />
      </Section>

      <Section n={8} id="art8" title="Contenus et signalements">
        <p>Sont interdits sur Kordia, notamment sur les pages de réservation : les contenus illicites, trompeurs ou contrefaisants, les annonces d&apos;hébergements que l&apos;Utilisateur n&apos;a pas le droit de louer, et les contenus discriminatoires, haineux ou portant atteinte à la vie privée.</p>
        <p>Toute personne peut signaler un contenu à <a href={`mailto:${EDITOR.email}?subject=Signalement%20de%20contenu`}>{EDITOR.email}</a>. Kordia examine les signalements avec diligence et peut retirer un contenu, dépublier une page de réservation ou suspendre un compte. L&apos;Utilisateur concerné est informé de la mesure et de ses motifs, et peut la contester par retour d&apos;email ; Kordia réexamine alors sa décision. Ces règles appliquent le règlement (UE) 2022/2065 sur les services numériques.</p>
      </Section>

      <Section n={9} id="art9" title="Données personnelles">
        <p>Pour les données des Voyageurs, l&apos;Utilisateur est responsable du traitement et Kordia agit comme sous-traitant, dans les conditions de l&apos;<a href="/legal/dpa">accord de traitement des données</a>, qui fait partie des présentes CGU. Pour les données de l&apos;Utilisateur lui-même, voir la <a href="/legal/confidentialite">politique de confidentialité</a>.</p>
      </Section>

      <Section n={10} id="art10" title="Disponibilité">
        <p>Kordia met en œuvre les moyens raisonnables pour que le service soit accessible en continu, mais ne peut le garantir : maintenances, incidents techniques, défaillance d&apos;un prestataire ou d&apos;un réseau peuvent l&apos;interrompre. Kordia s&apos;efforce de prévenir à l&apos;avance des maintenances importantes et de rétablir le service au plus vite.</p>
      </Section>

      <Section n={11} id="art11" title="Responsabilité">
        <p>Kordia est tenu d&apos;une obligation de moyens. Il répond des dommages directs causés par un manquement à ses obligations, y compris à ses obligations essentielles : générer, envoyer et faire signer les contrats, et conserver les données tant que le compte existe.</p>
        <p>Sauf faute lourde ou intentionnelle, sa responsabilité totale est limitée, tous dommages confondus, au plus élevé des deux montants suivants : les sommes payées par l&apos;Utilisateur au cours des 12 mois précédant le fait dommageable, ou 100 €. Les dommages indirects (perte de chiffre d&apos;affaires, de clientèle, d&apos;image) ne sont pas indemnisés.</p>
        <p>Kordia n&apos;est pas partie aux contrats conclus entre l&apos;Utilisateur et ses Voyageurs et ne répond pas de leur contenu, de leur exécution ni des litiges qui en résultent. L&apos;Utilisateur garantit Kordia contre toute réclamation d&apos;un tiers, notamment d&apos;un Voyageur, qui résulterait d&apos;un contenu qu&apos;il a saisi ou d&apos;un manquement de sa part aux présentes CGU ou à la loi.</p>
      </Section>

      <Section n={12} id="art12" title="Propriété intellectuelle">
        <p>Kordia, son logiciel, ses textes, sa marque et ses visuels restent la propriété de l&apos;Éditeur. L&apos;Utilisateur reçoit un droit d&apos;utilisation personnel, non exclusif et non cessible, pour la durée de son compte. Il garde tous ses droits sur ses contenus (textes, photos, modèles et clauses) et autorise Kordia à les héberger et à les afficher pour fournir le service.</p>
      </Section>

      <Section n={13} id="art13" title="Fin du compte">
        <p>L&apos;Utilisateur peut supprimer son compte à tout moment depuis ses paramètres. La suppression est immédiate et définitive ; un abonnement en cours est alors arrêté.</p>
        <p>Si l&apos;essai gratuit se termine sans abonnement, ou si l&apos;abonnement prend fin, l&apos;accès est limité aux archives et aux paramètres. Un email prévient l&apos;Utilisateur 30 jours après, puis le compte et toutes ses données (hébergements, réservations, contrats, documents) sont supprimés définitivement 60 jours après la fin de l&apos;essai ou de l&apos;abonnement. L&apos;Utilisateur télécharge avant cette date les contrats qu&apos;il souhaite conserver.</p>
        <p>En cas de manquement grave aux CGU (fraude, contenu illicite, atteinte à la sécurité), Kordia peut suspendre ou fermer le compte, après une mise en demeure par email restée sans effet pendant 8 jours, ou immédiatement si la gravité ou l&apos;urgence l&apos;impose.</p>
      </Section>

      <Section n={14} id="art14" title="Modification des CGU">
        <p>Kordia peut modifier les CGU. Les Utilisateurs sont prévenus par email au moins 30 jours avant l&apos;entrée en vigueur d&apos;un changement important, et peuvent supprimer leur compte ou résilier leur abonnement avant cette date s&apos;ils le refusent. La version en vigueur est datée en haut de cette page.</p>
      </Section>

      <Section n={15} id="art15" title="Droit applicable et litiges">
        <p>Les CGU sont soumises au droit français. En cas de litige, les parties cherchent d&apos;abord une solution amiable : écrivez à <a href={`mailto:${EDITOR.email}`}>{EDITOR.email}</a>. À défaut d&apos;accord dans un délai de 30 jours, le litige est porté devant la juridiction compétente selon les règles de droit commun.</p>
      </Section>

      <Section n={16} id="art16" title="Contact">
        <Callout>
          Email : <a href={`mailto:${EDITOR.email}`}>{EDITOR.email}</a> · Téléphone : {EDITOR.phone}<br />
          Courrier : {EDITOR.legalName}, {EDITOR.address}
        </Callout>
      </Section>
    </LegalPage>
  );
}
