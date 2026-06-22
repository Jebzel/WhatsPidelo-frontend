# Plan de implementación — WhatsPidelo / Brou

> **Versión:** 1.0  
> **Fecha:** 2025-06-21  
> **Estado:** listo para ejecutar Fase 1; fases 2–6 a alto nivel  
> **Documentos base:** [REQUISITOS](./REQUISITOS_WHATSPIDELO.md) · [MAPA_NAVEGACION](./MAPA_NAVEGACION_PANTALLAS.md) · [DISENO_BROU](./DISENO_SISTEMA_ESTADO.md)

---

## 1. Objetivo del plan

Ordenar **qué construir, en qué secuencia y con qué dependencias**, usando:

- Backend existente: [brouTiendaBackend-danny](https://github.com/dannyoberto/brouTiendaBackend-danny) · API [producción](https://broutiendasbackend.vercel.app/docs/v1)
- UI base: [Figma Make Brou Shop](https://www.figma.com/make/HkRhLXBJ8tokZNthlS2tC6/Brou---Shop)
- Design system **BROU** heredado en L1–L4

**Alcance de este plan:** roadmap completo; **detalle de sprint solo Fase 1** (L1 cuentas + tiendas).

---

## 2. Resumen ejecutivo

| Fase | Entrega principal | Pantallas | Duración orientativa |
| --- | --- | ---: | --- |
| **1** | Panel staff L1 — cuentas y tiendas | 14 + 3 modales | 4–6 sprints |
| **2** | L1 billing y admin plataforma | 18 | 3–4 sprints |
| **3** | Login merchant + panel cuenta L2 | 20 | 3–4 sprints |
| **4** | Admin tienda L3 (operación) | 42 | 8–12 sprints |
| **5** | Vitrina B2C core | 8 | 4–6 sprints |
| **6** | Cuenta comprador L4 | 4 | 2–3 sprints |

*Estimaciones orientativas para 1 dev full-stack; ajustar con tamaño de equipo.*

---

## 3. Arquitectura objetivo

```
┌─────────────────────────────────────────────────────────────┐
│  Frontend React (monorepo o app única)                       │
│  theme.css BROU · shadcn · React Router                      │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐          │
│  │ L1       │ │ L2       │ │ L3       │ │ L4       │          │
│  │ /platform│ │ /account │ │ …/stores │ │ /:slug   │          │
│  └────┬─────┘ └────┬─────┘ └────┬─────┘ └────┬─────┘          │
└───────┼────────────┼────────────┼────────────┼────────────────┘
        │            │            │            │
        └────────────┴────────────┴────────────┘
                          │
              https://broutiendasbackend.vercel.app/api/v1
                          │
                    PostgreSQL
```

**Decisiones técnicas Fase 1**

| Tema | Decisión |
| --- | --- |
| Frontend | Exportar / replicar Figma Make (Vite + React + TS + Tailwind + shadcn) |
| Auth L1 | JWT `POST /api/v1/login` → header `Authorization: Bearer` |
| Rutas L1 | Prefijo `/platform/*` (no `/` como en Make) |
| Estado servidor | TanStack Query recomendado (fetch + cache) |
| Variables entorno | `VITE_API_BASE_URL=https://broutiendasbackend.vercel.app/api/v1` |

---

## 4. Fase 1 — L1 Platform: cuentas y tiendas

### 4.1 Objetivo

Staff `super_admin` puede: iniciar sesión, ver dashboard, CRUD cuentas SaaS, CRUD tiendas, ver detalle con tabs, suspender cuenta/tienda.

### 4.2 Pantallas incluidas (SCR)

| ID | Pantalla | Ruta |
| --- | --- | --- |
| SCR-L1-001 | Login staff | `/platform/login` |
| SCR-L1-010 | Dashboard | `/platform` |
| SCR-L1-020 | Lista cuentas | `/platform/accounts` |
| SCR-L1-021 | Nueva cuenta | `/platform/accounts/new` |
| SCR-L1-022–026 | Detalle cuenta (5 tabs) | `/platform/accounts/:accountId` |
| SCR-L1-027 | Editar cuenta | `/platform/accounts/:accountId/edit` |
| SCR-L1-030 | Lista tiendas | `/platform/stores` |
| SCR-L1-031 | Detalle tienda | `/platform/stores/:storeId` |
| SCR-L1-032–034 | Crear / editar tienda | `/platform/stores/new`, `…/edit` |
| SCR-L1-M01 | Modal suspensión | overlay |
| SCR-L1-M02 | Modal cancelación cuenta | overlay |
| SCR-L1-M03 | Asignar plan post-creación | overlay |

RF detallados: [REQUISITOS §5.3](./REQUISITOS_WHATSPIDELO.md)

### 4.3 Dependencias backend (Fase 1)

| Prioridad | Brecha | Pantalla afectada | Acción backend |
| --- | --- | --- | --- |
| **P0** | Login staff | SCR-L1-001 | Ya existe `POST /login` — validar credenciales prod |
| **P0** | CRUD cuentas | 020–027 | `platform-accounts` — OK |
| **P0** | CRUD tiendas | 030–034 | `stores` — OK |
| **P0** | Tiendas por cuenta | Tab Tiendas | `GET platform-accounts/:id/stores` — OK |
| **P1** | Filtros + paginación listas | 020, 030 | Query params `page`, `limit`, `q`, `status`, `country` |
| **P1** | Equipo por cuenta | Tab Equipo | `GET account-users?accountId=` |
| **P1** | Dashboard KPIs | SCR-L1-010 | Nuevo `GET /platform/dashboard` o endpoints agregados |
| **P1** | Alta cuenta + owner atómica | SCR-L1-021 | Endpoint compuesto o orquestación frontend (3 calls) |
| **P2** | Suspensión con motivo | SCR-L1-M01 | `POST …/suspend` + motivo + email (futuro) |
| **P2** | Actividad / auditoría | Tab Actividad | Placeholder UI; API fase 2 |

**Fase 1 puede arrancar con P0; P1 en paralelo sprint 2–3.**

### 4.4 Dependencias frontend (Fase 1)

| # | Entrega | Depende de |
| --- | --- | --- |
| F1.1 | Repo frontend + export Make + `theme.css` BROU | — |
| F1.2 | Auth (login, guard, token storage) | F1.1, API login |
| F1.3 | Layout L1 (sidebar § menú oficial, header) | F1.2 |
| F1.4 | Módulo Cuentas (lista, new, detail tabs, edit) | F1.3, API accounts |
| F1.5 | Módulo Tiendas (lista, detail, new, edit) | F1.3, API stores |
| F1.6 | Dashboard (KPIs mock → real) | F1.3, API dashboard P1 |
| F1.7 | Modales suspensión / asignar plan | F1.4, F1.5 |
| F1.8 | Estados UX (empty, skeleton, error slug) | F1.4, F1.5 |

### 4.5 Sprints sugeridos — Fase 1

#### Sprint 1 — Fundación (1–2 sem)

**Objetivo:** app corre en local, login real, layout L1.

| Tarea | Tipo |
| --- | --- |
| Crear repo frontend (export Make o scaffold Vite) | Frontend |
| Configurar `VITE_API_BASE_URL`, cliente HTTP, interceptors JWT | Frontend |
| Adaptar rutas: `/login` → `/platform/login`, prefijo `/platform` | Frontend |
| Implementar auth: login form BROU, `AuthProvider`, `ProtectedRoute` | Frontend |
| Sidebar menú oficial (11 ítems); quitar pantallas agenda | Frontend |
| Cargar fuente Inter | Frontend / Diseño |

**DoD:** Login staff → redirige a `/platform` con JWT válido.

---

#### Sprint 2 — Cuentas lista + alta (1–2 sem)

**Objetivo:** CRUD cuentas básico.

| Tarea | Tipo |
| --- | --- |
| SCR-L1-020 Lista cuentas (tabla, badges estado, filtros UI) | Frontend |
| Integrar `GET/POST platform-accounts` | Frontend |
| SCR-L1-021 Nueva cuenta (formulario § RF-L1-004) | Frontend |
| Orquestar owner: `POST platform-users` + `POST account-users` | Frontend |
| Empty state + skeleton tabla | Frontend |
| *(Paralelo)* Backend: filtros/paginación `platform-accounts` | Backend |

**DoD:** Crear cuenta → aparece en lista → link a detalle (aunque tabs vacíos).

---

#### Sprint 3 — Detalle cuenta + tiendas tab (1–2 sem)

**Objetivo:** detalle cuenta usable.

| Tarea | Tipo |
| --- | --- |
| SCR-L1-022–026 Detalle con tabs (Resumen, Tiendas, Equipo, Facturación, Actividad) | Frontend |
| Tab Resumen: `GET platform-accounts/:id` + alertas past_due | Frontend |
| Tab Tiendas: `GET platform-accounts/:id/stores` | Frontend |
| Tab Facturación: `GET subscription-invoices/by-account/:id` | Frontend |
| Tab Equipo: `GET account-users` (filtrar client-side hasta API) | Frontend |
| SCR-L1-027 Editar cuenta + modal estado suspended/cancelled | Frontend |
| *(Paralelo)* Backend: `GET account-users?accountId=` | Backend |

**DoD:** Flujo Cuentas → Detalle → tab Tiendas → ver sub-tabla tiendas.

---

#### Sprint 4 — Módulo tiendas global (1–2 sem)

**Objetivo:** tiendas end-to-end.

| Tarea | Tipo |
| --- | --- |
| SCR-L1-030 Lista tiendas (`GET stores`, filtro accountId) | Frontend |
| SCR-L1-031 Detalle tienda (2 columnas, suscripción, pedidos recientes) | Frontend |
| SCR-L1-032–034 Crear/editar tienda (validación slug inline) | Frontend |
| `GET stores/:id/subscription/current` + CTA asignar plan | Frontend |
| Link «Abrir vitrina» → `/:storeSlug` (externo, puede 404 hasta L4) | Frontend |
| *(Paralelo)* Backend: filtros listado stores | Backend |

**DoD:** Crear tienda desde cuenta o global → detalle → editar slug.

---

#### Sprint 5 — Dashboard + modales + polish (1–2 sem)

**Objetivo:** cerrar Fase 1 UX.

| Tarea | Tipo |
| --- | --- |
| SCR-L1-010 Dashboard KPIs (mock o API dashboard) | Frontend + Backend |
| Sección cuentas past_due + actividad reciente (placeholder OK) | Frontend |
| SCR-L1-M01 Modal suspensión (motivo local; API PATCH status) | Frontend |
| SCR-L1-M03 Modal asignar plan (`POST store-subscriptions`) | Frontend |
| Banners suspended en detalle cuenta/tienda | Frontend |
| Tablet 768px lista cuentas | Frontend |
| *(Paralelo)* Backend: `GET /platform/dashboard` | Backend |

**DoD:** Prototipo navegable completo § REQUISITOS 5.9.

---

#### Sprint 6 — QA + hardening (1 sem, opcional)

| Tarea | Tipo |
| --- | --- |
| Pruebas manuales flujos §9 MAPA | QA |
| Manejo errores API (401, 403, 422) | Frontend |
| Toasts éxito/error (Sonner) | Frontend |
| Documentar `.env.example` | DevOps |
| Deploy frontend preview (Vercel/Netlify) | DevOps |

**DoD Fase 1:** Staff puede onboarding cliente (cuenta → tienda → plan) en staging.

---

### 4.6 Criterios de cierre Fase 1

- [ ] 14 pantallas SCR-L1 Fase 1 implementadas
- [ ] Login JWT staff funcional contra API prod/staging
- [ ] CRUD cuentas y tiendas sin errores bloqueantes
- [ ] Tabs detalle cuenta (4 tabs con data real; Actividad placeholder)
- [ ] Estilo BROU consistente (theme.css, Inter, sidebar)
- [ ] Flujos §9 MAPA: onboarding, moroso (UI), revisar tienda
- [ ] Brechas P0/P1 backend resueltas o documentadas como deuda

---

## 5. Fase 2 — L1 billing y admin plataforma

### 5.1 Objetivo

Completar panel staff: planes, suscripciones, facturas, usuarios comercio, staff, roles, order-statuses.

### 5.2 Pantallas (SCR-L1-040 … SCR-L1-101)

Ver [MAPA §4.2](./MAPA_NAVEGACION_PANTALLAS.md).

### 5.3 Pre-requisitos antes de sprintear

| # | Entregable |
| --- | --- |
| 1 | Documentar RF-L1-040…101 (campos, acciones) en REQUISITOS |
| 2 | Fase 1 cerrada y estable |
| 3 | Validar API: `platform-plans`, `store-subscriptions`, `subscription-invoices`, `platform-staff-users`, `platform-roles` |

### 5.4 Orden sugerido dentro de Fase 2

```
Planes → Suscripciones → Facturas → Usuarios comercio → Staff → Roles → Order statuses
```

### 5.5 Backend

Mayoría **ya existe** en Swagger. Gaps probables: listados cross-tenant con filtros, add-ons suscripción.

---

## 6. Fase 3 — L2 Merchant (cuenta)

### 6.1 Objetivo

Dueño/admin del cliente SaaS gestiona su cuenta, tiendas, equipo y billing (sin operar catálogo — eso es L3).

### 6.2 Pantallas

SCR-AUTH-001…004 + SCR-L2-001…060 — [MAPA §5](./MAPA_NAVEGACION_PANTALLAS.md)

### 6.3 Pre-requisitos

| # | Entregable |
| --- | --- |
| 1 | **RF L2** detallados por pantalla |
| 2 | **Auth merchant:** `POST /login` para `platform_users` (hoy solo staff) |
| 3 | Selector multi-cuenta `/account/select` |
| 4 | RBAC básico por rol membresía (owner/admin/billing/viewer) |

### 6.4 Diseño

Hereda layout BROU — mismo shell que L1, menú L2. Sin diseño nuevo.

---

## 7. Fase 4 — L3 Admin tienda

### 7.1 Objetivo

Operación diaria del comercio: pedidos, catálogo, clientes, checkout config, apariencia vitrina.

### 7.2 Pantallas

42 pantallas SCR-L3 — [MAPA §6](./MAPA_NAVEGACION_PANTALLAS.md)

### 7.3 Pre-requisitos

| # | Entregable |
| --- | --- |
| 1 | RF L3 por módulo (pedidos, productos, settings…) |
| 2 | L2 funcional (entrada desde «Administrar tienda») |
| 3 | Backend gaps: cupones, delivery-zones, payment-methods, checkout-fields |

### 7.4 Orden sugerido dentro de Fase 4

```
Módulo 1 — Pedidos (lista, kanban, detalle)
Módulo 2 — Catálogo (productos, categorías, variantes, media)
Módulo 3 — Clientes B2C
Módulo 4 — Extras + monedas
Módulo 5 — Settings (horarios, apariencia/colores_json)
Módulo 6 — Cupones, zonas, pagos, checkout-fields (cuando exista API)
```

### 7.5 Backend

~70% cubierto en Swagger (productos, pedidos, clientes, media, extras, settings). Priorizar módulos con API existente primero.

---

## 8. Fase 5 — L4 Vitrina core

### 8.1 Objetivo

Comprador navega catálogo y completa pedido invitado.

### 8.2 Pantallas

SCR-L4-001…008 — [MAPA §7](./MAPA_NAVEGACION_PANTALLAS.md)

### 8.3 API existente

- `GET public/stores/:slug/catalog`
- `GET public/stores/:slug/is-open`
- `POST public/stores/:slug/orders`

### 8.4 Pre-requisitos

| # | Entregable |
| --- | --- |
| 1 | RF L4 checkout (campos, WhatsApp handoff, monedas) |
| 2 | L3 mínimo: productos publicados + settings + horarios |
| 3 | Layout vitrina (sin sidebar admin) + tema `colores_json` |

---

## 9. Fase 6 — L4 cuenta comprador

Cuenta comprador, historial pedidos — SCR-L4-009…012. Depende de Fase 5 + auth B2C (API por definir).

---

## 10. Dependencias entre fases

```mermaid
flowchart LR
  F1[Fase 1 L1 cuentas/tiendas]
  F2[Fase 2 L1 billing]
  F3[Fase 3 L2 merchant]
  F4[Fase 4 L3 admin tienda]
  F5[Fase 5 L4 vitrina]
  F6[Fase 6 L4 comprador]

  F1 --> F2
  F1 --> F3
  F3 --> F4
  F4 --> F5
  F5 --> F6
  F2 -.-> F3
```

| Dependencia | Razón |
| --- | --- |
| F1 antes de F2 | Base layout + auth staff |
| F1 antes de F3 | Cuentas/tiendas creadas por staff |
| F2 antes de F3 (soft) | Merchant ve suscripciones/facturas reales |
| F3 antes de F4 | Contexto cuenta + selector tienda |
| F4 antes de F5 | Catálogo y config tienda |
| F5 antes de F6 | Flujo compra base |

**Paralelismo posible:** F2 y F3 parcialmente en paralelo si equipos separados backend/frontend.

---

## 11. Riesgos y mitigaciones

| Riesgo | Impacto | Mitigación |
| --- | --- | --- |
| Login solo staff en API | Bloquea F3 | Sprint dedicado auth merchant antes F3 |
| Sin dashboard API | Dashboard vacío F1 | KPIs mock sprint 5; API en paralelo |
| Make desincronizado del repo | Deuda UI | Export único; repo frontend source of truth |
| RBAC no implementado | Seguridad | F1 asume super_admin; guards antes F3 |
| Cupones/checkout sin API | Bloquea partes L3/L4 | Planificar módulos con API primero |
| `schema.dbml` fuera del repo | Confusión modelo | Copiar a `docs/` en sprint 1 |

---

## 12. Entregables transversales (todas las fases)

| Entregable | Cuándo |
| --- | --- |
| Repo frontend en git | Sprint 1 F1 |
| `.env.example` | Sprint 1 F1 |
| Cliente API tipado (OpenAPI → types) | Sprint 2 F1 |
| Storybook o página `/dev/components` (opcional) | Fase 2 |
| Tests E2E flujos críticos (opcional) | Post F1 |
| RF + criterios aceptación por fase | Antes de cada fase |

---

## 13. Documentación pendiente (no bloquea F1)

| Doc | Fase que lo necesita |
| --- | --- |
| RF L1 Fase 2 (040–101) | Fase 2 |
| RF L2 completo | Fase 3 |
| RF L3 por módulo | Fase 4 |
| RF L4 checkout | Fase 5 |
| NFR (perf, a11y) | Antes prod |
| `schema_migracion_sheets.dbml` en repo | Sprint 1 recomendado |
| Criterios aceptación QA por SCR | Paralelo a cada sprint |

---

## 14. Próximo paso inmediato

**Arrancar Sprint 1 Fase 1:**

1. Exportar Figma Make → repo `brou-platform-web` (o nombre acordado)
2. Configurar API + auth staff
3. Layout `/platform/*` con menú oficial BROU

Checklist día 1:

```bash
# Frontend
git init / clone
cp theme.css desde Make
VITE_API_BASE_URL=https://broutiendasbackend.vercel.app/api/v1

# Verificar
curl -X POST …/api/v1/login -d '{"email":"…","password":"…"}'
```

---

## 15. Registro de cambios

| Versión | Fecha | Cambio |
| --- | --- | --- |
| 1.0 | 2025-06-21 | Plan inicial: Fases 1–6, sprints F1 detallados |
