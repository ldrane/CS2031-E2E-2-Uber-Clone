// Hook que trae el detalle de un viaje (GET /trips/{id}) y, mientras el
// viaje esté PENDING o IN_PROGRESS, vuelve a pedirlo cada 4 segundos con
// setInterval alineado a lo indica el README para simular tracking en
// tiempo real sin usar WebSockets.

import { useEffect, useState } from 'react';
import * as api from '../api';
import type { Trip } from '../types';

const POLLING_MS = 4000;

export function useTripPolling(tripId: number) {
  const [trip, setTrip] = useState<Trip | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let intervalId: number | undefined;
    let cancelled = false;

    async function fetchTrip() {
      try {
        const data = await api.getTripById(tripId);
        if (cancelled) return;
        setTrip(data);
        setError(null);

        // Si el viaje ya terminó, detenemos el polling: no tiene sentido
        // seguir preguntando por un estado que ya no va a cambiar.
        if (data.status === 'COMPLETED' && intervalId) {
          window.clearInterval(intervalId);
        }
      } catch {
        if (!cancelled) setError('No se pudo cargar el viaje.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    fetchTrip();
    intervalId = window.setInterval(fetchTrip, POLLING_MS);

    return () => {
      cancelled = true;
      if (intervalId) window.clearInterval(intervalId);
    };
  }, [tripId]);

  return { trip, loading, error, setTrip };
}
