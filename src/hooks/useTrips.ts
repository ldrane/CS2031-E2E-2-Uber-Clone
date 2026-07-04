// Hook de estado global de viajes, siguiendo el mismo patrón que vimos en useStudents.ts:
// centraliza el fetch a la API y expone data + loading + error + funciones para refrescar,
//  para que las páginas no dupliquen esa lógica.

import { useCallback, useEffect, useState } from 'react';
import * as api from '../api';
import type { Role, Trip } from '../types';

// role determina qué endpoint de historial se consulta:
// PASSENGER -> GET /trips    DRIVER -> GET /trips/my
export function useTrips(role: Role) {
  const [trips, setTrips] = useState<Trip[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchTrips = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = role === 'PASSENGER' ? await api.getMyTrips() : await api.getMyDriverTrips();
      setTrips(data);
    } catch {
      setError('No se pudo cargar la lista de viajes.');
    } finally {
      setLoading(false);
    }
  }, [role]);

  useEffect(() => {
    fetchTrips();
  }, [fetchTrips]);

  return { trips, loading, error, refetch: fetchTrips };
}

// Hook equivalente para la bandeja de viajes PENDING del conductor.
export function usePendingTrips() {
  const [trips, setTrips] = useState<Trip[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchPending = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await api.getPendingTrips();
      setTrips(data);
    } catch {
      setError('No se pudo cargar la lista de viajes pendientes.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPending();
  }, [fetchPending]);

  return { trips, loading, error, refetch: fetchPending };
}
