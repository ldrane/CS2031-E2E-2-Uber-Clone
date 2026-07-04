//Tabla de viajes pasados para ambos roles (GET /trips para PASSENGER, GET /trips/my para DRIVER) con filtro
// por estado (conditional rendering sobre un array filtrado con .filter).

import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTrips } from '../hooks/useTrips';
import StatusBadge from '../components/StatusBadge';
import type { TripStatus } from '../types';

type StatusFilter = TripStatus | 'ALL';

export default function HistoryPage() {
  const { user } = useAuth();
  const role = user!.role;
  const { trips, loading, error } = useTrips(role);

  const [filter, setFilter] = useState<StatusFilter>('ALL');

  const filteredTrips = filter === 'ALL' ? trips : trips.filter((trip) => trip.status === filter);
  const detailBasePath = role === 'PASSENGER' ? '/passenger/trips' : '/driver/trips';

  const filters: { value: StatusFilter; label: string }[] = [
    { value: 'ALL', label: 'Todos' },
    { value: 'PENDING', label: 'Pendientes' },
    { value: 'IN_PROGRESS', label: 'En curso' },
    { value: 'COMPLETED', label: 'Completados' },
  ];

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <h1 className="text-2xl font-bold text-neutral-900">Historial de viajes</h1>

      <div className="mt-4 flex gap-2">
        {filters.map((f) => (
          <button
            key={f.value}
            onClick={() => setFilter(f.value)}
            className={`rounded-full px-3 py-1.5 text-sm font-medium transition ${
              filter === f.value
                ? 'bg-neutral-900 text-white'
                : 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {loading && <p className="mt-6 text-sm text-neutral-500">Cargando historial...</p>}
      {error && <p className="mt-6 text-sm text-red-600">{error}</p>}

      {!loading && !error && (
        <div className="mt-6 overflow-hidden rounded-xl border border-neutral-200">
          <table className="w-full text-left text-sm">
            <thead className="bg-neutral-50 text-neutral-500">
              <tr>
                <th className="px-4 py-2 font-medium">Viaje</th>
                <th className="px-4 py-2 font-medium">Ruta</th>
                <th className="px-4 py-2 font-medium">{role === 'PASSENGER' ? 'Conductor' : 'Pasajero'}</th>
                <th className="px-4 py-2 font-medium">Estado</th>
              </tr>
            </thead>
            <tbody>
              {filteredTrips.map((trip) => {
                const other = role === 'PASSENGER' ? trip.driver : trip.passenger;
                return (
                  <tr
                    key={trip.id}
                    className="border-t border-neutral-200 hover:bg-neutral-50"
                  >
                    <td className="px-4 py-2">
                      <Link to={`${detailBasePath}/${trip.id}`} className="font-medium text-neutral-900 underline">
                        #{trip.id}
                      </Link>
                    </td>
                    <td className="px-4 py-2 text-neutral-700">
                      {trip.pickupAddress} → {trip.dropoffAddress}
                    </td>
                    <td className="px-4 py-2 text-neutral-700">
                      {other ? `${other.firstName} ${other.lastName}` : '—'}
                    </td>
                    <td className="px-4 py-2">
                      <StatusBadge status={trip.status} />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          {filteredTrips.length === 0 && (
            <p className="p-6 text-center text-sm text-neutral-500">No hay viajes con este filtro.</p>
          )}
        </div>
      )}
    </div>
  );
}
