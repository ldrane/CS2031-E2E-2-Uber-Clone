// Hook de estado global de viajes, siguiendo el mismo patrón que vimos en useStudents.ts:
// centraliza el fetch a la API y expone data + loading + error + funciones para refrescar,
//  para que las páginas no dupliquen esa lógica.

import { useCallback, useEffect, useRef, useState } from 'react';
import * as api from '../api';
import type { Role, Trip } from '../types';

// Mismo intervalo que usa useTripPolling.ts para el tracking de un viaje,
// para mantener consistencia en cómo "refresca solo" toda la app.
const POLLING_MS = 4000;

// La bandeja de solicitudes nuevas necesita sentirse instantánea para el
// conductor, así que revisamos con más frecuencia que el resto de vistas.
const PENDING_POLLING_MS = 1500;

// role determina qué endpoint de historial se consulta:
// PASSENGER -> GET /trips    DRIVER -> GET /trips/my
export function useTrips(role: Role) {
  const [trips, setTrips] = useState<Trip[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const isFirstFetch = useRef(true);

  const fetchTrips = useCallback(async () => {
    // Solo mostramos el estado de "cargando" en el fetch inicial: los
    // refrescos automáticos de fondo no deben parpadear la pantalla.
    if (isFirstFetch.current) setLoading(true);
    try {
      const data = role === 'PASSENGER' ? await api.getMyTrips() : await api.getMyDriverTrips();
      setTrips(data);
      setError(null);
    } catch {
      setError('No se pudo cargar la lista de viajes.');
    } finally {
      isFirstFetch.current = false;
      setLoading(false);
    }
  }, [role]);

  useEffect(() => {
    isFirstFetch.current = true;
    fetchTrips();

    // Refresca en segundo plano igual que el polling de detalle de viaje,
    // así el conductor ve sus viajes actualizarse sin necesidad de F5.
    const intervalId = window.setInterval(fetchTrips, POLLING_MS);
    return () => window.clearInterval(intervalId);
  }, [fetchTrips]);

  return { trips, loading, error, refetch: fetchTrips };
}

// Hook equivalente para la bandeja de viajes PENDING del conductor.
export function usePendingTrips() {
  const [trips, setTrips] = useState<Trip[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const isFirstFetch = useRef(true);

  const fetchPending = useCallback(async () => {
    if (isFirstFetch.current) setLoading(true);
    try {
      const data = await api.getPendingTrips();
      setTrips(data);
      setError(null);
    } catch {
      setError('No se pudo cargar la lista de viajes pendientes.');
    } finally {
      isFirstFetch.current = false;
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    isFirstFetch.current = true;
    fetchPending();

    // Polling para que las nuevas solicitudes de pasajeros aparezcan solas
    // en la bandeja del conductor, sin recargar la página.
    const intervalId = window.setInterval(fetchPending, PENDING_POLLING_MS);
    return () => window.clearInterval(intervalId);
  }, [fetchPending]);

  return { trips, loading, error, refetch: fetchPending };
}
