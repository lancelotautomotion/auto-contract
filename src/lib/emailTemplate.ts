export function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

interface EmailTemplateOptions {
  giteName: string;
  giteAddress?: string | null;
  giteLogoUrl?: string | null;  // optional gite logo (PNG/JPG/SVG URL)
  docLabel?: string;    // Small label above the card, e.g. "Contrat de location"
  preheader?: string;
  greeting?: string;    // First name only → renders "Bonjour [greeting],"
  body: string;
}

const FONT = "-apple-system,BlinkMacSystemFont,'Segoe UI','Plus Jakarta Sans',Helvetica,Arial,sans-serif";
const INK = '#1F1F1D';
const TEXT = '#3D3D3A';
const MUTED = '#6E6D69';
const LINE = '#E8E6E1';
const CANVAS = '#F5F4F0';

const ARTICLES = new Set(['le', 'la', 'les', 'du', 'de', 'des', 'au', 'aux', 'et', 'chez']);

function initials(name: string): string {
  const words = name.replace(/^(l|d)['’]/i, '').split(/[\s'’-]+/).filter(w => /\p{L}|\p{N}/u.test(w));
  const meaningful = words.filter(w => !ARTICLES.has(w.toLowerCase()));
  const pick = (meaningful.length ? meaningful : words).slice(0, 2).map(w => w[0] ?? '').join('');
  return pick.toUpperCase() || 'K';
}

export function buildEmailHtml(opts: EmailTemplateOptions): string {
  const { giteName, giteAddress, giteLogoUrl, preheader, greeting, body, docLabel } = opts;

  const safeGiteName = escapeHtml(giteName);
  const safeGreeting = greeting ? escapeHtml(greeting) : '';
  const safeAddress  = giteAddress ? escapeHtml(giteAddress) : '';
  const safeDocLabel = docLabel ? escapeHtml(docLabel) : '';
  const safeLogoUrl  = giteLogoUrl && /^https:\/\//i.test(giteLogoUrl) ? escapeHtml(giteLogoUrl) : '';

  // Invisible padding keeps mail clients from pulling body text into the inbox preview.
  const preheaderHtml = preheader
    ? `<div style="display:none;max-height:0;overflow:hidden;opacity:0;font-size:1px;line-height:1px;color:${CANVAS};">${escapeHtml(preheader)}${'&#847;&zwnj;&nbsp;'.repeat(40)}</div>`
    : '';

  const brandHtml = safeLogoUrl
    ? `<img src="${safeLogoUrl}" alt="${safeGiteName}" height="44" style="display:block;margin:0 auto;height:44px;width:auto;max-width:180px;border:0;outline:none;text-decoration:none;"/>`
    : `<table role="presentation" cellpadding="0" cellspacing="0" border="0" align="center"><tr>
         <td width="44" height="44" align="center" valign="middle" style="width:44px;height:44px;border-radius:22px;background-color:#6B63D0;font-family:${FONT};font-size:16px;font-weight:700;color:#FFFFFF;line-height:44px;">${escapeHtml(initials(giteName))}</td>
       </tr></table>`;

  const greetingHtml = safeGreeting
    ? `<p class="greeting" style="margin:0 0 16px;font-family:${FONT};font-size:24px;line-height:1.25;font-weight:700;letter-spacing:-0.02em;color:${INK};">Bonjour ${safeGreeting},</p>`
    : '';

  const labelHtml = safeDocLabel
    ? `<tr><td align="center" style="padding:6px 0 0;font-family:${FONT};font-size:12px;font-weight:600;letter-spacing:0.06em;text-transform:uppercase;color:${MUTED};">${safeDocLabel}</td></tr>`
    : '';

  const addressHtml = safeAddress
    ? `<br/>${safeAddress}`
    : '';

  return `<!DOCTYPE html>
<html lang="fr" xmlns="http://www.w3.org/1999/xhtml">
<head>
<meta charset="UTF-8"/>
<meta name="viewport" content="width=device-width,initial-scale=1.0"/>
<meta name="color-scheme" content="light only"/>
<meta name="supported-color-schemes" content="light"/>
<title>${safeGiteName}</title>
<style>
  body,table,td,a{-webkit-text-size-adjust:100%;-ms-text-size-adjust:100%}
  table,td{mso-table-lspace:0pt;mso-table-rspace:0pt}
  img{-ms-interpolation-mode:bicubic;border:0;outline:none;text-decoration:none}
  body{margin:0;padding:0;width:100%!important;background-color:${CANVAS}}
  a{color:#5B52B5}
  @media only screen and (max-width:620px){
    .email-outer-pad{padding:24px 12px 32px!important}
    .email-wrap{width:100%!important}
    .card{border-radius:16px!important}
    .inner{padding:28px 22px!important}
    .greeting{font-size:22px!important}
    .cta-btn a{display:block!important;padding:16px 20px!important}
  }
</style>
</head>
<body style="margin:0;padding:0;background-color:${CANVAS};">
${preheaderHtml}
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:${CANVAS};">
<tr><td align="center" class="email-outer-pad" style="padding:40px 20px 48px;">

  <table role="presentation" class="email-wrap" width="560" cellpadding="0" cellspacing="0" border="0" style="max-width:560px;">

    <!-- EXPÉDITEUR : le gîte, pas Kordia -->
    <tr><td align="center" style="padding:0 0 20px;">
      <table role="presentation" cellpadding="0" cellspacing="0" border="0" align="center">
        <tr><td align="center">${brandHtml}</td></tr>
        <tr><td align="center" style="padding:12px 0 0;font-family:${FONT};font-size:17px;font-weight:700;letter-spacing:-0.01em;color:${INK};">${safeGiteName}</td></tr>
        ${labelHtml}
      </table>
    </td></tr>

    <tr><td>
      <table role="presentation" class="card" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#FFFFFF;border-radius:20px;border:1px solid ${LINE};">
        <tr><td class="inner" style="padding:40px 40px 36px;font-family:${FONT};font-size:16px;line-height:1.6;color:${TEXT};">
          ${greetingHtml}
          ${body}
        </td></tr>
      </table>
    </td></tr>

    <tr><td align="center" style="padding:24px 16px 0;font-family:${FONT};font-size:12px;line-height:1.6;color:${MUTED};">
      Envoyé par <strong style="color:${TEXT};">${safeGiteName}</strong>${addressHtml}
      <br/><span style="color:#A3A3A0;">Contrat et signature électronique sécurisés par Kordia</span>
    </td></tr>

  </table>

</td></tr>
</table>
</body>
</html>`;
}

