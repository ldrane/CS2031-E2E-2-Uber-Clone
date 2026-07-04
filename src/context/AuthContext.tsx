// Contexto de autenticación, construido con patrón 
// (createContext + Provider + hook custom useContext).
// Guarda el usuario autenticado (obtenido con GET /users/me) y expone
// login/register/logout para que cualquier página pueda usarlos sin
// tener que repetir la lógica de localStorage en cada componente.

import { createContext, useContext, useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import * as api from '../api';
import type { LoginPayload, RegisterPayload, User } from '../types';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (payload: LoginPayload) => Promise<User>;
  register: (payload: RegisterPayload) => Promise<User>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<User | null>(null);
  // "loading" evita parpadeos: mientras se valida el token guardado no
  // sabemos todavía si hay sesión activa o no.
  const [loading, setLoading] = useState(true);

  // Al montar la app, si ya hay un token guardado de una sesión anterior,
  // se intenta recuperar el usuario para no obligar a loguearse de nuevo.
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      setLoading(false);
      return;
    }
    api
      .getMe()
      .then(setUser)
      .catch(() => localStorage.removeItem('token'))
      .finally(() => setLoading(false));
  }, []);

  async function login(payload: LoginPayload) {
    const { token } = await api.login(payload);
    localStorage.setItem('token', token);
    const me = await api.getMe();
    setUser(me);
    return me;
  }

  async function register(payload: RegisterPayload) {
    const { token } = await api.register(payload);
    localStorage.setItem('token', token);
    const me = await api.getMe();
    setUser(me);
    return me;
  }

  function logout() {
    localStorage.removeItem('token');
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth debe usarse dentro de un AuthProvider');
  }
  return context;
}
