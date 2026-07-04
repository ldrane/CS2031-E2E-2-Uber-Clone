// Muestra pickup, dropoff, estado y conductor asignado (o "buscando
// conductor..." si driver es null). Si el viaje está COMPLETED y sin
// passengerRating, muestra el formulario de calificación. Hace polling
// cada 4s mientras el estado sea PENDING o IN_PROGRESS (useTripPolling).

import { useState } from 'react';
import type { FormEvent } from 'react';
import { useParams } from 'react-router-dom';
import { useTripPolling } from '../hooks/useTripPolling';
import * as api from '../api';
import StatusBadge from '../components/StatusBadge';
import StarRating from '../components/StarRating';
import Button from '../components/Button';
import type { ApiError } from '../types';
import axios from 'axios';

export default function PassengerTripDetailPage() {
  const { id } = useParams<{ id: string }>();
  const tripId = Number(id);
  const { trip, loading, error, setTrip } = useTripPolling(tripId);

  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [rateError, setRateError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleRate(e: FormEvent) {
    e.preventDefault();
    setRateError(null);
    setSubmitting(true);
    try {
      const updated = await api.rateTrip(tripId, { rating, comment: comment || undefined });
      setTrip(updated);
    } catch (err) {
      if (axios.isAxiosError<ApiError>(err)) {
        setRateError(err.response?.data?.error ?? 'No se pudo enviar la calificación.');
      } else {
        setRateError('No se pudo enviar la calificación.');
      }
    } finally {
      setSubmitting(false);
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

  const isPolling = trip.status === 'PENDING' || trip.status === 'IN_PROGRESS';
  const canRate = trip.status === 'COMPLETED' && trip.passengerRating === null;

  return (
    <div className="mx-auto max-w-lg px-4 py-8">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-neutral-900">
          Viaje #{trip.id}
        </h1>
        <StatusBadge status={trip.status} />
      </div>

      {isPolling && (
        <p className="mt-1 text-xs text-neutral-400">Actualizando automáticamente...</p>
      )}

      <div className="mt-6 rounded-xl border border-neutral-200 p-4">
        <p className="text-sm text-neutral-500">Origen</p>
        <p className="font-medium text-neutral-900">{trip.pickupAddress}</p>

        <p className="mt-3 text-sm text-neutral-500">Destino</p>
        <p className="font-medium text-neutral-900">{trip.dropoffAddress}</p>
      </div>

      <div className="mt-4 rounded-xl border border-neutral-200 p-4">
        <p className="text-sm text-neutral-500">Conductor</p>
        {trip.driver ? (
          <p className="font-medium text-neutral-900">
            {trip.driver.firstName} {trip.driver.lastName} · ★ {trip.driver.rating.toFixed(1)}
          </p>
        ) : (
          <p className="italic text-neutral-500">Buscando conductor...</p>
        )}
      </div>

      {trip.status === 'COMPLETED' && trip.passengerRating !== null && (
        <div className="mt-4 rounded-xl border border-neutral-200 p-4">
          <p className="text-sm text-neutral-500">Tu calificación</p>
          <p className="font-medium text-amber-500">{'★'.repeat(trip.passengerRating)}</p>
          {trip.ratingComment && (
            <p className="mt-1 text-sm text-neutral-700">{trip.ratingComment}</p>
          )}
        </div>
      )}

      {canRate && (
        <form onSubmit={handleRate} className="mt-4 rounded-xl border border-neutral-200 p-4">
          <p className="mb-2 text-sm font-semibold text-neutral-900">
            Califica tu viaje
          </p>
          <StarRating value={rating} onChange={setRating} />
          <textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Comentario (opcional)"
            rows={2}
            className="mt-3 w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm outline-none focus:border-neutral-500"
          />
          {rateError && <p className="mt-2 text-sm text-red-600">{rateError}</p>}
          <Button type="submit" loading={submitting} className="mt-3 w-full">
            Enviar calificación
          </Button>
        </form>
      )}
    </div>
  );
}
