// Debe mostrar su propio rating, la lista de viajes PENDING con botón "Aceptar"
// y resaltar al inicio el viaje activo (IN_PROGRESS) con botón "Completar viaje".

import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { usePendingTrips, useTrips } from '../hooks/useTrips';
import * as api from '../api';
import TripCard from '../components/TripCard';
import Button from '../components/Button';
import type { ApiError } from '../types';
import axios from 'axios';

export default function DriverDashboardPage() {
  const { user } = useAuth();
  const { trips: pendingTrips, loading: pendingLoading, error: pendingError, refetch: refetchPending } =
    usePendingTrips();
  const { trips: myTrips, loading: myLoading, refetch: refetchMy } = useTrips('DRIVER');

  const [acceptingId, setAcceptingId] = useState<number | null>(null);
  const [completingId, setCompletingId] = useState<number | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  // El viaje activo del conductor es el único que puede estar IN_PROGRESS
  // a la vez (el backend lo marca "not available" al aceptar uno).
  const activeTrip = myTrips.find((trip) => trip.status === 'IN_PROGRESS');
  const completedTrips = myTrips.filter((trip) => trip.status === 'COMPLETED');

  async function handleAccept(id: number) {
    setActionError(null);
    setAcceptingId(id);
    try {
      await api.acceptTrip(id);
      await Promise.all([refetchPending(), refetchMy()]);
    } catch (err) {
      if (axios.isAxiosError<ApiError>(err)) {
        setActionError(err.response?.data?.error ?? 'No se pudo aceptar el viaje.');
      } else {
        setActionError('No se pudo aceptar el viaje.');
      }
    } finally {
      setAcceptingId(null);
    }
  }

  async function handleComplete(id: number) {
    setActionError(null);
    setCompletingId(id);
    try {
      await api.completeTrip(id);
      await refetchMy();
    } catch (err) {
      if (axios.isAxiosError<ApiError>(err)) {
        setActionError(err.response?.data?.error ?? 'No se pudo completar el viaje.');
      } else {
        setActionError('No se pudo completar el viaje.');
      }
    } finally {
      setCompletingId(null);
    }
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-neutral-900">
            Hola, {user?.firstName} 👋
          </h1>
          <p className="text-sm text-neutral-500">
            Tu rating: <span className="font-semibold text-amber-500">★ {user?.rating.toFixed(1)}</span>
            {' · '}
            {user?.available ? 'Disponible' : 'En viaje'}
          </p>
        </div>
      </div>

      {actionError && <p className="mt-4 text-sm text-red-600">{actionError}</p>}

      {/* Viaje activo, destacado al inicio */}
      {activeTrip && (
        <section className="mt-6">
          <h2 className="mb-3 text-lg font-semibold text-neutral-900">
            Viaje activo
          </h2>
          <Link to={`/driver/trips/${activeTrip.id}`}>
            <TripCard trip={activeTrip}>
              <Button
                variant="secondary"
                onClick={(e) => {
                  e.preventDefault();
                  handleComplete(activeTrip.id);
                }}
                loading={completingId === activeTrip.id}
              >
                Completar viaje
              </Button>
            </TripCard>
          </Link>
        </section>
      )}

      {/* Viajes pendientes por aceptar (solo si no hay uno activo ya) */}
      <section className="mt-8">
        <h2 className="mb-3 text-lg font-semibold text-neutral-900">
          Viajes disponibles
        </h2>

        {pendingLoading && <p className="text-sm text-neutral-500">Buscando viajes...</p>}
        {pendingError && <p className="text-sm text-red-600">{pendingError}</p>}

        {!pendingLoading && pendingTrips.length === 0 && (
          <div className="rounded-xl border border-dashed border-neutral-300 p-8 text-center text-sm text-neutral-500">
            No hay viajes pendientes en este momento.
          </div>
        )}

        <div className="flex flex-col gap-3">
          {pendingTrips.map((trip) => (
            <TripCard key={trip.id} trip={trip}>
              <Button
                onClick={() => handleAccept(trip.id)}
                loading={acceptingId === trip.id}
                disabled={!!activeTrip}
              >
                Aceptar
              </Button>
            </TripCard>
          ))}
        </div>
      </section>

      {/* Historial de completados */}
      <section className="mt-8">
        <h2 className="mb-3 text-lg font-semibold text-neutral-900">
          Completados recientemente
        </h2>
        {myLoading && <p className="text-sm text-neutral-500">Cargando historial...</p>}
        <div className="flex flex-col gap-3">
          {completedTrips.slice(0, 3).map((trip) => (
            <Link key={trip.id} to={`/driver/trips/${trip.id}`}>
              <TripCard trip={trip} />
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
