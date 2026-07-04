// Componente de tarjeta para un viaje individual. Recibe el viaje por props
// y children opcionales para las acciones (botón Aceptar, Completar, etc.),
// aprovechando "passing JSX as children" tal como se vio en clase.

import type { ReactNode } from 'react';
import type { Trip } from '../types';
import StatusBadge from './StatusBadge';

interface TripCardProps {
  trip: Trip;
  children?: ReactNode;
  onClick?: () => void;
}

export default function TripCard({ trip, children, onClick }: TripCardProps) {
  return (
    <div
      onClick={onClick}
      className={`rounded-xl border border-neutral-200 bg-white p-4 shadow-sm
        onClick ? 'cursor-pointer transition hover:border-neutral-300' : ''
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-sm font-medium text-neutral-900">
            {trip.pickupAddress} → {trip.dropoffAddress}
          </p>
          <p className="mt-1 text-xs text-neutral-500">
            Viaje #{trip.id} · {new Date(trip.requestedAt).toLocaleString('es-PE')}
          </p>
        </div>
        <StatusBadge status={trip.status} />
      </div>

      {children && <div className="mt-3 flex flex-wrap gap-2">{children}</div>}
    </div>
  );
}
