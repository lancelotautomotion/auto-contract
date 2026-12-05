// Les visites guidées ne se lancent seules que pour les comptes récents ; les autres peuvent les relancer depuis le menu.
export function isNewAccount(createdAt: Date): boolean {
  return Date.now() - createdAt.getTime() < 60 * 86_400_000;
}