/** Récapitulatif du séjour : une ligne par information (lisible sur mobile). */
interface RecapItem {
  label: string;
  value: string;
  valueColor?: string;
}

export function recapCard(left: RecapItem[], right: RecapItem[]): string {
  const items = [...left, ...right];
  const rows = items.map(({ label, value, valueColor }, i) => `
    <tr>
      <td style="padding:12px 0;${i > 0 ? `border-top:1px solid ${LINE};` : ''}font-family:${FONT};font-size:14px;color:${MUTED};">${label}</td>
      <td align="right" style="padding:12px 0;${i > 0 ? `border-top:1px solid ${LINE};` : ''}font-family:${FONT};font-size:15px;font-weight:700;color:${valueColor ? normalizeColor(valueColor) : INK};">${value}</td>
    </tr>`).join('');
  return `
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#F7F6F3;border-radius:14px;margin:4px 0 24px;">
  <tr><td style="padding:6px 20px;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${rows}
    </table>
  </td></tr>
</table>`;
}

// Older bodies pass the light brand green, too pale to read as text on white.
function normalizeColor(c: string): string {
  return c.toUpperCase() === '#689D71' ? '#3F7A4A' : c;
}

/** Bouton d'action principal. */
export function ctaButton(label: string, url: string): string {
  return `
<table role="presentation" class="cta-btn" width="100%" cellpadding="0" cellspacing="0" border="0">
  <tr>
    <td align="center" style="padding:8px 0 28px;">
      <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:360px;">
        <tr><td align="center" style="background-color:#1F1F1D;border-radius:14px;">
          <a href="${url}" target="_blank" style="display:block;font-family:${FONT};font-size:16px;font-weight:700;color:#FFFFFF;text-decoration:none;padding:16px 28px;text-align:center;">${label}</a>
        </td></tr>
      </table>
    </td>
  </tr>
</table>`;
}

/** Encadré d'information (acompte, prochaine étape). */
export function infoBox(content: string): string {
  return `
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#F1F0FB;border-radius:14px;margin:0 0 20px;">
  <tr><td style="padding:16px 18px;font-family:${FONT};font-size:14px;line-height:1.6;color:#3A357A;">${content}</td></tr>
</table>`;
}

/** Ligne de séparation */
export function divider(): string {
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:8px 0 20px;"><tr><td style="border-top:1px solid ${LINE};font-size:1px;line-height:1px;">&nbsp;</td></tr></table>`;
}

/** Texte secondaire (petite police grise) */
export function muted(text: string): string {
  return `<p style="font-family:${FONT};font-size:13px;color:${MUTED};line-height:1.6;margin:0 0 8px;">${text}</p>`;
}

/** Signature "À bientôt, [name]" */
export function signOff(name: string): string {
  return `<p style="font-family:${FONT};font-size:15px;color:${TEXT};line-height:1.6;margin:24px 0 0;">À très bientôt,<br/><strong style="color:${INK};">${name}</strong></p>`;
}
