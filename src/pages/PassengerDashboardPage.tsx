// Muestra el nombre del usuario, botón para pedir viaje y lista de sus
// viajes con badge de estado. Usa el hook useTrips (GET /trips) y
// list rendering con map, tal como se enseñó con StudentList.

import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTrips } from '../hooks/useTrips';
import TripCard from '../components/TripCard';
import Button from '../components/Button';

export default function PassengerDashboardPage() {
  const { user } = useAuth();
  const { trips, loading, error } = useTrips('PASSENGER');

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-neutral-900">
            Hola, {user?.firstName} 👋
          </h1>
          <p className="text-sm text-neutral-500">¿A dónde vamos hoy?</p>
        </div>
        <Link to="/passenger/request">
          <Button>+ Pedir viaje</Button>
        </Link>
      </div>

      <h2 className="mt-8 mb-3 text-lg font-semibold text-neutral-900">
        Mis viajes
      </h2>

      {loading && <p className="text-sm text-neutral-500">Cargando viajes...</p>}
      {error && <p className="text-sm text-red-600">{error}</p>}

      {!loading && !error && trips.length === 0 && (
        <div className="rounded-xl border border-dashed border-neutral-300 p-8 text-center text-sm text-neutral-500">
          Todavía no has pedido ningún viaje.
        </div>
      )}

      <div className="flex flex-col gap-3">
        {trips.map((trip) => (
          <Link key={trip.id} to={`/passenger/trips/${trip.id}`}>
            <TripCard trip={trip} />
          </Link>
        ))}
      </div>
    </div>
  );
}
