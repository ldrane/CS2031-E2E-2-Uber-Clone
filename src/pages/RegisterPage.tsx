import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Button from '../components/Button';
import type { ApiError, Role } from '../types';
import axios from 'axios';

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<Role>('PASSENGER');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const user = await register({ firstName, lastName, email, password, role });
      navigate(user.role === 'PASSENGER' ? '/passenger' : '/driver');
    } catch (err) {
      if (axios.isAxiosError<ApiError>(err)) {
        const data = err.response?.data;
        setError(data?.error ?? Object.values(data ?? {})[0] ?? 'No se pudo completar el registro.');
      } else {
        setError('No se pudo completar el registro.');
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto flex min-h-[80vh] max-w-sm flex-col justify-center px-4">
      <h1 className="text-2xl font-bold text-neutral-900">Crear cuenta</h1>
      <p className="mt-1 text-sm text-neutral-500">
        Elige si vas a pedir viajes o a manejarlos.
      </p>

      <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-4">
        <div className="flex gap-3">
          <div className="flex-1">
            <label htmlFor="firstName" className="mb-1 block text-sm font-medium text-neutral-700">
              Nombre
            </label>
            <input
              id="firstName"
              required
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm outline-none focus:border-neutral-500"
            />
          </div>
          <div className="flex-1">
            <label htmlFor="lastName" className="mb-1 block text-sm font-medium text-neutral-700">
              Apellido
            </label>
            <input
              id="lastName"
              required
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm outline-none focus:border-neutral-500"
            />
          </div>
        </div>

        <div>
          <label htmlFor="email" className="mb-1 block text-sm font-medium text-neutral-700">
            Email
          </label>
          <input
            id="email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm outline-none focus:border-neutral-500"
          />
        </div>

        <div>
          <label htmlFor="password" className="mb-1 block text-sm font-medium text-neutral-700">
            Contraseña (mínimo 6 caracteres)
          </label>
          <input
            id="password"
            type="password"
            required
            minLength={6}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm outline-none focus:border-neutral-500"
          />
        </div>

        <div>
          <span className="mb-1 block text-sm font-medium text-neutral-700">
            ¿Cómo vas a usar la app?
          </span>
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setRole('PASSENGER')}
              className={`rounded-lg border px-3 py-2 text-sm font-medium transition ${
                role === 'PASSENGER'
                  ? 'border-neutral-900 bg-neutral-900 text-white'
                  : 'border-neutral-300 text-neutral-700'
              }`}
            >
              🧍 Pasajero
            </button>
            <button
              type="button"
              onClick={() => setRole('DRIVER')}
              className={`rounded-lg border px-3 py-2 text-sm font-medium transition ${
                role === 'DRIVER'
                  ? 'border-neutral-900 bg-neutral-900 text-white'
                  : 'border-neutral-300 text-neutral-700'
              }`}
            >
              🚗 Conductor
            </button>
          </div>
        </div>

        {error && <p className="text-sm text-red-600">{error}</p>}

        <Button type="submit" loading={loading} className="w-full">
          Crear cuenta
        </Button>
      </form>

      <p className="mt-4 text-center text-sm text-neutral-500">
        ¿Ya tienes cuenta?{' '}
        <Link to="/login" className="font-medium text-neutral-900 underline">
          Inicia sesión
        </Link>
      </p>
    </div>
  );
}
