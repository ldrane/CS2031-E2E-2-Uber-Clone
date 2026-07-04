// Componente que envuelve rutas privadas: si no hay sesión, redirige a
// /login. Si se le pasa un "role" y el usuario autenticado no lo cumple,
// lo redirige a su propio dashboard. Usa <Navigate> de React Router,
// que es el equivalente declarativo de useNavigate para redirects en render.

import type { ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import type { Role } from '../types';

interface ProtectedRouteProps {
  children: ReactNode;
  role?: Role;
}

export default function ProtectedRoute({ children, role }: ProtectedRouteProps) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center text-neutral-500">
        Cargando sesión...
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (role && user.role !== role) {
    const home = user.role === 'PASSENGER' ? '/passenger' : '/driver';
    return <Navigate to={home} replace />;
  }

  return <>{children}</>;
}
