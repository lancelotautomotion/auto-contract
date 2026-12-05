import { Resend } from "resend";

export const resend = new Resend(process.env.RESEND_API_KEY);

const VERIFIED_DOMAIN = "kordia.fr";
const DEFAULT_FROM = `Kordia <noreply@${VERIFIED_DOMAIN}>`;

// Display names are quoted so a property name with commas, quotes or angle
// brackets can never break the header or inject another address.
function quoteDisplayName(name: string): string {
  const clean = name.replace(/[\r\n"<>\\]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 64);
  return `"${clean || 'Kordia'}"`;
}

/**
 * Sender for outgoing emails. Without a name it keeps the configured sender
 * (Kordia). With a name (the property, for emails to tenants) it keeps the
 * same verified address and only changes the name shown in the inbox.
 */
export function getFromEmail(displayName?: string): string {
  const env = process.env.RESEND_FROM_EMAIL;
  let address = `noreply@${VERIFIED_DOMAIN}`;
  if (env) {
    const match = env.match(/<?([\w.+-]+@([\w.-]+))>?\s*$/);
    if (match && match[2] === VERIFIED_DOMAIN) {
      if (!displayName) return env;
      address = match[1];
    }
  }
  return `${quoteDisplayName(displayName ?? 'Kordia')} <${address}>`;
}

export { DEFAULT_FROM };
