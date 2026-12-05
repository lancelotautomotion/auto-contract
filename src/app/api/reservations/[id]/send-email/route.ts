import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { resend, getFromEmail } from "@/lib/resend";
import { randomBytes } from "crypto";
import { buildEmailHtml, recapCard, ctaButton, divider, infoBox, muted, signOff, escapeHtml } from "@/lib/emailTemplate";
import { requireActivePlanAny } from "@/lib/auth";
import { resolveReservationProperty, managerReplyTo } from "@/lib/reservationProperty";

export async function POST(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
  const { id } = await params;
  const [ctx, err] = await requireActivePlanAny();
  if (err) return err;

  const reservation = await prisma.reservation.findFirst({
    where: { id, OR: [{ gite: { userId: ctx.userId } }, { guesthouse: { userId: ctx.userId } }] },
    include: { gite: { include: { documents: true } }, guesthouse: true },
  });
  if (!reservation) return NextResponse.json({ error: "Réservation introuvable" }, { status: 404 });

  const property = resolveReservationProperty(reservation);
  if (!property) return NextResponse.json({ error: "Hébergement introuvable" }, { status: 404 });
  const documents = reservation.gite?.documents ?? [];

  if (!process.env.RESEND_API_KEY)
    return NextResponse.json({ error: "RESEND_API_KEY non configurée" }, { status: 500 });

  const existingContract = await prisma.contract.findUnique({ where: { reservationId: id } });
  const signatureToken = existingContract?.signatureToken ?? randomBytes(32).toString("hex");
  const signatureTokenExpiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);

  await prisma.contract.upsert({
    where: { reservationId: id },
    create: { reservationId: id, status: "GENERATED", signatureToken, signatureTokenExpiresAt, emailStatus: "SENT", emailSentAt: new Date() },
    update: { signatureToken, signatureTokenExpiresAt, emailStatus: "SENT", emailSentAt: new Date() },
  });

  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
  const signUrl = `${appUrl}/sign/${signatureToken}`;
  const fromEmail = getFromEmail(property.name);
  const fmt = (d: Date) => new Date(d).toLocaleDateString("fr-FR", { day: "2-digit", month: "long", year: "numeric" });
  const dateEntree = fmt(reservation.checkIn);
  const dateSortie = fmt(reservation.checkOut);
  const rentFormatted = reservation.rent != null
    ? `${reservation.rent.toFixed(2).replace(".", ",")} €`
    : null;
  const depositFormatted = reservation.deposit != null
    ? `${reservation.deposit.toFixed(2).replace(".", ",")} €`
    : null;
  const hasRib = documents.some((d) => /rib/i.test(d.label));

  const rightCol = [
    ...(rentFormatted ? [{ label: 'Montant total', value: rentFormatted }] : []),
    ...(depositFormatted ? [{ label: 'Acompte à régler', value: depositFormatted, valueColor: '#689D71' }] : []),
  ];

  const safeName = escapeHtml(property.name);
  const body = `
    <p style="margin:0 0 20px;">Votre contrat de location pour votre séjour au <strong style="color:#2C2C2A;">${safeName}</strong> est prêt à être signé.</p>
    ${recapCard(
      [{ label: 'Arrivée', value: dateEntree }, { label: 'Départ', value: dateSortie }],
      rightCol.length > 0 ? rightCol : [{ label: 'Séjour', value: `${dateEntree} → ${dateSortie}` }]
    )}
    <p style="margin:0 0 20px;">Merci de le lire attentivement et de le signer en cliquant sur le bouton ci-dessous. La signature se fait en ligne, en quelques secondes, depuis votre téléphone ou ordinateur.</p>
    ${ctaButton("Lire et signer le contrat", signUrl)}
    ${divider()}
    ${depositFormatted
      ? infoBox(`<strong style="color:#5B52B5;">Acompte de ${depositFormatted}</strong> à régler par virement bancaire${hasRib ? " sur le RIB joint à ce mail" : ""}. Votre exemplaire du contrat signé vous sera envoyé dès réception de celui-ci.`)
      : ''
    }
    ${muted("Ce lien est personnel et sécurisé. La signature est conforme au règlement eIDAS.")}
    ${signOff(safeName)}
  `;

  const giteAddress = [property.address, property.zipCode, property.city]
    .filter(Boolean).join(', ') || undefined;

  const html = buildEmailHtml({
    giteName: property.name,
    giteAddress,
    giteLogoUrl: property.logoUrl,
    docLabel: 'Contrat de location',
    preheader: `Votre contrat pour le séjour du ${dateEntree} au ${dateSortie} est prêt à être signé.`,
    greeting: reservation.clientFirstName,
    body,
  });

  const attachments = (await Promise.all(
    documents.map(async (doc) => {
      try {
        const res = await fetch(doc.fileUrl);
        if (!res.ok) { console.error(`[send-email] fetch doc failed: ${doc.fileUrl} → ${res.status}`); return null; }
        const buffer = Buffer.from(await res.arrayBuffer());
        return { filename: doc.fileName, content: buffer.toString("base64") };
      } catch (e) {
        console.error(`[send-email] fetch doc error: ${doc.fileUrl}`, e);
        return null;
      }
    })
  )).filter(Boolean) as { filename: string; content: string }[];

  const { error } = await resend.emails.send({
    from: fromEmail,
    to: reservation.clientEmail,
    replyTo: managerReplyTo(property),
    subject: `Votre contrat de location à signer — ${property.name}`,
    html,
    attachments,
  });

  if (error) {
    console.error("Resend error:", error);
    return NextResponse.json({ error: `Resend : ${error.message ?? JSON.stringify(error)}` }, { status: 500 });
  }

  return NextResponse.json({ success: true });
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    console.error("[send-email] uncaught:", e);
    return NextResponse.json({ error: `Erreur serveur : ${msg}` }, { status: 500 });
  }
}
