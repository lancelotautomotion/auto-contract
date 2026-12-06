export type Step = {
  n: string;
  short: string;
  time: string;
  who: string;
  title: string;
  desc: string;
  points: string[];
};

/* Kordia's real flow: the signed PDF leaves when the host marks the deposit
   as received, not at signature (see api/reservations/[id]/mark-deposit). */
export const STEPS: Step[] = [
  {
    n: '01',
    short: 'Configurer',
    time: '5 min, une seule fois',
    who: 'Vous',
    title: 'Configurez votre hébergement',
    desc: 'Renseignez votre gîte, votre logo et vos documents. Votre modèle de contrat, conforme et prérempli, est prêt dès la fin.',
    points: [
      'Nom, adresse et coordonnées repris sur chaque contrat',
      'Logo sur le contrat et dans les emails',
      'RIB et règlement intérieur joints automatiquement',
      'Un lien de réservation à partager, à votre nom',
    ],
  },
  {
    n: '02',
    short: 'Réserver',
    time: '2 min par séjour',
    who: 'Vous ou le locataire',
    title: 'Recevez ou saisissez la réservation',
    desc: 'Le locataire remplit votre lien de réservation, ou vous saisissez une demande reçue par téléphone ou par email. Tout tient dans une seule fiche.',
    points: [
      'Coordonnées, dates, nombre de voyageurs',
      'Loyer, acompte, ménage, taxe de séjour calculés',
      'Options cochées en un clic',
      'Planning à jour, dates Airbnb et Booking importées',
    ],
  },
  {
    n: '03',
    short: 'Envoyer',
    time: '1 clic',
    who: 'Vous',
    title: 'Envoyez le contrat',
    desc: 'Kordia génère le PDF avec chaque montant à sa place et l’envoie par email, au nom de votre gîte, avec vos pièces jointes.',
    points: [
      'Contrat PDF généré instantanément',
      'Email à votre nom, Kordia reste discret',
      'RIB et règlement intérieur joints',
      'Relances automatiques si ce n’est pas signé',
    ],
  },
  {
    n: '04',
    short: 'Signer',
    time: '30 s, côté locataire',
    who: 'Le locataire',
    title: 'Le locataire signe depuis son téléphone',
    desc: 'Il ouvre le lien, lit le contrat en entier, tape son nom et signe. Pas d’impression, pas de scan, pas de compte à créer. Vous êtes prévenu dans la foulée.',
    points: [
      'Lecture intégrale avant signature',
      'Signature conforme eIDAS (UE n° 910/2014)',
      'Horodatage et adresse IP enregistrés',
      'Vous recevez « contrat signé, acompte en attente »',
    ],
  },
  {
    n: '05',
    short: 'Encaisser',
    time: '1 clic',
    who: 'Vous',
    title: 'Acompte reçu, contrat signé envoyé',
    desc: 'Dès que le virement ou le chèque arrive, vous cochez « Acompte reçu ». Kordia envoie le contrat signé en PDF au locataire, avec une copie pour vous.',
    points: [
      'Le statut passe à « Acompte reçu »',
      'PDF signé envoyé au locataire et à vous',
      'Relance d’acompte en un clic si besoin',
      'Contrat archivé et téléchargeable à tout moment',
    ],
  },
];
