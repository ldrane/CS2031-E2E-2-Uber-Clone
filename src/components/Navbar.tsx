import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/login');
  }

  return (
    <header className="border-b border-neutral-200 bg-white">
      <div className="mx-auto flex max-w-4xl items-center justify-between px-4 py-3">
        <div className="flex items-center gap-4">
          <Link to="/" className="text-lg font-bold text-neutral-900">
            🚗 Uber Clone
          </Link>
          {user && (
            <Link
              to="/history"
              className="text-sm font-medium text-neutral-600 hover:text-neutral-900"
            >
              Historial
            </Link>
          )}
        </div>

        <div className="flex items-center gap-3">
          {user && (
            <>
              <span className="hidden text-sm text-neutral-600 sm:inline">
                {user.firstName} · {user.role === 'PASSENGER' ? 'Pasajero' : 'Conductor'}
              </span>
              <button
                onClick={handleLogout}
                className="rounded-lg border border-neutral-300 px-3 py-1.5 text-sm font-medium text-neutral-700 transition hover:bg-neutral-100"
              >
                Cerrar sesión
              </button>
            </>
          )}
        </div>
      </div>
    </header>
  );
}  