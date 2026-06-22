# Mapa de navegación — Todas las pantallas WhatsPidelo

> **Estado:** borrador en construcción — base para el documento de requisitos  
> **Versión:** 1.0  
> **Última actualización:** 2025-06-21  
> **Documento padre:** [REQUISITOS_WHATSPIDELO.md](./REQUISITOS_WHATSPIDELO.md)

---

## 1. Cómo usar este mapa

Este archivo es el **inventario maestro de pantallas** del producto. Cada fila es una pantalla (o vista modal/drawer) que puede convertirse en un RF en el doc de requisitos.

**Columnas del registro**

| Columna | Significado |
| --- | --- |
| **ID** | Identificador estable (`SCR-L{n}-{nnn}`) para trazabilidad RF ↔ diseño ↔ QA |
| **Ruta** | URL frontend; parámetros con `:nombre` |
| **Actor** | Quién accede (rol mínimo) |
| **Fase** | Prioridad de implementación |
| **Doc RF** | Si ya tiene requisito detallado en REQUISITOS |
| **Backend** | Si la API existe hoy (ver Swagger) |
| **Figma** | Estado en [Brou Shop Make](https://www.figma.com/make/HkRhLXBJ8tokZNthlS2tC6/Brou---Shop) |

**Leyenda estado**

| Símbolo | Doc RF | Backend | Figma |
| --- | --- | --- | --- |
| ✅ | Detallado | Existe | Existe / adaptable |
| ⚠️ | Parcial | Parcial | Adaptable con cambios |
| ❌ | Pendiente | No existe | No existe |
| — | N/A | N/A | N/A |

**Convenciones de ruta**

- Admin: UUID (`:accountId`, `:storeId`, `:productId`)
- Vitrina: slug (`:storeSlug`, `:productSlug`)
- Pedido público: `:orderPublicId` (`store_orders.public_id`)

**Diseño:** todas las capas **heredan el mismo design system BROU** (tokens + shadcn del Figma Make). L2/L3 = mismo layout admin, distinto menú. L4 = componentes base + `colores_json` de la tienda. Ver [DISENO_SISTEMA_ESTADO.md](./DISENO_SISTEMA_ESTADO.md) §7.1.

---

## 2. Resumen por capa

| Capa | Prefijo | Actor | Pantallas | Fase 1 | Doc detallado |
| --- | --- | --- | ---: | ---: | --- |
| **L1 Platform** | `/platform/*` | Staff `super_admin` | 38 | 14 | Parcial |
| **L2 Cuenta** | `/account/:accountId/*` | Merchant `platform_users` | 16 | 0 | Pendiente |
| **Auth merchant** | `/login`, etc. | Merchant | 4 | 0 | Pendiente |
| **L3 Admin tienda** | `…/stores/:storeId/*` | owner / admin / billing / viewer | 42 | 0 | Pendiente |
| **L4 Vitrina B2C** | `/:storeSlug/*` | Comprador / invitado | 12 | 0 | Esqueleto |
| **Modales / overlays** | (sin ruta propia) | Varios | 8 | 2 | Parcial |
| **Total** | | | **~120** | **16** | |

---

## 3. Diagrama general

```mermaid
flowchart TB
  subgraph auth [Autenticación]
    PL["/platform/login"]
    ML["/login"]
  end

  subgraph L1 [L1 Platform - Staff]
    PD["/platform"]
    PA["/platform/accounts"]
    PS["/platform/stores"]
    PO["/platform/plans..."]
  end

  subgraph L2 [L2 Cuenta - Merchant]
    AS["/account/select"]
    AH["/account/:accountId"]
    AT["/account/.../team"]
  end

  subgraph L3 [L3 Admin tienda]
    SD["/account/.../stores/:storeId"]
    OR["/orders"]
    PR["/products"]
  end

  subgraph L4 [L4 Vitrina]
    VH["/:storeSlug"]
    CK["/checkout"]
  end

  PL --> PD
  ML --> AS
  ML --> AH
  AH --> SD
  SD --> OR
  SD --> PR
  PS -.->|link externo| VH
  SD -.->|Ver tienda| VH
```

---

## 4. L1 — Platform (staff)

**Login:** `/platform/login` · **Layout:** sidebar § menú oficial · **Sin registro público**

### 4.1 Menú sidebar L1

| # | Menú | Ruta base |
| --- | --- | --- |
| 1 | Dashboard | `/platform` |
| 2 | Cuentas | `/platform/accounts` |
| 3 | Tiendas | `/platform/stores` |
| 4 | Usuarios comercio | `/platform/users` |
| 5 | Planes | `/platform/plans` |
| 6 | Suscripciones | `/platform/subscriptions` |
| 7 | Facturas | `/platform/invoices` |
| 8 | Staff | `/platform/staff` |
| 9 | Roles y permisos | `/platform/roles` |
| 10 | Estados de pedido | `/platform/order-statuses` |
| 11 | Migración legacy | `/platform/migration` |
| — | Mi perfil | `/platform/me` (header) |

### 4.2 Registro de pantallas L1

#### Autenticación y perfil

| ID | Pantalla | Ruta | Fase | Doc RF | Backend | Figma |
| --- | --- | --- | --- | --- | --- | --- |
| SCR-L1-001 | Login staff | `/platform/login` | 1 | ✅ RF-L1-001 | ✅ `POST /login` | ⚠️ `/login` |
| SCR-L1-002 | Recuperar contraseña staff | `/platform/recover` | 3 | ❌ | ❌ | ❌ |
| SCR-L1-003 | Mi perfil staff | `/platform/me` | 2 | ❌ | ⚠️ staff CRUD | ⚠️ settings parcial |

#### Dashboard

| ID | Pantalla | Ruta | Fase | Doc RF | Backend | Figma |
| --- | --- | --- | --- | --- | --- | --- |
| SCR-L1-010 | Panel de plataforma | `/platform` | 1 | ✅ RF-L1-002 | ❌ KPIs | ⚠️ `/` dashboard |

#### Cuentas SaaS (`platform_accounts`)

| ID | Pantalla | Ruta | Fase | Doc RF | Backend | Figma |
| --- | --- | --- | --- | --- | --- | --- |
| SCR-L1-020 | Lista de cuentas | `/platform/accounts` | 1 | ✅ RF-L1-003 | ⚠️ sin filtros | ⚠️ `/companies` |
| SCR-L1-021 | Nueva cuenta | `/platform/accounts/new` | 1 | ✅ RF-L1-004 | ⚠️ compuesto | ⚠️ dialog en companies |
| SCR-L1-022 | Detalle cuenta — tab Resumen | `/platform/accounts/:accountId?tab=resumen` | 1 | ✅ RF-L1-005 | ✅ | ❌ |
| SCR-L1-023 | Detalle cuenta — tab Tiendas | `…?tab=tiendas` | 1 | ✅ RF-L1-005 | ✅ | ❌ |
| SCR-L1-024 | Detalle cuenta — tab Equipo | `…?tab=equipo` | 1 | ✅ RF-L1-005 | ⚠️ | ❌ |
| SCR-L1-025 | Detalle cuenta — tab Facturación | `…?tab=facturacion` | 1 | ✅ RF-L1-005 | ✅ invoices | ❌ |
| SCR-L1-026 | Detalle cuenta — tab Actividad | `…?tab=actividad` | 2 | ✅ placeholder | ❌ auditoría | ❌ |
| SCR-L1-027 | Editar cuenta | `/platform/accounts/:accountId/edit` | 1 | ✅ RF-L1-006 | ✅ PATCH | ⚠️ dialog edit |

#### Tiendas globales (`stores`)

| ID | Pantalla | Ruta | Fase | Doc RF | Backend | Figma |
| --- | --- | --- | --- | --- | --- | --- |
| SCR-L1-030 | Lista global de tiendas | `/platform/stores` | 1 | ✅ RF-L1-007 | ⚠️ | ❌ |
| SCR-L1-031 | Detalle tienda (vista staff) | `/platform/stores/:storeId` | 1 | ✅ RF-L1-008 | ✅ | ❌ |
| SCR-L1-032 | Crear tienda | `/platform/stores/new` | 1 | ✅ RF-L1-009 | ✅ POST | ❌ |
| SCR-L1-033 | Crear tienda (desde cuenta) | `/platform/stores/new?accountId=:accountId` | 1 | ✅ RF-L1-009 | ✅ | ❌ |
| SCR-L1-034 | Editar tienda | `/platform/stores/:storeId/edit` | 1 | ✅ RF-L1-009 | ✅ PATCH | ❌ |

#### Usuarios comercio (`platform_users`)

| ID | Pantalla | Ruta | Fase | Doc RF | Backend | Figma |
| --- | --- | --- | --- | --- | --- | --- |
| SCR-L1-040 | Búsqueda / lista usuarios comercio | `/platform/users` | 2 | ❌ | ✅ CRUD | ⚠️ `/users` |
| SCR-L1-041 | Detalle usuario + membresías | `/platform/users/:userId` | 2 | ❌ | ✅ | ❌ |

#### Planes SaaS (`platform_plans`)

| ID | Pantalla | Ruta | Fase | Doc RF | Backend | Figma |
| --- | --- | --- | --- | --- | --- | --- |
| SCR-L1-050 | Catálogo de planes | `/platform/plans` | 2 | ❌ | ✅ CRUD | ❌ |
| SCR-L1-051 | Nuevo plan | `/platform/plans/new` | 2 | ❌ | ✅ POST | ❌ |
| SCR-L1-052 | Detalle / editar plan | `/platform/plans/:planId` | 2 | ❌ | ✅ | ❌ |

#### Suscripciones (`store_subscriptions`)

| ID | Pantalla | Ruta | Fase | Doc RF | Backend | Figma |
| --- | --- | --- | --- | --- | --- | --- |
| SCR-L1-060 | Lista suscripciones (cross-tenant) | `/platform/subscriptions` | 2 | ❌ | ✅ | ❌ |
| SCR-L1-061 | Detalle suscripción | `/platform/subscriptions/:subscriptionId` | 2 | ❌ | ✅ | ❌ |
| SCR-L1-062 | Add-ons de suscripción | `/platform/subscriptions/:subscriptionId/addons` | 2 | ❌ | ⚠️ | ❌ |

#### Facturas SaaS (`subscription_invoices`)

| ID | Pantalla | Ruta | Fase | Doc RF | Backend | Figma |
| --- | --- | --- | --- | --- | --- | --- |
| SCR-L1-070 | Lista de facturas | `/platform/invoices` | 2 | ❌ | ✅ | ❌ |
| SCR-L1-071 | Detalle factura + pagos | `/platform/invoices/:invoiceId` | 2 | ❌ | ✅ | ❌ |

#### Staff interno (`platform_staff_users`)

| ID | Pantalla | Ruta | Fase | Doc RF | Backend | Figma |
| --- | --- | --- | --- | --- | --- | --- |
| SCR-L1-080 | Lista staff | `/platform/staff` | 2 | ❌ | ✅ | ⚠️ `/staff` distinto |
| SCR-L1-081 | Nuevo staff | `/platform/staff/new` | 2 | ❌ | ✅ POST | ❌ |
| SCR-L1-082 | Detalle staff + roles | `/platform/staff/:staffUserId` | 2 | ❌ | ✅ memberships | ❌ |

#### Roles y permisos (`platform_roles`)

| ID | Pantalla | Ruta | Fase | Doc RF | Backend | Figma |
| --- | --- | --- | --- | --- | --- | --- |
| SCR-L1-090 | Lista roles | `/platform/roles` | 2 | ❌ | ✅ | ❌ |
| SCR-L1-091 | Detalle rol + `permission_key` | `/platform/roles/:roleId` | 2 | ❌ | ✅ permissions | ❌ |

#### Estados de pedido globales (`order_statuses`)

| ID | Pantalla | Ruta | Fase | Doc RF | Backend | Figma |
| --- | --- | --- | --- | --- | --- | --- |
| SCR-L1-100 | Catálogo estados pedido | `/platform/order-statuses` | 2 | ❌ | ✅ | ❌ |
| SCR-L1-101 | Editar estado (código) | `/platform/order-statuses/:code` | 2 | ❌ | ✅ | ❌ |

#### Migración legacy

| ID | Pantalla | Ruta | Fase | Doc RF | Backend | Figma |
| --- | --- | --- | --- | --- | --- | --- |
| SCR-L1-110 | Herramientas ETL legacy | `/platform/migration` | 3 | ❌ | ❌ | ❌ |

#### Modales / overlays L1

| ID | Pantalla | Disparador | Fase | Doc RF | Backend | Figma |
| --- | --- | --- | --- | --- | --- | --- |
| SCR-L1-M01 | Confirmar suspensión cuenta/tienda | Detalle cuenta o tienda | 1 | ✅ RF-L1-010 | ⚠️ PATCH status | ❌ |
| SCR-L1-M02 | Confirmar cancelación cuenta | Editar cuenta | 1 | ✅ RF-L1-006 | ⚠️ | ❌ |
| SCR-L1-M03 | Asignar plan post-creación tienda | Tras crear tienda | 1 | ✅ RF-L1-009 | ✅ | ❌ |

### 4.3 Árbol L1 (completo)

```
/platform/login
/platform/recover

/platform
/platform/me

/platform/accounts
├── /new
├── /:accountId          ?tab=resumen|tiendas|equipo|facturacion|actividad
└── /:accountId/edit

/platform/stores
├── /new                 ?accountId=
├── /:storeId
└── /:storeId/edit

/platform/users
└── /:userId

/platform/plans
├── /new
└── /:planId

/platform/subscriptions
├── /:subscriptionId
└── /:subscriptionId/addons

/platform/invoices
└── /:invoiceId

/platform/staff
├── /new
└── /:staffUserId

/platform/roles
└── /:roleId

/platform/order-statuses
└── /:code

/platform/migration
```

---

## 5. Auth merchant + L2 — Cuenta (organización)

**Login:** `/login` · **Contexto:** una cuenta puede tener varias tiendas

### 5.1 Menú L2

| Ítem | Ruta relativa | Rol mínimo |
| --- | --- | --- |
| Inicio | `/account/:accountId` | viewer |
| Tiendas | `/account/:accountId/stores` | viewer |
| Equipo | `/account/:accountId/team` | admin |
| Suscripciones | `/account/:accountId/subscriptions` | billing |
| Facturación | `/account/:accountId/billing` | billing |
| Ajustes | `/account/:accountId/settings` | admin |
| Mi perfil | `/account/me` | todos |

### 5.2 Registro de pantallas Auth + L2

| ID | Pantalla | Ruta | Fase | Doc RF | Backend | Figma |
| --- | --- | --- | --- | --- | --- | --- |
| SCR-AUTH-001 | Login comercio | `/login` | 3 | ❌ | ❌ merchant auth | ⚠️ login mock |
| SCR-AUTH-002 | Registro comercio | `/register` | 4 | ❌ | ❌ | ❌ |
| SCR-AUTH-003 | Recuperar contraseña | `/recover` | 4 | ❌ | ❌ | ❌ |
| SCR-AUTH-004 | Mi perfil global merchant | `/account/me` | 3 | ❌ | ✅ platform-users | ❌ |
| SCR-L2-001 | Selector de cuenta | `/account/select` | 3 | ❌ | ⚠️ memberships | ❌ |
| SCR-L2-010 | Inicio cuenta (resumen) | `/account/:accountId` | 3 | ❌ | ⚠️ agregados | ❌ |
| SCR-L2-020 | Mis tiendas (lista) | `/account/:accountId/stores` | 3 | ❌ | ✅ stores filter | ❌ |
| SCR-L2-021 | Crear tienda (merchant) | `/account/:accountId/stores/new` | 3 | ❌ | ✅ POST stores | ❌ |
| SCR-L2-030 | Equipo de la cuenta | `/account/:accountId/team` | 3 | ❌ | ✅ account-users | ❌ |
| SCR-L2-031 | Invitar miembro | `/account/:accountId/team/invite` | 3 | ❌ | ⚠️ | ❌ |
| SCR-L2-032 | Editar rol miembro | `/account/:accountId/team/:userId` | 3 | ❌ | ✅ PATCH | ❌ |
| SCR-L2-040 | Suscripciones de mis tiendas | `/account/:accountId/subscriptions` | 3 | ❌ | ✅ | ❌ |
| SCR-L2-041 | Detalle suscripción (vista cuenta) | `/account/:accountId/subscriptions/:subscriptionId` | 3 | ❌ | ✅ | ❌ |
| SCR-L2-050 | Facturación SaaS | `/account/:accountId/billing` | 3 | ❌ | ✅ invoices | ❌ |
| SCR-L2-051 | Detalle factura | `/account/:accountId/billing/invoices/:invoiceId` | 3 | ❌ | ✅ | ❌ |
| SCR-L2-060 | Ajustes de la cuenta | `/account/:accountId/settings` | 3 | ❌ | ✅ PATCH account | ❌ |

### 5.3 Árbol L2

```
/login
/register
/recover
/account/me
/account/select

/account/:accountId
├── /stores
│   └── /new
├── /team
│   ├── /invite
│   └── /:userId
├── /subscriptions
│   └── /:subscriptionId
├── /billing
│   └── /invoices/:invoiceId
└── /settings
```

**Entrada a L3:** `/account/:accountId/stores` → botón **Administrar** → `/account/:accountId/stores/:storeId`

---

## 6. L3 — Admin tienda (operación comercio)

**Prefijo:** `/account/:accountId/stores/:storeId`  
**Header:** breadcrumb + **selector de tienda** (cambiar tienda conservando módulo relativo)

### 6.1 Menú L3 (sidebar)

| Sección | Ítem | Ruta relativa |
| --- | --- | --- |
| — | Dashboard | `/` |
| Ventas | Pedidos | `/orders` |
| Ventas | Pipeline (Kanban) | `/orders/board` |
| Clientes | Compradores | `/customers` |
| Catálogo | Productos | `/products` |
| Catálogo | Categorías | `/categories` |
| Contenido | Medios | `/media` |
| Comercial | Extras | `/extras` |
| Comercial | Cupones | `/coupons` |
| Checkout | Zonas de envío | `/delivery-zones` |
| Checkout | Métodos de pago | `/payment-methods` |
| Checkout | Monedas | `/currencies` |
| Checkout | Campos checkout | `/checkout-fields` |
| Config | General | `/settings` |
| Config | Horarios | `/settings/hours` |
| Config | Banners vitrina | `/settings/banners` |
| Config | Apariencia | `/settings/appearance` |
| — | Ver vitrina ↗ | `/:storeSlug` (L4, nueva pestaña) |

### 6.2 Registro de pantallas L3

#### Dashboard y ventas

| ID | Pantalla | Ruta | Fase | Doc RF | Backend | Figma |
| --- | --- | --- | --- | --- | --- | --- |
| SCR-L3-001 | Dashboard tienda | `…/stores/:storeId` | 4 | ❌ | ⚠️ orders stats | ❌ |
| SCR-L3-010 | Lista pedidos | `…/orders` | 4 | ❌ | ✅ store-orders | ❌ |
| SCR-L3-011 | Pipeline pedidos (Kanban) | `…/orders/board` | 4 | ❌ | ✅ + statuses | ❌ |
| SCR-L3-012 | Detalle pedido | `…/orders/:orderPublicId` | 4 | ❌ | ✅ by-public-id | ❌ |

#### Clientes B2C

| ID | Pantalla | Ruta | Fase | Doc RF | Backend | Figma |
| --- | --- | --- | --- | --- | --- | --- |
| SCR-L3-020 | Lista compradores | `…/customers` | 4 | ❌ | ✅ store-customers | ❌ |
| SCR-L3-021 | Perfil comprador | `…/customers/:customerId` | 4 | ❌ | ✅ detail + addresses | ❌ |

#### Catálogo — productos

| ID | Pantalla | Ruta | Fase | Doc RF | Backend | Figma |
| --- | --- | --- | --- | --- | --- | --- |
| SCR-L3-030 | Lista productos | `…/products` | 4 | ❌ | ✅ store-products | ❌ |
| SCR-L3-031 | Nuevo producto | `…/products/new` | 4 | ❌ | ✅ POST | ❌ |
| SCR-L3-032 | Editor producto (general) | `…/products/:productId` | 4 | ❌ | ✅ | ❌ |
| SCR-L3-033 | Variantes y precios | `…/products/:productId/variants` | 4 | ❌ | ✅ variants | ❌ |
| SCR-L3-034 | Grupos de opciones | `…/products/:productId/options` | 4 | ❌ | ✅ option-groups | ❌ |
| SCR-L3-035 | Galería producto | `…/products/:productId/media` | 4 | ❌ | ✅ store-media | ❌ |
| SCR-L3-036 | Extras vinculados | `…/products/:productId/extras` | 4 | ❌ | ⚠️ | ❌ |
| SCR-L3-037 | Productos relacionados | `…/products/:productId/relations` | 4 | ❌ | ❌ | ❌ |

#### Catálogo — categorías y medios

| ID | Pantalla | Ruta | Fase | Doc RF | Backend | Figma |
| --- | --- | --- | --- | --- | --- | --- |
| SCR-L3-040 | Lista categorías | `…/categories` | 4 | ❌ | ✅ categories | ❌ |
| SCR-L3-041 | Editar categoría | `…/categories/:categoryId` | 4 | ❌ | ✅ | ❌ |
| SCR-L3-050 | Biblioteca de medios | `…/media` | 4 | ❌ | ✅ store-media | ❌ |
| SCR-L3-051 | Detalle archivo media | `…/media/:mediaId` | 4 | ❌ | ✅ | ❌ |

#### Comercial

| ID | Pantalla | Ruta | Fase | Doc RF | Backend | Figma |
| --- | --- | --- | --- | --- | --- | --- |
| SCR-L3-060 | Grupos y extras | `…/extras` | 4 | ❌ | ✅ extra-groups | ❌ |
| SCR-L3-061 | Reglas grupo extra | `…/extras/groups/:groupId` | 4 | ❌ | ✅ | ❌ |
| SCR-L3-070 | Lista cupones | `…/coupons` | 4 | ❌ | ❌ | ❌ |
| SCR-L3-071 | Editar cupón | `…/coupons/:couponId` | 4 | ❌ | ❌ | ❌ |

#### Checkout y pagos

| ID | Pantalla | Ruta | Fase | Doc RF | Backend | Figma |
| --- | --- | --- | --- | --- | --- | --- |
| SCR-L3-080 | Zonas de envío | `…/delivery-zones` | 4 | ❌ | ❌ | ❌ |
| SCR-L3-081 | Métodos de pago tienda | `…/payment-methods` | 4 | ❌ | ❌ | ❌ |
| SCR-L3-082 | Monedas y tasa | `…/currencies` | 4 | ❌ | ✅ currency-settings | ❌ |
| SCR-L3-083 | Campos dinámicos checkout | `…/checkout-fields` | 4 | ❌ | ❌ | ❌ |

#### Configuración tienda

| ID | Pantalla | Ruta | Fase | Doc RF | Backend | Figma |
| --- | --- | --- | --- | --- | --- | --- |
| SCR-L3-090 | Configuración general | `…/settings` | 4 | ❌ | ✅ store-settings | ❌ |
| SCR-L3-091 | Horarios operación | `…/settings/hours` | 4 | ❌ | ✅ operating-hours | ❌ |
| SCR-L3-092 | Banners vitrina | `…/settings/banners` | 4 | ❌ | ⚠️ | ❌ |
| SCR-L3-093 | Apariencia (colores, logo) | `…/settings/appearance` | 4 | ❌ | ✅ stores colores_json | ❌ |

### 6.3 Árbol L3 (completo)

```
/account/:accountId/stores/:storeId
├── /                              → Dashboard
├── /orders
│   ├── /board
│   └── /:orderPublicId
├── /customers
│   └── /:customerId
├── /products
│   ├── /new
│   └── /:productId
│       ├── /variants
│       ├── /options
│       ├── /media
│       ├── /extras
│       └── /relations
├── /categories
│   └── /:categoryId
├── /media
│   └── /:mediaId
├── /extras
│   └── /groups/:groupId
├── /coupons
│   └── /:couponId
├── /delivery-zones
├── /payment-methods
├── /currencies
├── /checkout-fields
└── /settings
    ├── /hours
    ├── /banners
    └── /appearance
```

---

## 7. L4 — Vitrina B2C (comprador)

**Prefijo:** `/:storeSlug` · **Sin login obligatorio** (pedido invitado soportado en API)

> Esqueleto — detallar RF cuando se cierre diseño vitrina.

### 7.1 Registro de pantallas L4

| ID | Pantalla | Ruta | Fase | Doc RF | Backend | Figma |
| --- | --- | --- | --- | --- | --- | --- |
| SCR-L4-001 | Home / catálogo tienda | `/:storeSlug` | 5 | ❌ | ✅ public catalog | ❌ |
| SCR-L4-002 | Categoría | `/:storeSlug/c/:categorySlug` | 5 | ❌ | ⚠️ | ❌ |
| SCR-L4-003 | Detalle producto | `/:storeSlug/p/:productSlug` | 5 | ❌ | ⚠️ | ❌ |
| SCR-L4-004 | Carrito | `/:storeSlug/cart` | 5 | ❌ | ❌ | ❌ |
| SCR-L4-005 | Checkout | `/:storeSlug/checkout` | 5 | ❌ | ⚠️ fields | ❌ |
| SCR-L4-006 | Confirmación pedido | `/:storeSlug/order/:orderPublicId` | 5 | ❌ | ✅ by-public-id | ❌ |
| SCR-L4-007 | Seguimiento pedido (invitado) | `/:storeSlug/track/:orderPublicId` | 5 | ❌ | ⚠️ | ❌ |
| SCR-L4-008 | Tienda cerrada / fuera de horario | (estado en catálogo) | 5 | ❌ | ✅ is-open | ❌ |
| SCR-L4-009 | Login comprador | `/:storeSlug/login` | 6 | ❌ | ❌ | ❌ |
| SCR-L4-010 | Registro comprador | `/:storeSlug/register` | 6 | ❌ | ❌ | ❌ |
| SCR-L4-011 | Mi cuenta comprador | `/:storeSlug/account` | 6 | ❌ | ❌ | ❌ |
| SCR-L4-012 | Mis pedidos (comprador) | `/:storeSlug/account/orders` | 6 | ❌ | ❌ | ❌ |

### 7.2 Árbol L4

```
/:storeSlug
├── /c/:categorySlug
├── /p/:productSlug
├── /cart
├── /checkout
├── /order/:orderPublicId
├── /track/:orderPublicId
├── /login
├── /register
└── /account
    └── /orders
```

---

## 8. Fases de implementación

| Fase | Alcance | Pantallas | Objetivo |
| --- | --- | ---: | --- |
| **1** | L1 — Cuentas y tiendas | 14 + 3 modales | MVP staff: onboarding cliente SaaS |
| **2** | L1 — Billing y admin plataforma | 18 | Planes, suscripciones, facturas, staff, roles |
| **3** | L1 recover + L2 merchant | 16 | Merchant entra y gestiona cuenta |
| **4** | L3 — Operación tienda | 42 | Catálogo, pedidos, checkout config |
| **5** | L4 — Vitrina core | 8 | Comprar sin cuenta |
| **6** | L4 — Cuenta comprador | 4 | Fidelización B2C |

---

## 9. Flujos críticos (referencia rápida)

| Flujo | Pantallas (IDs) |
| --- | --- |
| Onboarding cliente SaaS | SCR-L1-020 → 021 → 032 → SCR-L1-M03 → 061 |
| Soporte cuenta morosa | SCR-L1-010 → 022 → 025 → SCR-L1-M01 |
| Staff revisa tienda | SCR-L1-030 → 031 → (link SCR-L4-001) |
| Merchant opera tienda | SCR-AUTH-001 → SCR-L2-020 → SCR-L3-001 → 010 |
| Publicar producto | SCR-L3-030 → 031 → 033 → 035 |
| Compra invitada | SCR-L4-001 → 003 → 004 → 005 → 006 |

---

## 10. Matriz rol × capa (qué ve cada actor)

| Capa | super_admin | owner | admin | billing | viewer | comprador |
| --- | --- | --- | --- | --- | --- | --- |
| L1 Platform | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ |
| L2 Cuenta | ❌ | ✅ | ✅ | parcial | 👁 | ❌ |
| L3 Admin tienda | 👁 resumen L1 | ✅ | ✅ | 👁 | 👁 | ❌ |
| L4 Vitrina | link externo | ✅ | ✅ | ✅ | ✅ | ✅ |

---

## 11. Próximos pasos (doc de requisitos)

Para cada pantalla **Fase 1** (marcada arriba), crear en `REQUISITOS_WHATSPIDELO.md`:

1. **RF** con campos, acciones, reglas de negocio, estados vacíos/ error
2. **Criterios de aceptación** (checklist QA)
3. **Mapeo API** (endpoint + método)
4. **Wireframe / frame Figma** (nombre frame)

**Orden sugerido de documentación:**

1. Completar RF Fase 2 L1 (SCR-L1-040 … SCR-L1-101)
2. Desglosar L2 (SCR-L2-001 … SCR-L2-060)
3. Desglosar L3 por módulo (pedidos → productos → checkout → settings)
4. Cerrar esqueleto L4 con negocio

---

## 12. Registro de cambios

| Versión | Fecha | Cambio |
| --- | --- | --- |
| 1.0 | 2025-06-21 | Mapa maestro inicial: ~120 pantallas L1–L4 + modales + fases |
