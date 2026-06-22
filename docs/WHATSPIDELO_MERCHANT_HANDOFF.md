# Handoff — WhatsPidelo Merchant (L2 + L3 + L4)

> **Para:** nuevo repo frontend (comercio + tienda + vitrina)  
> **Repo staff L1 ya hecho:** [Jebzel/Brou-frontend](https://github.com/Jebzel/Brou-frontend) (`/platform/*`)  
> **Backend:** [dannyoberto/brouTiendaBackend-danny](https://github.com/dannyoberto/brouTiendaBackend-danny)  
> **API prod:** https://broutiendasbackend.vercel.app/api/v1 · Swagger: https://broutiendasbackend.vercel.app/docs/v1

---

## 1. Qué es qué

| Concepto | Qué es | Repo |
| --- | --- | --- |
| **BROU** | Marca visual + design system (#1EE200, #000943, #006BFF) | Compartido |
| **WhatsPidelo** | Producto SaaS: catálogo + pedidos + WhatsApp | Este nuevo repo |
| **L1 Platform** | Panel staff interno (`/platform/*`) | **Brou-frontend** (ya hecho) |
| **L2 Cuenta** | Dueño/admin del cliente SaaS (`/account/*`) | **Este repo** |
| **L3 Admin tienda** | Operación diaria (`/account/:accountId/stores/:storeId/*`) | **Este repo** |
| **L4 Vitrina** | Tienda pública (`/:storeSlug/*`) | **Este repo** (fase posterior) |

**Decisión:** repo separado del staff. Misma API, mismo design system, distinto dominio de rutas y auth (merchant, no staff).

---

## 2. Prompt para pegar al agente (repo nuevo)

```
Estás creando el frontend MERCHANT de WhatsPidelo (L2 + L3 + L4) en un repo NUEVO, separado del panel staff.

REFERENCIA STAFF (solo copiar patrones, NO mezclar rutas staff):
- Repo: https://github.com/Jebzel/Brou-frontend
- Tiene: Vite + React 18 + TS + Tailwind 4 + shadcn + React Router 7 + TanStack Query
- Rutas staff: /platform/whatspidelo/* — NO incluir en este repo
- Copiar/adaptar: src/styles/theme.css, src/app/components/ui/*, auth-session pattern, api client, format utils

BACKEND (único):
- Base URL: VITE_API_BASE_URL=https://broutiendasbackend.vercel.app/api/v1
- Swagger: https://broutiendasbackend.vercel.app/docs/v1
- Repo backend: https://github.com/dannyoberto/brouTiendaBackend-danny

ALCANCE REPO (orden):
1. Sprint 1: scaffold + auth merchant + layout L2 + /account/select
2. Sprint 2: L2 completo (tiendas, equipo, suscripciones, billing, settings)
3. Sprint 3–N: L3 por módulos (pedidos → productos → clientes → settings)
4. Después: L4 vitrina (/:storeSlug)

RUTAS OBLIGATORIAS — ver sección 4 de este doc.

AUTH:
- Login merchant: POST /login con platform_users (NO platform_staff_users)
- JWT Bearer en Authorization header
- Tras login: resolver memberships → /account/select o /account/:accountId
- Roles membresía: owner | admin | billing | viewer

DISEÑO:
- Marca BROU, NO verde WhatsApp #25D366 como primario
- Inter, tokens en theme.css (copiar de Brou-frontend)
- Login copy: «Brou | WhatsPidelo» o «Acceso comercio»
- Mismo shell admin que L1 (sidebar + header) pero menú L2/L3

NO HACER:
- Rutas /platform/*
- Login staff
- Commits/push sin que el usuario pida
- Crear endpoints inventados — usar Swagger

LEER EN ORDEN:
1. Este archivo (WHATSPIDELO_MERCHANT_HANDOFF.md)
2. docs/MAPA_NAVEGACION_PANTALLAS.md §5 L2, §6 L3, §7 L4
3. docs/REQUISITOS_WHATSPIDELO.md §6 L2, §7 L3, §14 API
4. docs/DISENO_SISTEMA_ESTADO.md

BLOQUEANTES BACKEND (coordinar — sección 6): merchant login, RBAC, account-users scoped, GET /me merchant.

Empieza Sprint 1: repo + package.json + theme + auth merchant + ProtectedRoute + AccountLayout + rutas vacías con placeholders.
```

---

## 3. Cómo crear el repo

### Nombre sugerido
`WhatsPidelo-frontend` o `Brou-merchant-frontend`

### Bootstrap (opción A — recomendada)
1. Clonar/copiar estructura base de Brou-frontend (sin `src/app/pages/platform/*`)
2. Renombrar en `package.json`
3. Limpiar rutas a solo merchant + vitrina

### Bootstrap (opción B)
```bash
npm create vite@latest whatspidelo-frontend -- --template react-ts
# Copiar desde Brou-frontend:
#   src/styles/
#   src/app/components/ui/
#   src/lib/api/client.ts, http-errors.ts, unwrap.ts, utils/format.ts
#   src/lib/auth-session.ts (adaptar keys: whatspidelo_merchant_token)
```

### `.env.example`
```env
VITE_API_BASE_URL=https://broutiendasbackend.vercel.app/api/v1
# VITE_DEV_MERCHANT_EMAIL=
# VITE_DEV_MERCHANT_PASSWORD=
```

### Estructura carpetas sugerida
```
src/
  app/
    components/
      ui/              ← copiar de Brou-frontend
      account-layout.tsx
      store-layout.tsx   ← L3: sidebar tienda + selector tienda
      protected-route.tsx
    context/
      auth-context.tsx
      account-context.tsx   ← accountId activo, rol membresía
      store-context.tsx     ← storeId activo
    hooks/
      use-account-paths.ts
      use-store-paths.ts
    pages/
      auth/            ← login, register, recover
      account/         ← L2
      store/           ← L3
      storefront/      ← L4 (después)
    routes.tsx
  lib/
    api/               ← merchant-scoped clients
    types/
    auth-session.ts
  styles/              ← copiar theme.css, fonts, tailwind
```

---

## 4. Rutas completas

### Auth
| Ruta | Pantalla |
| --- | --- |
| `/login` | Login comercio |
| `/register` | Registro (fase posterior) |
| `/recover` | Recuperar contraseña (fase posterior) |
| `/account/me` | Perfil merchant global |

### L2 — Cuenta (`/account/:accountId`)
| Ruta | Pantalla | Rol mín. |
| --- | --- | --- |
| `/account/select` | Selector si multi-cuenta | todos |
| `/account/:accountId` | Inicio / resumen | viewer |
| `/account/:accountId/stores` | Mis tiendas | viewer |
| `/account/:accountId/stores/new` | Crear tienda | admin |
| `/account/:accountId/team` | Equipo | admin |
| `/account/:accountId/team/invite` | Invitar | admin |
| `/account/:accountId/team/:userId` | Editar rol | admin |
| `/account/:accountId/subscriptions` | Suscripciones tiendas | billing |
| `/account/:accountId/subscriptions/:id` | Detalle | billing |
| `/account/:accountId/billing` | Facturas SaaS | billing |
| `/account/:accountId/billing/invoices/:id` | Detalle factura | billing |
| `/account/:accountId/settings` | Ajustes cuenta | admin |

**Entrada L3:** botón «Administrar» en tienda → `/account/:accountId/stores/:storeId`

### L3 — Admin tienda (`/account/:accountId/stores/:storeId`)
Prefijo completo en todas las rutas L3.

| Módulo | Rutas relativas |
| --- | --- |
| Dashboard | `/` |
| Pedidos | `/orders`, `/orders/board`, `/orders/:orderPublicId` |
| Clientes | `/customers`, `/customers/:customerId` |
| Productos | `/products`, `/products/new`, `/products/:id`, `/variants`, `/options`, `/media`, `/extras`, `/relations` |
| Categorías | `/categories`, `/categories/:id` |
| Medios | `/media`, `/media/:id` |
| Extras | `/extras`, `/extras/groups/:groupId` |
| Cupones | `/coupons`, `/coupons/:id` *(API pendiente)* |
| Checkout | `/delivery-zones`, `/payment-methods`, `/currencies`, `/checkout-fields` *(varios pendientes)* |
| Settings | `/settings`, `/settings/hours`, `/settings/banners`, `/settings/appearance` |

### L4 — Vitrina (repo mismo, fase 5)
| Ruta | API |
| --- | --- |
| `/:storeSlug` | `GET public/stores/:slug/catalog` |
| `/:storeSlug/checkout` | `POST public/stores/:slug/orders` |
| `/:storeSlug/order/:orderPublicId` | confirmación |

---

## 5. Matriz permisos (UI + API)

### L2 — por rol en `account_users`
| Pantalla | owner | admin | billing | viewer |
| --- | --- | --- | --- | --- |
| Inicio | ✅ | ✅ | ✅ | 👁 |
| Tiendas | ✅ | ✅ | 👁 | 👁 |
| Crear tienda | ✅ | ✅ | ❌ | ❌ |
| Equipo | ✅ | ✅ | ❌ | ❌ |
| Suscripciones | ✅ | 👁 | ✅ | ❌ |
| Facturación | ✅ | 👁 | ✅ | ❌ |
| Ajustes | ✅ | ✅ | ❌ | ❌ |

### L3 — roles tienda (definir con backend; base doc)
Operación catálogo/pedidos: owner, admin. Billing/viewer restringido en mutaciones.

---

## 6. Texto para BACKEND (copiar a Danny)

```
Hola — arrancamos frontend merchant WhatsPidelo (L2 + L3) en repo aparte del panel staff.
Staff L1 ya consume la API en prod. Necesitamos pulir esto para L2/L3:

━━━ P0 — BLOQUEANTES L2 ━━━

1) Auth merchant en POST /login
   - Hoy solo autentica platform_staff_users.
   - Necesitamos login de platform_users (comercio) con JWT distinto o claims que identifiquen userType=merchant.
   - Response mínima: token, expiresIn/exp, user { id, email, fullname }, memberships[] { accountId, role, accountName }.

2) GET /me (merchant)
   - Perfil + lista de cuentas donde es miembro + rol en cada una.
   - Para /account/select y gates de UI.

3) RBAC en todos los endpoints merchant
   - Validar que el JWT solo accede a accountId/storeId de sus memberships.
   - Roles: owner | admin | billing | viewer (account_users).
   - Staff super_admin ≠ merchant; no mezclar.

4) GET /account-users?accountId=
   - Hoy GET /account-users devuelve TODO cross-tenant.
   - L2 tab Equipo y L1 lo necesitan filtrado server-side.

━━━ P1 — IMPORTANTE PARA L2 UX ━━━

5) GET /platform-accounts/:id/dashboard o agregados cuenta
   - Resumen L2 inicio: tiendas activas, suscripción, facturas pendientes.

6) Invitar miembro
   - Flujo: crear platform-user + account-user + email invitación (o token set-password).
   - Hoy son 2–3 calls manuales desde staff.

7) Paginación/filtros estándar
   - Query params: page, limit, q, status en listados (stores, orders, products…).

8) Alta atómica cuenta + owner (opcional)
   - Para onboarding; staff L1 ya orquesta 3 calls.

━━━ P1 — L3 (módulos con API parcial) ━━━

9) Confirmar scope storeId en TODOS los endpoints L3:
   - store-orders, store-products, store-customers, store-media, store-settings, etc.
   - Merchant token solo stores de su accountId.

10) Dashboard tienda
    - GET agregado: pedidos hoy, pendientes, ventas período (o documentar queries).

11) Endpoints que NO existen (bloquean pantallas L3):
    - store-coupons (CRUD)
    - store-delivery-zones
    - store-payment-methods (tienda)
    - store-checkout-fields
    - store-product-relations
    - store-banners (settings/banners)
    - Invitar/set-password merchant self-service

━━━ P2 — SEGURIDAD / L1 deuda que afecta merchant ━━━

12) Suspensión con auditoría: POST …/suspend { motivo, notifyOwner }
13) JWT denylist o refresh tokens (logout real)
14) Rate limit POST /login
15) Validación slug tienda server-side: ^[a-z0-9]+(?:-[a-z0-9]+)*$ (anti open-redirect)
16) X-Brou-Product: cuando filtren multi-producto, validar header vs entitlements JWT

━━━ YA EXISTE (Swagger) — L3 puede arrancar con esto ━━━

store-products, variants, options, categories, store-orders, store-customers,
store-media, store-extras, store-extra-groups, store-settings, store-operating-hours,
store-currency-settings, currencies, order-statuses (lectura),
public/stores/:slug/catalog|is-open|orders (L4)

Referencia contratos: https://broutiendasbackend.vercel.app/docs/v1-json
Doc front: Brou-frontend/docs/REQUISITOS_WHATSPIDELO.md §14

Prioridad sugerida: 1 → 2 → 3 → 4 → 9 → 11 (cupones/checkout después).
```

---

## 7. API — mapeo L2/L3 (existente vs pendiente)

### L2 — mayoría existe
| Pantalla | Método | Endpoint | Estado |
| --- | --- | --- | --- |
| Login | POST | `/login` | ❌ solo staff hoy |
| Mis tiendas | GET | `/stores?accountId=` | ✅ |
| Crear tienda | POST | `/stores` | ✅ |
| Equipo | GET | `/account-users?accountId=` | ⚠️ filtro pendiente |
| Editar miembro | PATCH | `/account-users/:id` | ✅ |
| Suscripciones | GET | `/store-subscriptions?accountId=` | ✅ verificar filtro |
| Facturas | GET | `/subscription-invoices/by-account/:id` | ✅ |
| Ajustes | PATCH | `/platform-accounts/:id` | ✅ scope merchant |

### L3 — ~70% en Swagger
| Módulo | Tags API | Estado |
| --- | --- | --- |
| Pedidos | store-orders, store-order-items | ✅ |
| Productos | store-products, variants, options | ✅ |
| Categorías | store-product-categories | ✅ |
| Clientes | store-customers, addresses | ✅ |
| Medios | store-media | ✅ |
| Extras | store-extras, extra-groups | ✅ |
| Monedas | store-currency-settings, currencies | ✅ |
| Settings | store-settings, operating-hours | ✅ |
| Cupones | — | ❌ |
| Delivery / pagos / checkout-fields | — | ❌ |
| Banners | — | ⚠️ |

---

## 8. Design system (copiar de Brou-frontend)

| Token | Valor | Uso |
| --- | --- | --- |
| Verde BROU | `#1EE200` | Acento, icono activo |
| Navy | `#000943` | Primary light, botón login |
| Azul acción | `#006BFF` | CTAs crear |
| Fondo login | `#f5f5f7` | Página auth |
| Input fill | `#f3f3f5` | Campos (`bg-input-background`) |
| Texto form | `#2c2c2c` | Labels (forzar en login; no confiar solo en dark mode) |
| Muted | `#5a5a68` / `#717182` | Subtítulos |

Archivos fuente: `src/styles/theme.css`, `src/styles/fonts.css` (Inter)

Figma Make (referencia visual): https://www.figma.com/make/HkRhLXBJ8tokZNthlS2tC6/Brou---Shop  
Preview login: `?preview-route=/login` (adaptar copy a WhatsPidelo)

---

## 9. Patrones a copiar de Brou-frontend

| Archivo / patrón | Para qué |
| --- | --- |
| `src/lib/api/client.ts` | fetch + JWT + 401 redirect |
| `src/lib/auth-session.ts` | normalize user, token expiry, storage |
| `src/lib/api/unwrap.ts` | respuestas `{ data: [] }` |
| `src/lib/api/http-errors.ts` | mensajes seguros |
| `src/lib/utils/format.ts` | fechas, moneda, slugify, vitrina segura |
| `src/app/context/auth-context.tsx` | AuthProvider |
| `src/app/components/protected-route.tsx` | Guard rutas |
| `src/app/components/platform-layout.tsx` | **Plantilla** → AccountLayout / StoreLayout |
| `src/app/hooks/use-platform-paths.ts` | **Plantilla** → useAccountPaths / useStorePaths |
| TanStack Query defaults | `App.tsx` |
| `vercel.json` | SPA + CSP headers |

**Storage keys merchant (no colisionar con staff):**
- `whatspidelo_merchant_token`
- `whatspidelo_merchant_user`
- `whatspidelo_active_account_id`
- `whatspidelo_active_store_id`

---

## 10. Orden de sprints (frontend)

### Sprint 1 — Fundación L2
- Repo + theme + ui
- Auth merchant (cuando backend P0.1 listo; mock hasta entonces)
- `/login` → `/account/select` → `/account/:id`
- AccountLayout + sidebar menú L2
- ProtectedRoute

### Sprint 2 — L2 completo
- Stores list/new
- Team + invite
- Subscriptions + billing
- Settings
- Gates por rol

### Sprint 3 — L3 Pedidos
- StoreLayout + selector tienda header
- Dashboard tienda
- Lista pedidos + detalle + kanban

### Sprint 4 — L3 Catálogo
- Productos CRUD + variantes + categorías + media

### Sprint 5 — L3 Clientes + Settings
- Compradores
- Horarios, apariencia (colores_json), general

### Sprint 6 — L3 Checkout config + L4 vitrina
- Monedas (ya API)
- Cupones/zonas cuando backend exista
- Vitrina public catalog + checkout

---

## 11. Flujos críticos a implementar

1. **Onboarding merchant:** staff crea cuenta (L1) → merchant recibe credenciales → login → ve su cuenta → crea tienda → entra L3
2. **Operación diaria:** login → cuenta → administrar tienda → pedidos → cambiar estado
3. **Publicar producto:** producto → variantes → media → categoría → vitrina
4. **Multi-tienda:** selector en header L3 conservando ruta relativa

---

## 12. Documentación a copiar al nuevo repo

Copiar carpeta `docs/` desde Brou-frontend (mínimo):
- `REQUISITOS_WHATSPIDELO.md`
- `MAPA_NAVEGACION_PANTALLAS.md`
- `DISENO_SISTEMA_ESTADO.md`
- `PLAN_IMPLEMENTACION.md` (§ Fase 3–5)
- Este archivo `WHATSPIDELO_MERCHANT_HANDOFF.md`

---

## 13. Checklist antes de producción

- [ ] Login merchant contra API real
- [ ] RBAC: merchant no ve otra accountId vía URL tampering
- [ ] storeId validado contra accountId del usuario
- [ ] CSP + headers en vercel.json
- [ ] Sin secrets en repo (.env.local gitignored)
- [ ] OWASP: ver `.cursor/rules/owasp-security.mdc` (copiar rule)

---

## 14. Links rápidos

| Recurso | URL |
| --- | --- |
| Staff frontend (referencia) | https://github.com/Jebzel/Brou-frontend |
| Backend | https://github.com/dannyoberto/brouTiendaBackend-danny |
| Swagger | https://broutiendasbackend.vercel.app/docs/v1 |
| OpenAPI JSON | https://broutiendasbackend.vercel.app/docs/v1-json |
| Figma Make | https://www.figma.com/make/HkRhLXBJ8tokZNthlS2tC6/Brou---Shop |
