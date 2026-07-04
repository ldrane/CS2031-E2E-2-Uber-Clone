// Interfaces TypeScript que describen la forma de los datos que expone el backend.
// Deben coincidir con los DTOs (records) del backend: UserResponse y TripResponse.

export type Role = 'PASSENGER' | 'DRIVER';

export type TripStatus = 'PENDING' | 'IN_PROGRESS' | 'COMPLETED';

export interface User {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  role: Role;
  available: boolean;
  rating: number;
}

export interface Trip {
  id: number;
  status: TripStatus;
  pickupAddress: string;
  dropoffAddress: string;
  requestedAt: string; // ISO 8601
  acceptedAt: string | null;
  completedAt: string | null;
  passenger: User;
  driver: User | null;
  passengerRating: number | null;
  ratingComment: string | null;
}

// --- Payloads (lo que el frontend envía en cada request) ---

export interface RegisterPayload {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  role: Role;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface AuthResponse {
  token: string;
}

export interface CreateTripPayload {
  pickupAddress: string;
  dropoffAddress: string;
}

export interface RateTripPayload {
  rating: number;
  comment?: string;
}

// Forma de los errores que devuelve el backend: { "error": "mensaje" } (los errores de validación usan el nombre del campo como clave)
export interface ApiError {
  error?: string;
  [field: string]: string | undefined;
}
