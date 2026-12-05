// Réservation d'essai créée depuis la carte « Bien démarrer ».
// Repérée par le début de ses notes, pour ne pas toucher au schéma de la base.
export const ESSAI_MARKER = "[Essai Kordia]";
export const ESSAI_NOTE = `${ESSAI_MARKER} Réservation d'essai pour découvrir l'envoi et la signature d'un contrat. Vous pouvez la supprimer à tout moment.`;

export function isEssai(notes: string | null | undefined): boolean {
  return typeof notes === "string" && notes.startsWith(ESSAI_MARKER);
}

export const GS_COOKIE_HIDE = "kordia_gs_hide";
export const GS_COOKIE_SKIP_ICAL = "kordia_gs_skip_ical";
export const GS_COOKIE_SKIP_LOGO = "kordia_gs_skip_logo";
export const GS_COOKIE_SEEN = "kordia_gs_seen";
