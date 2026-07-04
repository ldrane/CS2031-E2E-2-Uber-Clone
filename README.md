# Uber Clone — Frontend (CS2031)

Frontend en React + TypeScript + Tailwind CSS para consumir el backend de `uber-clone-backend` (Spring Boot).

## Stack

- **Vite** (React + TypeScript)
- **Tailwind CSS v4** (vía `@tailwindcss/vite`, sin `shadcn/ui`)
- **Axios** para consumo de la API
- **React Router** para el enrutamiento
- **Context API + Hooks** (`useState`, `useEffect`, `useContext`) para manejo de estado
- Polling con `setInterval` para simular tracking en tiempo real (sin WebSockets)

## Configuración (.env)

El proyecto usa una variable de entorno para no hardcodear la URL del backend:

```
VITE_API_URL=http://localhost:8080
```

Ya existe un archivo `.env` con este valor. Si el backend corre en otro puerto/host, se debe editar ahí.
`vite.config.ts`/TypeScript ya reconocen `import.meta.env.VITE_API_URL` gracias a
`"types": ["vite/client"]` en `tsconfig.app.json` (no hace falta crear `vite-env.d.ts`).

## Cómo correrlo

1. Levantar el backend (`./mvnw spring-boot:run`, puerto 8080).
2. En esta carpeta:

```bash
npm install
npm run dev
```

3. Abrir `http://localhost:5173`.

## Estructura

```
src/
├── types.ts                     # Interfaces TypeScript (User, Trip, payloads, etc.)
├── api.ts                       # Funciones de acceso a la API (axios) + interceptores
├── App.tsx                      # Enrutamiento (React Router) + Providers
├── main.tsx                     # Punto de entrada
├── context/
│   └── AuthContext.tsx          # Sesión, token, usuario autenticado (useContext)
├── hooks/
│   ├── useTrips.ts              # Estado global de viajes (historial / pendientes)
│   └── useTripPolling.ts        # Detalle de un viaje con polling (setInterval)
├── components/
│   ├── Navbar.tsx
│   ├── ProtectedRoute.tsx
│   ├── Button.tsx
│   ├── StatusBadge.tsx
│   ├── StarRating.tsx
│   └── TripCard.tsx
└── pages/
    ├── LoginPage.tsx
    ├── RegisterPage.tsx
    ├── PassengerDashboardPage.tsx
    ├── RequestTripPage.tsx
    ├── PassengerTripDetailPage.tsx
    ├── DriverDashboardPage.tsx
    ├── DriverTripDetailPage.tsx
    └── HistoryPage.tsx
```

## Cobertura de la rúbrica (20 pts)

| # | Pantalla | Endpoints usados |
|---|---|---|
| 1 | Login / Registro | `POST /auth/register`, `POST /auth/login`, `GET /users/me` |
| 2 | Dashboard pasajero | `GET /users/me`, `GET /trips` |
| 3 | Solicitar viaje | `GET /drivers/available`, `POST /trips` |
| 4 | Detalle de viaje (pasajero) + calificación + polling | `GET /trips/{id}`, `POST /trips/{id}/rate` |
| 5 | Dashboard conductor | `GET /users/me`, `GET /trips/pending`, `GET /trips/my`, `PATCH /trips/{id}/accept` |
| 6 | Detalle de viaje (conductor) | `GET /trips/{id}`, `PATCH /trips/{id}/complete` |
| 7 | Historial con filtro | `GET /trips` (PASSENGER) / `GET /trips/my` (DRIVER) |
