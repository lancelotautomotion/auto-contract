'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Trash2 } from "lucide-react";
import { confirmDialog, notify } from "@/app/dashboard/_ui/Dialog";

export default function DeleteReservationButton({ reservationId, clientName, redirectAfter, essai = false, label = essai ? 'Supprimer cet essai' : 'Supprimer' }: { reservationId: string; clientName: string; redirectAfter?: string; essai?: boolean; label?: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function handleDelete() {
    await confirmDialog({
      title: essai ? 'Supprimer cet essai ?' : `Supprimer la réservation de ${clientName} ?`,
      message: essai
        ? 'La réservation d’essai et son contrat seront retirés de votre planning.'
        : 'Le contrat associé sera également supprimé. Cette action est définitive.',
      confirmLabel: 'Supprimer',
      action: async () => {
        const res = await fetch(`/api/reservations/${reservationId}`, { method: 'DELETE' });
        if (!res.ok) return 'La suppression n’a pas abouti. Réessayez dans un instant.';
        setLoading(true);
        notify(essai ? 'Essai supprimé' : 'Réservation supprimée');
        router.push(redirectAfter ?? '/dashboard/reservations');
        router.refresh();
      },
    });
  }

  return (
      <button
        onClick={handleDelete}
        disabled={loading}
        className="btn btn-danger-outline"
      >
        <Trash2 size={14} strokeWidth={1.4} />
        {loading ? 'Suppression...' : label}
      </button>
  );
}
