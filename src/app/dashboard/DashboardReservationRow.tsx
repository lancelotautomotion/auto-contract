'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { X } from "lucide-react";
import { confirmDialog, notify } from "./_ui/Dialog";

interface Props {
  id: string;
  clientFirstName: string;
  clientLastName: string;
  clientEmail: string;
  checkIn: string;
  checkOut: string;
  contractStatus: string | null;
  isLast: boolean;
}

export default function DashboardReservationRow({
  id, clientFirstName, clientLastName, clientEmail,
  checkIn, checkOut, contractStatus,
}: Props) {
  const router = useRouter();
  const [deleting, setDeleting] = useState(false);

  const fmt = (d: string) => new Date(d).toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' });

  const initials = `${clientFirstName[0] ?? ''}${clientLastName[0] ?? ''}`.toUpperCase();
  const avClass = ['A','E','I','O','U','B','D','F','H','J','L','N','P','R'].includes(clientLastName[0]?.toUpperCase() ?? '') ? 'g' : 'v';

  const pillClass = contractStatus === 'SIGNED' ? 'pill-g' : contractStatus === 'GENERATED' ? 'pill-v' : 'pill-a';
  const pillLabel = contractStatus === 'SIGNED' ? 'Signé' : contractStatus === 'GENERATED' ? 'À signer' : 'En attente';

  async function handleDelete(e: React.MouseEvent) {
    e.stopPropagation();
    await confirmDialog({
      title: `Supprimer la réservation de ${clientFirstName} ${clientLastName} ?`,
      message: 'Le contrat associé sera également supprimé. Cette action est définitive.',
      confirmLabel: 'Supprimer',
      action: async () => {
        const res = await fetch(`/api/reservations/${id}`, { method: 'DELETE' });
        if (!res.ok) return 'La suppression n’a pas abouti. Réessayez dans un instant.';
        setDeleting(true);
        notify('Réservation supprimée');
        router.refresh();
      },
    });
  }

  return (
    <tr onClick={() => router.push(`/dashboard/reservations/${id}`)}>
      <td>
        <div className="client-cell">
          <div className={`client-av ${avClass}`}>{initials}</div>
          <div>
            <div className="client-name-primary">{clientFirstName} {clientLastName}</div>
            <div className="client-email-sub">{clientEmail}</div>
          </div>
        </div>
      </td>
      <td>{fmt(checkIn)}</td>
      <td>{fmt(checkOut)}</td>
      <td><span className={`pill ${pillClass}`}>{pillLabel}</span></td>
      <td>
        <button
          className="action-btn"
          onClick={handleDelete}
          disabled={deleting}
          title="Supprimer"
        >
          <X size={12} strokeWidth={1.4} />
        </button>
      </td>
    </tr>
  );
}
