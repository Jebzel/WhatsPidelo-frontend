# WhatsPidelo Frontend

Frontend merchant de **WhatsPidelo** (L2 cuenta + L3 tienda + L4 vitrina). Repo separado del panel staff ([Brou-frontend](https://github.com/Jebzel/Brou-frontend)).

## Stack

- Vite + React 18 + TypeScript
- Tailwind CSS 4 + shadcn/ui
- React Router 7 + TanStack Query
- JWT auth (`whatspidelo_merchant_*` storage keys)

## Inicio rápido

```bash
cp .env.example .env.local
npm install
npm run dev
```

Variables:

| Variable | Descripción |
| --- | --- |
| `VITE_API_BASE_URL` | API base (default prod) |
| `VITE_DEV_MERCHANT_EMAIL` | Email de prueba (solo local, `.env.local`) |
| `VITE_DEV_MERCHANT_PASSWORD` | Password de prueba (solo local) |

## Rutas Sprint 1

| Ruta | Descripción |
| --- | --- |
| `/login` | Login comercio (`POST /login` platform_users) |
| `/account/select` | Selector multi-cuenta |
| `/account/:accountId` | Inicio L2 |
| `/account/:accountId/stores` | Tiendas (placeholder) |
| `/account/:accountId/team` | Equipo (placeholder) |
| `/account/:accountId/subscriptions` | Suscripciones (placeholder) |
| `/account/:accountId/billing` | Facturación (placeholder) |
| `/account/:accountId/settings` | Ajustes (placeholder) |

## Diseño

Marca **BROU**: `#1EE200`, `#000943`, `#006BFF` — no usar `#25D366` como primario.

## Documentación

Ver `docs/WHATSPIDELO_MERCHANT_HANDOFF.md` y `docs/MAPA_NAVEGACION_PANTALLAS.md`.

## API

- Base: https://broutiendasbackend.vercel.app/api/v1
- Swagger: https://broutiendasbackend.vercel.app/docs/v1

## Bloqueante backend (P0)

Merchant login, `GET /me`, RBAC por `accountId`, `GET /account-users?accountId=` — ver handoff §6.

## Referencia staff

Patrones copiados de Brou-frontend: `src/styles/`, `components/ui/`, `lib/api/client.ts`, auth session, ProtectedRoute. **Sin** rutas `/platform/*`.
