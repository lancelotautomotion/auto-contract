// Visites guidées : écran assombri, une zone mise en avant, une bulle d'explication.
// target : sélecteurs CSS séparés par des virgules ; le premier élément visible est retenu,
// une étape sans élément visible est sautée (ex. bandeau absent, version mobile).

export type TourId = "home" | "reservations" | "hebergement" | "archives";
export interface TourCtx { multi: boolean; guesthouse: boolean; mobile: boolean }
export interface TourStep { target: string; title: string; text: string }

const nav = (c: TourCtx): TourStep => c.mobile
  ? { target: ".tabbar", title: "Naviguez d'un geste", text: "Accueil, réservations et hébergement restent toujours à portée de pouce, en bas de l'écran." }
  : { target: ".sb-nav .sb-section", title: "Le menu", text: c.guesthouse ? "Réservations, planning, restauration, Mon hébergement : tout Kordia est ici, sur la gauche." : "Réservations, Mon hébergement, Archives : tout Kordia est ici, sur la gauche." };

export const TOURS: Record<TourId, (c: TourCtx) => TourStep[]> = {
  home: c => ([
    { target: ".gs", title: "Votre guide de démarrage", text: "Suivez ces étapes pour être prêt en quelques minutes. Elles se cochent toutes seules au fur et à mesure." },
    c.mobile
      ? { target: "[data-tour='more']", title: c.multi ? "Changer de logement" : "Le menu Plus", text: c.multi ? "Touchez « Plus » pour passer d'un logement à l'autre. Vous y trouvez aussi les archives, les réglages et l'aide." : "Archives, réglages, aide et déconnexion se trouvent ici." }
      : c.guesthouse
        ? null
        : { target: ".sb-gite-selector", title: c.multi ? "Changer de logement" : "Votre hébergement", text: c.multi ? "Vous avez plusieurs gîtes : choisissez ici celui que vous gérez, tout le tableau de bord suit." : "Votre gîte est sélectionné ici. Avec l'offre Multi, le bouton + permet d'en ajouter jusqu'à 3." },
    { target: "[data-tour='booking-link']", title: "Votre lien de réservation", text: "Copiez-le et partagez-le sur votre site, Facebook ou par email. Vos clients font leur demande en ligne, elle arrive ici pour que vous la validiez." },
    { target: "[data-tour='new-resa']", title: "Nouvelle réservation", text: "Une demande reçue par téléphone ou par email ? Saisissez-la ici, ou envoyez simplement votre lien de réservation au client : il remplit lui-même ses informations. Dans les deux cas, Kordia prépare le contrat." },
    { target: ".stats-row, .gh-grid-3", title: c.guesthouse ? "Vos indicateurs du mois" : "Vos chiffres", text: c.guesthouse ? "Taux d'occupation, chiffre d'affaires et RevPAR. Changez de mois avec le sélecteur juste au-dessus." : "Réservations, contrats générés, contrats signés et demandes en attente, en un coup d'œil." },
    { target: "[data-tour='planning']", title: "Le planning", text: "Toutes vos réservations sur le mois. Touchez-en une pour voir son détail. Les dates importées d'Airbnb ou Booking apparaissent grisées." },
    nav(c),
  ] as Array<TourStep | null>).filter((s): s is TourStep => s !== null),
  reservations: c => [
    { target: ".pending-banner", title: "Demandes à valider", text: "Les demandes envoyées depuis votre lien de réservation arrivent ici. Complétez-les pour générer le contrat." },
    { target: ".view-tabs", title: "Filtrez par statut", text: "À venir, en cours, passées, nouvelles demandes… Chaque onglet indique combien de réservations il contient." },
    { target: ".t-search", title: "Recherche", text: "Retrouvez une réservation en tapant le nom ou l'email du client." },
    { target: ".table-card", title: "Vos réservations", text: c.mobile ? "Touchez une réservation pour ouvrir sa fiche : c'est là que vous envoyez le contrat et suivez la signature et l'acompte." : "Cliquez sur une ligne pour ouvrir la fiche : c'est là que vous envoyez le contrat et suivez la signature et l'acompte." },
    { target: "[data-tour='new-resa']", title: "Ajouter une réservation", text: "Saisissez une réservation en quelques champs, ou envoyez votre lien de réservation au client pour qu'il la remplisse lui-même. Kordia s'occupe du contrat." },
  ],
  hebergement: c => [
    { target: ".etab-tabs", title: "Les réglages de votre hébergement", text: "Chaque onglet règle une partie de vos contrats. Voyons à quoi ils servent." },
    { target: "[data-tour='tab-Informations']", title: "Informations", text: "Nom, adresse, contact et tarifs par défaut. Ils remplissent automatiquement vos contrats." },
    c.guesthouse
      ? { target: "[data-tour='tab-Chambres']", title: "Chambres", text: "Vos chambres, leur capacité et leur prix par nuit. Chacune a son propre lien de réservation." }
      : { target: "[data-tour='tab-Options']", title: "Options", text: "Les extras que vous proposez (linge, animaux, ménage…). Cochés dans une réservation, ils s'ajoutent au contrat." },
    { target: "[data-tour='tab-Contrat']", title: "Contrat", text: "Votre modèle de contrat. Les balises entre crochets, comme [Nom client], se remplacent par les infos de chaque réservation." },
    { target: "[data-tour='tab-Logo']", title: "Logo", text: "Il apparaît en tête de vos contrats et des emails envoyés à vos locataires." },
    { target: "[data-tour='tab-Documents']", title: "Documents", text: "RIB, règlement intérieur, plan d'accès… Ajoutez-les une fois, ils sont joints aux emails du contrat." },
    { target: "[data-tour='tab-iCal']", title: "iCal", text: "Importez vos calendriers Airbnb, Booking ou Abritel pour griser les dates déjà prises et éviter les doubles réservations." },
  ],
  archives: () => [
    { target: ".stats-row-3", title: "Vos contrats signés", text: "Le nombre de contrats archivés, le total des loyers et des acomptes encaissés." },
    { target: ".fpill", title: "Filtrez par année", text: "Affichez une année précise, pratique pour vos comptes." },
    { target: ".a-table, .table-card", title: "Tous vos contrats", text: "Chaque contrat signé est conservé ici, avec la date et le nom du signataire." },
    { target: ".export-btn", title: "Export pour votre comptable", text: "Téléchargez la liste de vos contrats signés en fichier tableur, en un clic." },
  ],
};
