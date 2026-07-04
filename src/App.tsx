// src/App.tsx
// Componente raíz: monta el provider de autenticación y define el
// enrutamiento de la aplicación con React Router

import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';

import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import PassengerDashboardPage from './pages/PassengerDashboardPage';
import RequestTripPage from './pages/RequestTripPage';
import PassengerTripDetailPage from './pages/PassengerTripDetailPage';
import DriverDashboardPage from './pages/DriverDashboardPage';
import DriverTripDetailPage from './pages/DriverTripDetailPage';
import HistoryPage from './pages/HistoryPage';

// La ruta raíz "/" redirige según si hay sesión y el rol del usuario.
function HomeRedirect() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center text-neutral-500">
        Cargando...
      </div>
    );
  }

  if (!user) return <Navigate to="/login" replace />;
  return <Navigate to={user.role === 'PASSENGER' ? '/passenger' : '/driver'} replace />;
}

function AppLayout() {
  return (
    <div className="min-h-screen bg-neutral-50">
      <Navbar />
      <Routes>
        <Route path="/" element={<HomeRedirect />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        {/* Vista pasajero */}
        <Route
          path="/passenger"
          element={
            <ProtectedRoute role="PASSENGER">
              <PassengerDashboardPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/passenger/request"
          element={
            <ProtectedRoute role="PASSENGER">
              <RequestTripPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/passenger/trips/:id"
          element={
            <ProtectedRoute role="PASSENGER">
              <PassengerTripDetailPage />
            </ProtectedRoute>
          }
        />

        {/* Vista conductor */}
        <Route
          path="/driver"
          element={
            <ProtectedRoute role="DRIVER">
              <DriverDashboardPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/driver/trips/:id"
          element={
            <ProtectedRoute role="DRIVER">
              <DriverTripDetailPage />
            </ProtectedRoute>
          }
        />

        {/* Historial: misma pantalla para ambos roles */}
        <Route
          path="/history"
          element={
            <ProtectedRoute>
              <HistoryPage />
            </ProtectedRoute>
          }
        />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppLayout />
      </BrowserRouter>
    </AuthProvider>
  );
}
