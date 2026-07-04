// Muestra pickup, dropoff y datos del pasajero. Botón "Completar viaje" si
// el estado es IN_PROGRESS. Muestra resumen tras completar.

import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useTripPolling } from '../hooks/useTripPolling';
import * as api from '../api';
import StatusBadge from '../components/StatusBadge';
import Button from '../components/Button';
import type { ApiError } from '../types';
import axios from 'axios';

export default function DriverTripDetailPage() {
  const { id } = useParams<{ id: string }>();
  const tripId = Number(id);
  const { trip, loading, error, setTrip } = useTripPolling(tripId);
  const navigate = useNavigate();

  const [completing, setCompleting] = useState(false);
  const [completeError, setCompleteError] = useState<string | null>(null);

  async function handleComplete() {
    setCompleteError(null);
    setCompleting(true);
    try {
      const updated = await api.completeTrip(tripId);
      setTrip(updated);
    } catch (err) {
      if (axios.isAxiosError<ApiError>(err)) {
        setCompleteError(err.response?.data?.error ?? 'No se pudo completar el viaje.');
      } else {
        setCompleteError('No se pudo completar el viaje.');
      }
    } finally {
      setCompleting(false);
    }
  }

  if (loading) {
    return <p className="mx-auto max-w-lg px-4 py-8 text-sm text-neutral-500">Cargando viaje...</p>;
  }

  if (error || !trip) {
    return (
      <p className="mx-auto max-w-lg px-4 py-8 text-sm text-red-600">
        {error ?? 'Viaje no encontrado.'}
      </p>
    );
  }

  return (
    <div className="mx-auto max-w-lg px-4 py-8">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-neutral-900">
          Viaje #{trip.id}
        </h1>
        <StatusBadge status={trip.status} />
      </div>

      <div className="mt-6 rounded-xl border border-neutral-200 p-4">
        <p className="text-sm text-neutral-500">Origen</p>
        <p className="font-medium text-neutral-900">{trip.pickupAddress}</p>

        <p className="mt-3 text-sm text-neutral-500">Destino</p>
        <p className="font-medium text-neutral-900">{trip.dropoffAddress}</p>
      </div>

      <div className="mt-4 rounded-xl border border-neutral-200 p-4">
        <p className="text-sm text-neutral-500">Pasajero</p>
        <p className="font-medium text-neutral-900">
          {trip.passenger.firstName} {trip.passenger.lastName}
        </p>
        <p className="text-sm text-neutral-500">{trip.passenger.email}</p>
      </div>

      {trip.status === 'IN_PROGRESS' && (
        <>
          {completeError && (
            <p className="mt-4 text-sm text-red-600">{completeError}</p>
          )}
          <Button onClick={handleComplete} loading={completing} className="mt-4 w-full">
            Completar viaje
          </Button>
        </>
      )}

      {trip.status === 'COMPLETED' && (
        <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 p-4">
          <p className="text-sm font-semibold text-emerald-800">
            Viaje completado ✅
          </p>
          {trip.passengerRating !== null ? (
            <p className="mt-1 text-sm text-emerald-700">
              Calificación del pasajero: {'★'.repeat(trip.passengerRating)}
              {trip.ratingComment && ` — "${trip.ratingComment}"`}
            </p>
          ) : (
            <p className="mt-1 text-sm text-emerald-700">
              El pasajero aún no ha calificado este viaje.
            </p>
          )}
          <Button variant="secondary" onClick={() => navigate('/driver')} className="mt-3">
            Volver al dashboard
          </Button>
        </div>
      )}
    </div>
  );
}
