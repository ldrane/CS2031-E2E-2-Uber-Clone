import axios from 'axios';
import type {
  AuthResponse,
  CreateTripPayload,
  LoginPayload,
  RateTripPayload,
  RegisterPayload,
  Trip,
  User,
} from './types';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
});

// Interceptor de request: agrega el token guardado en localStorage a cada request.
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Interceptor de response: si el backend responde 401 (token inválido o expirado), limpiamos la sesión y mandamos al usuario de vuelta al login.
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const isAuthEndpoint = error.config?.url?.includes('/auth/');
    if (error.response?.status === 401 && !isAuthEndpoint) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// --- Auth ---

export async function register(payload: RegisterPayload): Promise<AuthResponse> {
  const response = await api.post<AuthResponse>('/auth/register', payload);
  return response.data;
}

export async function login(payload: LoginPayload): Promise<AuthResponse> {
  const response = await api.post<AuthResponse>('/auth/login', payload);
  return response.data;
}

// --- Users ---

export async function getMe(): Promise<User> {
  const response = await api.get<User>('/users/me');
  return response.data;
}

export async function getAvailableDrivers(): Promise<User[]> {
  const response = await api.get<User[]>('/drivers/available');
  return response.data;
}

// --- Trips ---

export async function createTrip(payload: CreateTripPayload): Promise<Trip> {
  const response = await api.post<Trip>('/trips', payload);
  return response.data;
}

// Historial del pasajero autenticado
export async function getMyTrips(): Promise<Trip[]> {
  const response = await api.get<Trip[]>('/trips');
  return response.data;
}

// Historial del conductor autenticado (viajes aceptados y completados)
export async function getMyDriverTrips(): Promise<Trip[]> {
  const response = await api.get<Trip[]>('/trips/my');
  return response.data;
}

// Viajes PENDING disponibles para aceptar (conductor)
export async function getPendingTrips(): Promise<Trip[]> {
  const response = await api.get<Trip[]>('/trips/pending');
  return response.data;
}

export async function getTripById(id: number): Promise<Trip> {
  const response = await api.get<Trip>(`/trips/${id}`);
  return response.data;
}

export async function acceptTrip(id: number): Promise<Trip> {
  const response = await api.patch<Trip>(`/trips/${id}/accept`);
  return response.data;
}

export async function completeTrip(id: number): Promise<Trip> {
  const response = await api.patch<Trip>(`/trips/${id}/complete`);
  return response.data;
}

export async function rateTrip(id: number, payload: RateTripPayload): Promise<Trip> {
  const response = await api.post<Trip>(`/trips/${id}/rate`, payload);
  return response.data;
}

export default api;
