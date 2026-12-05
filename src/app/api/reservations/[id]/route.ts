import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const [ctx, err] = await requireAuth();
  if (err) return err;

  const existing = await prisma.reservation.findFirst({
    where: { id, gite: { userId: ctx.userId } },
  });
  if (!existing) return NextResponse.json({ error: "Réservation introuvable" }, { status: 404 });

  const body = await req.json();

  const gite = existing.giteId
    ? await prisma.gite.findFirst({
        where: { id: existing.giteId, userId: ctx.userId },
        include: { options: true },
      })
    : null;

  const selectedIds: string[] = Array.isArray(body.selectedOptionIds) ? body.selectedOptionIds : [];
  const selectedOptions = gite?.options.filter((o) => selectedIds.includes(o.id)) ?? [];

  const updated = await prisma.reservation.update({
    where: { id },
    data: {
      clientFirstName: body.clientFirstName,
      clientLastName: body.clientLastName,
      clientEmail: body.clientEmail,
      clientPhone: body.clientPhone,
      clientAddress: body.clientAddress ?? "",
      clientCity: body.clientCity ?? "",
      clientZipCode: body.clientZipCode ?? "",
      checkIn: new Date(body.checkIn),
      checkOut: new Date(body.checkOut),
      rent: toAmount(body.rent),
      deposit: toAmount(body.deposit),
      cleaningFee: toAmount(body.cleaningFee ?? 90),
      touristTax: toAmount(body.touristTax ?? 1.32),
      notes: body.notes ?? "",
      reservationOptions: {
        deleteMany: {},
        create: selectedOptions.map((o) => ({
          label: o.label,
          price: o.price,
          giteOptionId: o.id,
        })),
      },
    },
  });

  return NextResponse.json(updated);
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const [ctx, err] = await requireAuth();
  if (err) return err;

  const existing = await prisma.reservation.findFirst({
    where: { id, OR: [{ gite: { userId: ctx.userId } }, { guesthouse: { userId: ctx.userId } }] },
  });
  if (!existing) return NextResponse.json({ error: "Réservation introuvable" }, { status: 404 });

  await prisma.reservation.delete({ where: { id } });

  return NextResponse.json({ success: true });
}

function toAmount(value: unknown): number | null {
  const n = parseFloat(String(value));
  return Number.isFinite(n) ? n : null;
}
