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
          <Link
            to="/"
            className="flex items-center gap-2 text-lg font-bold text-neutral-900"
          >
            <svg
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              className="text-neutral-900"
            >
              <path
                d="M12 2C8 2 5 5.2 5 9.2c0 5.4 6 11.8 6.5 12.3a.7.7 0 0 0 1 0C13 21 19 14.6 19 9.2 19 5.2 16 2 12 2Z"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinejoin="round"
              />
              <circle cx="12" cy="9.2" r="2.6" stroke="currentColor" strokeWidth="1.6" />
            </svg>
            Uber clone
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