// Muestra los conductores disponibles (GET /drivers/available) antes de
// confirmar, formulario con origen/destino, llama POST /trips y redirige
// al detalle del viaje recién creado.

import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import * as api from '../api';
import type { ApiError, User } from '../types';
import Button from '../components/Button';
import axios from 'axios';

export default function RequestTripPage() {
  const navigate = useNavigate();

  const [drivers, setDrivers] = useState<User[]>([]);
  const [driversLoading, setDriversLoading] = useState(true);

  const [pickupAddress, setPickupAddress] = useState('');
  const [dropoffAddress, setDropoffAddress] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Se cargan los conductores disponibles apenas se entra a la pantalla,
  // así el pasajero sabe si hay oferta antes de pedir el viaje.
  useEffect(() => {
    api
      .getAvailableDrivers()
      .then(setDrivers)
      .finally(() => setDriversLoading(false));
  }, []);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const trip = await api.createTrip({ pickupAddress, dropoffAddress });
      navigate(`/passenger/trips/${trip.id}`);
    } catch (err) {
      if (axios.isAxiosError<ApiError>(err)) {
        setError(err.response?.data?.error ?? 'No se pudo solicitar el viaje.');
      } else {
        setError('No se pudo solicitar el viaje.');
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-md px-4 py-8">
      <h1 className="text-2xl font-bold text-neutral-900">Pedir un viaje</h1>

      <section className="mt-6">
        <h2 className="mb-2 text-sm font-semibold text-neutral-700">
          Conductores disponibles
        </h2>

        {driversLoading && <p className="text-sm text-neutral-500">Buscando conductores...</p>}

        {!driversLoading && drivers.length === 0 && (
          <p className="rounded-lg border border-dashed border-neutral-300 p-4 text-sm text-neutral-500">
            No hay conductores disponibles en este momento. Igual puedes pedir el viaje: quedará
            pendiente hasta que uno se libere.
          </p>
        )}

        <ul className="flex flex-col gap-2">
          {drivers.map((driver) => (
            <li
              key={driver.id}
              className="flex items-center justify-between rounded-lg border border-neutral-200 px-3 py-2 text-sm "
            >
              <span className="text-neutral-80">
                {driver.firstName} {driver.lastName}
              </span>
              <span className="text-amber-500">★ {driver.rating.toFixed(1)}</span>
            </li>
          ))}
        </ul>
      </section>

      <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-4">
        <div>
          <label htmlFor="pickup" className="mb-1 block text-sm font-medium text-neutral-700 ">
            Origen
          </label>
          <input
            id="pickup"
            required
            value={pickupAddress}
            onChange={(e) => setPickupAddress(e.target.value)}
            placeholder="Av. Javier Prado 100"
            className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm outline-none focus:border-neutral-500"
          />
        </div>

        <div>
          <label htmlFor="dropoff" className="mb-1 block text-sm font-medium text-neutral-700">
            Destino
          </label>
          <input
            id="dropoff"
            required
            value={dropoffAddress}
            onChange={(e) => setDropoffAddress(e.target.value)}
            placeholder="Miraflores, Lima"
            className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm outline-none focus:border-neutral-500"
          />
        </div>

        {error && <p className="text-sm text-red-600">{error}</p>}

        <Button type="submit" loading={submitting} className="w-full">
          Confirmar viaje
        </Button>
      </form>
    </div>
  );
}
