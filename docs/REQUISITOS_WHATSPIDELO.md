# Requisitos de producto — WhatsPidelo

> **Estado:** borrador en construcción  
> **Versión:** 0.7  
> **Última actualización:** 2025-06-21  
> **Alcance actual de este documento:** capas L1 (Platform staff) y L2/L3 (merchant) — parcial; L4 (vitrina B2C) pendiente.  
> **Backend de referencia:** [brouTiendaBackend-danny](https://github.com/dannyoberto/brouTiendaBackend-danny)  
> **API producción:** [broutiendasbackend.vercel.app](https://broutiendasbackend.vercel.app) · [Swagger `/docs/v1`](https://broutiendasbackend.vercel.app/docs/v1)  
> **UI / prototipo:** [Figma Make — Brou Shop](https://www.figma.com/make/HkRhLXBJ8tokZNthlS2tC6/Brou---Shop) · preview login: `?preview-route=/login`

---

## 1. Propósito y uso de este documento

Este archivo consolida **requisitos funcionales, de navegación y de UI** para la migración de WhatsPidelo a **PostgreSQL + React**. Sirve como fuente única para diseño (Figma), implementación y QA.

**Documentos relacionados (referencia, no duplicar en exceso):**

| Documento / repo | Contenido |
| --- | --- |
| [brouTiendaBackend-danny](https://github.com/dannyoberto/brouTiendaBackend-danny) | Código fuente NestJS |
| [Swagger producción](https://broutiendasbackend.vercel.app/docs/v1) | Contratos API interactivos — **consultar al implementar frontend** |
| [OpenAPI JSON](https://broutiendasbackend.vercel.app/docs/v1-json) | Spec machine-readable (codegen, Postman) |
| [Figma Make — Brou Shop](https://www.figma.com/make/HkRhLXBJ8tokZNthlS2tC6/Brou---Shop) | Prototipo UI interactivo + código React exportable |
| `DOCUMENTACION_MAPA_NAVEGABILIDAD_SISTEMA.md` | Mapa general del sistema por capas |
| `schema_migracion_sheets.dbml` | Modelo de datos |
| `PROMPT_FIGMA_L1_PLATFORM_STAFF.md` | Especificación visual Fase 1 L1 |
| [PLAN_IMPLEMENTACION.md](./PLAN_IMPLEMENTACION.md) | **Plan por fases** — sprints F1, dependencias, DoD |
| [DISENO_SISTEMA_ESTADO.md](./DISENO_SISTEMA_ESTADO.md) | Design system BROU + herencia L1–L4 |
| [MAPA_NAVEGACION_PANTALLAS.md](./MAPA_NAVEGACION_PANTALLAS.md) | **Inventario maestro** ~120 pantallas L1–L4 + fases |
| `DOCUMENTACION_SITEMAP_POR_ROL_NOTION.md` | Site maps por actor (importable a Notion) |

> **Inventario de pantallas:** [MAPA_NAVEGACION_PANTALLAS.md](./MAPA_NAVEGACION_PANTALLAS.md) — IDs `SCR-L1-001`…, fases, estado doc/backend/Figma.

> **Naming:** repo backend *BrouStore*; producto SaaS *WhatsPidelo* en negocio/API. **Marca visual prioritaria: BROU** (ver [DISENO_SISTEMA_ESTADO.md](./DISENO_SISTEMA_ESTADO.md)).

**Convenciones globales**

- `:accountId`, `:storeId`, `:productId` → UUID en rutas admin.
- `:storeSlug`, `:productSlug` → identificadores legibles (solo vitrina L4).
- `:orderPublicId` → token público del pedido (`store_orders.public_id`).
- Prefijo L3: `/account/:accountId/stores/:storeId`
- **No usar en UI nueva:** `sheetId`, Google Sheets, rutas `/admin` legacy.
- Idioma UI: **español (es-VE)**. Fechas: DD/MM/YYYY. Monedas de ejemplo: USD, VES.

---

## 2. Visión del producto

WhatsPidelo es un SaaS multi-tienda tipo Shopify orientado a comercios en Venezuela/LATAM que venden por **catálogo online + WhatsApp**.

### 2.1 Capas del sistema

| Capa | Prefijo | Actor principal | Estado en este doc |
| --- | --- | --- | --- |
| **L1 — Platform** | `/platform/*` | Staff interno (`super_admin`) | Documentado (Fase 1) |
| **L2 — Cuenta** | `/account/:accountId/*` | Usuario comercio (`platform_users`) | Parcial (navegación) |
| **L3 — Admin tienda** | `…/stores/:storeId/*` | Owner / admin / billing / viewer | Parcial (navegación) |
| **L4 — Vitrina B2C** | `/:storeSlug` | Comprador | Pendiente |

### 2.2 Modelo mental multi-tenant

```
Staff (L1) ── ve todas las platform_accounts y stores

Usuario comercio
  └── Cuenta A (platform_accounts)     ← contexto L2
        ├── Tienda 1 (stores)          ← contexto L3
        ├── Tienda 2
        └── Tienda 3
  └── Cuenta B (si tiene otra membresía)
        └── Tienda 4
```

---

## 3. Actores y roles

### 3.1 Staff plataforma — `super_admin`

| Campo | Valor |
| --- | --- |
| Actor | Operador interno de BROU / WhatsPidelo |
| Tablas | `platform_staff_users`, `platform_staff_memberships` |
| Rol | `super_admin` (`platform_roles.scope = platform_staff`) |
| Login | `/platform/login` |
| Objetivo | Administrar clientes SaaS, tiendas, billing, planes y configuración global |

**Sub-roles staff futuros (pendiente):** `support`, `finance_readonly`, etc.

### 3.2 Usuario comercio — `platform_users`

| Campo | Valor |
| --- | --- |
| Actor | Dueño o miembro del equipo del cliente SaaS |
| Tablas | `platform_users`, `account_users`, `platform_accounts`, `stores` |
| Login | `/login` |
| Roles membresía | `owner` · `admin` · `billing` · `viewer` (`scope = account_membership`) |

### 3.3 Comprador B2C — `store_customers`

> **Pendiente:** definir rutas L4, checkout, cuenta comprador.

---

## 4. Requisitos transversales (todas las capas autenticadas)

### 4.1 Identificadores en UI

| Contexto | Regla |
| --- | --- |
| Tablas secundarias staff | UUID truncado |
| Tiendas | Slug legible + copy icon |
| Legacy | Solo tooltip "ID legacy" en pantalla Migración (staff) |

### 4.2 Estilo visual — marca BROU (oficial)

> **Decisión:** paleta y UI siguen **BROU** (`theme.css` en Figma Make). El verde WhatsApp `#25D366` no se usa como primario.

- Admin SaaS moderno; referencia de layout: Shopify Admin, Linear, Stripe Dashboard.
- Modo claro por defecto; dark mode con tokens en `theme.css`.
- **Tipografía:** Inter (cargar en frontend); H1 24–28px, body 14–16px.
- **Colores marca BROU:**

| Token | Light | Dark | Uso |
| --- | --- | --- | --- |
| Verde BROU | `#1EE200` | `#1EE200` | Acento, icono activo, primary dark |
| Navy BROU | `#000943` | — | Primary light, CTAs, item sidebar activo |
| Azul acción | `#006BFF` | — | CTAs secundarios (formularios, crear) |
| Fondo página | `#ffffff` / `#f5f5f7` login | `#0a0a0a` | Background |
| Card | `#ffffff` | `#151515` | Cards |
| Texto secundario | `#717182` / `#5a5a68` | `#888888` | Muted |
| Input fill | `#f3f3f5` | `#121212` | Campos |
| Success | `#10b981` | `#10b981` | Semántico |
| Error | `#d4183d` | destructive | Semántico |
| Warning | `#f59e0b` | — | Semántico (definir token) |
| Info | `#006BFF` | — | Semántico |

- **Radius:** `--radius` 10px (`0.625rem`); cards `rounded-xl` / `rounded-2xl`.
- **Espaciado base:** 8px (escala Tailwind).
- **Iconografía:** Lucide, 20–24px.

Fuente de tokens: Figma Make → `src/styles/theme.css` · detalle en [DISENO_SISTEMA_ESTADO.md](./DISENO_SISTEMA_ESTADO.md).

### 4.3 Layout maestro L1 (staff autenticado)

| Elemento | Especificación |
| --- | --- |
| Sidebar | Fija ~256px (`lg:w-64`), colapsable a iconos; fondo `--sidebar` (claro en Make; navy `#000943` en item activo) |
| Branding | Logo **BROU** + badge módulo (ej. «Platform», «Shop») |
| Header | Breadcrumb, búsqueda global, notificaciones, avatar (Mi perfil, Cerrar sesión) |
| Contenido | max-width ~1280px (`max-w-7xl`), padding 24–32px |
| Breakpoint diseño | Desktop 1440px; tablet 768px en listas clave |

### 4.5 Design system compartido (L1 → L2 → L3 → L4)

Un solo sistema visual **BROU** para todas las capas. Detalle en [DISENO_SISTEMA_ESTADO.md](./DISENO_SISTEMA_ESTADO.md) §7.1.

| Capa | Hereda tokens + shadcn | Qué es distinto |
| --- | --- | --- |
| L1 Platform | ✅ | Menú staff, badge «Platform» |
| L2 Cuenta | ✅ | Menú cuenta, selector si multi-cuenta |
| L3 Admin tienda | ✅ | Menú tienda, selector de tienda en header |
| L4 Vitrina | ✅ base + `colores_json` tienda | Sin sidebar admin; branding del comercio |

Al escribir RF de L2/L3/L4: referenciar §4.2 y §4.6; no redefinir colores ni componentes.

### 4.6 Componentes reutilizables (design system)

> Lista para Figma/implementación. **Mismos componentes en L1–L4** salvo layout vitrina L4.

- [ ] Button: primary, secondary, ghost, danger; sm/md/lg; loading
- [ ] Input, Select, Textarea, Checkbox, Switch
- [ ] Badge estado cuenta: `lead`, `active`, `past_due`, `suspended`, `cancelled`
- [ ] Badge suscripción: `trialing`, `active`, `past_due`, `paused`, `cancelled`, `expired`
- [ ] Data table: sticky header, sort, hover, selección, paginación
- [ ] Empty state, Modal confirmación, Drawer 480px, Tabs, Stat cards, Toast, Skeleton

---

## 5. L1 — Platform (staff)

**Prioridad actual:** Fase 1 — Cuentas y tiendas.

### 5.1 Menú sidebar (orden oficial)

| # | Ítem | Ruta | Entidad |
| --- | --- | --- | --- |
| 1 | Dashboard | `/platform` | KPIs cross-tenant |
| 2 | Cuentas | `/platform/accounts` | `platform_accounts` |
| 3 | Tiendas | `/platform/stores` | `stores` |
| 4 | Usuarios comercio | `/platform/users` | `platform_users` |
| 5 | Planes | `/platform/plans` | `platform_plans` |
| 6 | Suscripciones | `/platform/subscriptions` | `store_subscriptions` |
| 7 | Facturas | `/platform/invoices` | `subscription_invoices` |
| 8 | Staff | `/platform/staff` | `platform_staff_users` |
| 9 | Roles y permisos | `/platform/roles` | `platform_roles` |
| 10 | Estados de pedido | `/platform/order-statuses` | `order_statuses` |
| 11 | Migración legacy | `/platform/migration` | ETL legacy |
| — | Mi perfil | `/platform/me` | Header avatar |

### 5.2 Árbol de rutas L1

```
/platform/login
/platform/recover                    → opcional

/platform                            → Dashboard
├── /platform/accounts
│   ├── /platform/accounts/new
│   ├── /platform/accounts/:accountId    ?tab=resumen|tiendas|equipo|facturacion|actividad
│   └── /platform/accounts/:accountId/edit
├── /platform/stores
│   ├── /platform/stores/:storeId
│   ├── /platform/stores/:storeId/edit
│   └── /platform/stores/new?accountId=:accountId
├── /platform/users … /platform/migration
└── /platform/me
```

### 5.3 Pantallas — Fase 1 (requeridas)

#### RF-L1-001 — Login staff

| Campo | Detalle |
| --- | --- |
| Ruta | `/platform/login` |
| Campos | Email, Contraseña, "Recordarme" |
| Branding | Logo BROU; título «Acceso Platform» (o «Brou \| Platform») |
| Acciones | Iniciar sesión; link recuperar contraseña |
| Restricciones | Sin registro público; MFA informativo (futuro) |

#### RF-L1-002 — Dashboard

| Campo | Detalle |
| --- | --- |
| Ruta | `/platform` |
| KPIs | Cuentas activas, tiendas activas, trials, facturas vencidas |
| Secciones | Actividad reciente; cuentas `past_due` con CTA "Ver cuenta" |
| CTA | "Nueva cuenta" |

#### RF-L1-003 — Lista de cuentas

| Campo | Detalle |
| --- | --- |
| Ruta | `/platform/accounts` |
| Filtros | Razón social, email facturación, RIF; estado; país |
| Columnas | legal_name (link), trade_name, billing_email, tax_id, country_code, status badge, # tiendas, created_at, acciones |
| Estados | `lead` · `active` · `past_due` · `suspended` · `cancelled` |
| Empty state | "Aún no hay cuentas" + CTA crear |

#### RF-L1-004 — Nueva cuenta

| Campo | Detalle |
| --- | --- |
| Ruta | `/platform/accounts/new` |
| Sección A | legal_name*, trade_name, tax_id, billing_email*, phone, country_code (default VE), status inicial |
| Sección B | Owner opcional: full_name, email*, checkbox invitación por email |
| Acciones | Cancelar · Guardar cuenta |

#### RF-L1-005 — Detalle de cuenta

| Campo | Detalle |
| --- | --- |
| Ruta | `/platform/accounts/:accountId` |
| Header | Nombre, badge estado, Editar · Suspender · Crear tienda |
| Tab Resumen | Datos fiscales, métricas, alerta si past_due/suspended |
| Tab Tiendas | Sub-tabla stores; acciones Ver · Abrir vitrina · Editar; "+ Agregar tienda" |
| Tab Equipo | account_users: nombre, email, rol, contacto principal, acciones |
| Tab Facturación | subscription_invoices + MRR placeholder |
| Tab Actividad | Placeholder auditoría |

#### RF-L1-006 — Editar cuenta

| Campo | Detalle |
| --- | --- |
| Ruta | `/platform/accounts/:accountId/edit` |
| Regla | Confirmación modal al pasar a `suspended` o `cancelled` |
| UX | Guardar sticky footer |

#### RF-L1-007 — Lista global de tiendas

| Campo | Detalle |
| --- | --- |
| Ruta | `/platform/stores` |
| Filtros | Nombre, slug, email; cuenta; suscripción; país/timezone |
| Columnas | Tienda, slug, cuenta dueña (link), contacto, plan/badge, timezone, created_at, acciones |
| Opcional | Toggle vista cards (1 ejemplo) |

#### RF-L1-008 — Detalle tienda (vista staff)

| Campo | Detalle |
| --- | --- |
| Ruta | `/platform/stores/:storeId` |
| Layout | 2 columnas: identidad/URLs/apariencia \| suscripción/add-ons/acciones staff |
| Acciones staff | Entrar como merchant (disabled hint), Editar, Suspender |
| Extra | Link cuenta dueña; pedidos recientes (5 filas, solo lectura) |

#### RF-L1-009 — Crear / editar tienda

| Campo | Detalle |
| --- | --- |
| Rutas | `/platform/stores/new`, `/platform/stores/:storeId/edit`, drawer desde detalle cuenta |
| Campos | account_id (readonly si preseleccionado), slug* (validación inline), nombre_comercial*, nombre_corto, descripción, RIF, email*, teléfono, dirección, timezone, short_url, facebook_pixel_id |
| Post-creación | CTA "Asignar plan" si no hay suscripción |

#### RF-L1-010 — Suspender cuenta o tienda

| Campo | Detalle |
| --- | --- |
| UI | Modal/drawer confirmación |
| Campos | Motivo (obligatorio), checkbox notificar owner |
| Acción | Confirmar suspensión (danger) |

### 5.4 Pantallas L1 — Fases posteriores

| Módulo | Rutas | Estado doc |
| --- | --- | --- |
| Planes | `/platform/plans`, `/new`, `/:planId` | Pendiente detalle |
| Suscripciones | `/platform/subscriptions`, `/:subscriptionId`, `…/addons` | Pendiente detalle |
| Facturas | `/platform/invoices`, `/:invoiceId` | Pendiente detalle |
| Usuarios comercio | `/platform/users`, `/:userId` | Pendiente detalle |
| Staff interno | `/platform/staff`, `/new`, `/:staffUserId` | Pendiente detalle |
| Roles | `/platform/roles`, `/:roleId` | Pendiente detalle |
| Estados pedido | `/platform/order-statuses`, `/:code` | Pendiente detalle |
| Migración | `/platform/migration` | Pendiente detalle |
| Mi perfil | `/platform/me` | Pendiente detalle |

### 5.5 Flujos principales L1

| Flujo | Pasos |
| --- | --- |
| Onboarding cliente | Cuentas → Nueva → Invitar owner → Crear tienda → Asignar suscripción |
| Soporte moroso | Dashboard alertas → Detalle `past_due` → Tab Facturación → Suspender si aplica |
| Revisar tienda | Tiendas → Detalle → Ver vitrina / Gestionar suscripción |

### 5.6 Lo que L1 NO incluye

- Panel merchant `/account/*`
- Vitrina B2C como flujo de compra (solo link externo)
- Login comerciantes `/login`
- Operación completa catálogo/pedidos (solo lectura resumida en detalle tienda)

### 5.7 Estados y edge cases (diseño + QA)

- [ ] Tabla 0 resultados (empty state)
- [ ] Cuenta suspended: banner rojo persistente en detalle
- [ ] Slug duplicado: input error inline
- [ ] Loading skeleton dashboard y tablas
- [ ] Modal suspensión abierto (component instance)

### 5.8 Datos de ejemplo (mocks)

| Entidad | Datos |
| --- | --- |
| Cuenta 1 | "Panadería La Esquina C.A." / "La Esquina" / J-40123456-7 / facturacion@laesquina.com / active / 2 tiendas |
| Cuenta 2 | "Distribuidora Norte 2020" / "Norte Dist." / past_due / 1 tienda |
| Tienda 1 | "La Esquina Online" / la-esquina / hola@laesquina.com / America/Caracas / Pro / active |
| Tienda 2 | "La Esquina Express" / la-esquina-express / Basic / trialing |
| Staff | María González / maria@whatspidelo.com / super_admin |

### 5.9 Prototipo navegable mínimo (Figma)

Login → Dashboard → Cuentas → Detalle cuenta (tab Tiendas) → Detalle tienda

---

## 6. L2 — Cuenta (merchant)

> **Estado:** navegación documentada; RF detallados pendientes.  
> **Diseño:** hereda tokens BROU + componentes shadcn (§4.5). Solo cambia menú y contexto cuenta.

### 6.1 Selector de contexto

1. Tras login → 1 cuenta → `/account/:accountId`
2. Varias cuentas → `/account/select`
3. Entrada L3 → selector de tienda en header

### 6.2 Menú L2

| Ítem | Ruta | Rol mínimo |
| --- | --- | --- |
| Inicio | `/account/:accountId` | viewer |
| Tiendas | `/account/:accountId/stores` | viewer |
| Equipo | `/account/:accountId/team` | admin |
| Suscripciones | `/account/:accountId/subscriptions` | billing |
| Facturación | `/account/:accountId/billing` | billing |
| Ajustes | `/account/:accountId/settings` | admin |
| Mi perfil | `/account/me` | todos |

### 6.3 Rutas L2 (árbol)

```
/login, /register, /recover
/account/select
/account/:accountId
├── /stores, /stores/new
├── /team, /team/invite, /team/:userId
├── /subscriptions, /subscriptions/:subscriptionId
├── /billing, /billing/invoices/:invoiceId
└── /settings
```

### 6.4 Matriz permisos L2

| Pantalla | owner | admin | billing | viewer |
| --- | --- | --- | --- | --- |
| Inicio | ✅ | ✅ | ✅ | 👁 |
| Tiendas | ✅ | ✅ | 👁 | 👁 |
| Crear tienda | ✅ | ✅ | ❌ | ❌ |
| Equipo | ✅ | ✅ | ❌ | ❌ |
| Suscripciones | ✅ | 👁 | ✅ | ❌ |
| Facturación | ✅ | 👁 | ✅ | ❌ |
| Ajustes | ✅ | ✅ | ❌ | ❌ |

### 6.5 Requisitos funcionales L2

> **Pendiente:** desglosar RF-L2-001… por pantalla (similar a sección 5.3).

---

## 7. L3 — Admin tienda (merchant)

> **Estado:** navegación documentada; RF detallados pendientes.  
> **Diseño:** hereda BROU; layout = mismo shell que L2 + selector de tienda en header.

### 7.1 Entrada

Desde L2 Tiendas → **Administrar** → `/account/:accountId/stores/:storeId`

### 7.2 Menú L3 (sidebar)

| Sección | Ítem | Ruta relativa |
| --- | --- | --- |
| — | Dashboard | `/` |
| Ventas | Pedidos | `/orders` |
| Ventas | Pipeline | `/orders/board` |
| Clientes | Compradores | `/customers` |
| Catálogo | Productos | `/products` |
| Catálogo | Categorías | `/categories` |
| Contenido | Medios | `/media` |
| Comercial | Extras | `/extras` |
| Comercial | Cupones | `/coupons` |
| Checkout | Zonas delivery | `/delivery-zones` |
| Checkout | Métodos de pago | `/payment-methods` |
| Checkout | Monedas | `/currencies` |
| Checkout | Campos checkout | `/checkout-fields` |
| Config | General, Horarios, Banners, Apariencia | `/settings/*` |
| — | Ver tienda | `/:storeSlug` (externo) |

**Header L3:** breadcrumb `Cuenta > {tienda} > {módulo}` + selector de tienda.

### 7.3 Rutas L3 (productos como ejemplo)

```
/products/new
/products/:productId
  ├── /variants, /options, /media, /extras, /relations
/categories/:categoryId
/orders/:orderPublicId
… (ver sitemap completo en doc Notion)
```

### 7.4 Matriz permisos L3

| Pantalla | owner | admin | billing | viewer |
| --- | --- | --- | --- | --- |
| Dashboard | ✅ | ✅ | 👁 | 👁 |
| Pedidos | ✅ | ✅ | 👁 | 👁 |
| Clientes B2C | ✅ | ✅ | ❌ | 👁 |
| Productos / categorías | ✅ | ✅ | ❌ | 👁 |
| Medios | ✅ | ✅ | ❌ | ❌ |
| Extras / cupones | ✅ | ✅ | ❌ | ❌ |
| Checkout / envío / pagos | ✅ | ✅ | ❌ | ❌ |
| Config tienda | ✅ | ✅ | ❌ | 👁 |
| Ver vitrina | ✅ | ✅ | ✅ | ✅ |

### 7.5 Requisitos funcionales L3

> **Pendiente:** RF por módulo (pedidos, catálogo, checkout, settings).

---

## 8. L4 — Vitrina B2C

> **Estado:** esqueleto de rutas; RF pendientes.  
> **Diseño:** hereda componentes base BROU; **tema visual** del comercio vía `stores.colores_json` (configurable en L3 → Apariencia). Sin sidebar admin.

---

## 9. Requisitos no funcionales

> **Referencia obligatoria:** `.cursor/rules/owasp-security.mdc` · [OWASP Top 10](https://owasp.org/www-project-top-ten/) · [OWASP ASVS](https://owasp.org/www-project-application-security-verification-standard/) (nivel aplicable a SPA admin React).

### 9.1 Seguridad (OWASP / ASVS)

| Control | Objetivo | Estado Fase 1 |
| --- | --- | --- |
| **A01 — Control de acceso** | RBAC en backend; frontend no confía solo en ocultar UI | ⚠️ Menú deshabilitado; permisos API pendientes Fase 2 |
| **A02 — Criptografía** | Prod solo HTTPS; `VITE_API_BASE_URL` con TLS | ✅ |
| **A03 — Inyección / XSS** | React escapa output; sin `dangerouslySetInnerHTML` en pantallas admin; validar inputs | ✅ básico; validación fuerte slug/RIF pendiente |
| **A04 — Diseño inseguro** | Rutas `/platform/*` protegidas; logout y 401 limpian sesión | ✅ |
| **A05 — Configuración** | Security headers en `vercel.json` (CSP, X-Frame-Options, nosniff, Referrer-Policy) | ✅ |
| **A06 — Componentes vulnerables** | `npm audit` sin high/critical antes de release | ✅ (react-router 7.18+, vite 6.4.3+) |
| **A07 — Auth / sesión** | JWT en `Authorization: Bearer`; no token en URL/logs/toasts | ⚠️ Token en `localStorage`/`sessionStorage` (excepción documentada SPA; ASVS prefiere httpOnly cookie) |
| **A08 — Integridad software** | Lockfile; deps mantenidas; sin código legacy con PII en logs | ✅ legacy Make eliminado |
| **A09 — Logging / auditoría** | Errores genéricos al usuario; sin PII en `console.log`; auditoría suspensión vía API | ⚠️ API auditoría P2; motivo no se persiste en cliente |
| **A10 — SSRF** | N/A frontend directo; links externos con `rel="noreferrer"` | ✅ vitrina |

**Manejo HTTP en cliente**

| Código | Comportamiento UI |
| --- | --- |
| 401 | Limpia token; redirige a `/platform/login` |
| 403 | Mensaje «No tienes permiso…» (sin filtrar stack) |
| 429 | Mensaje rate-limit genérico |
| 5xx | Mensaje genérico de servidor |

**Excepciones documentadas (requieren decisión antes de prod)**

1. JWT en storage del navegador — riesgo XSS → robo de token; mitigar con CSP + sin XSS; ideal migrar a cookie httpOnly cuando backend lo soporte.
2. Motivo de suspensión — modal obligatorio en UI; persistencia solo cuando exista endpoint de auditoría (no `sessionStorage`).

### 9.2 Otros NFR

| Área | Borrador |
| --- | --- |
| Autenticación | Staff `/platform/login`; merchant `/login`; MFA staff futuro |
| Autorización | RBAC por `permission_key`; matrices L2/L3 como base |
| i18n | es-VE en UI; timezone IANA por tienda |
| Responsive | L1 desktop-first 1440px; tablet 768px en listas clave |
| Accesibilidad | Pendiente definir nivel objetivo (WCAG) |
| Performance | Pendiente |
| Auditoría | Tab Actividad L1 placeholder; logging operaciones sensibles vía API (P2) |

---

## 10. Entidades de datos (referencia rápida)

> Detalle completo en `schema_migracion_sheets.dbml`.

| Entidad | Uso principal |
| --- | --- |
| `platform_accounts` | Cliente SaaS contratante |
| `platform_users` | Usuarios comercio |
| `account_users` | Membresía usuario ↔ cuenta |
| `stores` | Tienda online |
| `platform_plans` | Planes SaaS |
| `store_subscriptions` | Suscripción por tienda |
| `store_subscription_addons` | Add-ons activos |
| `subscription_invoices` | Facturación SaaS |
| `platform_staff_users` | Staff interno |
| `platform_roles` | Roles y permisos |
| `order_statuses` | Catálogo global estados pedido |
| `store_orders` | Pedidos B2C (lectura staff en L1) |

---

## 11. Roadmap de documentación

| Fase | Contenido | Estado |
| --- | --- | --- |
| **A** | L1 Fase 1 — cuentas y tiendas (este doc §5) | ✅ Integrado |
| **B** | L1 Fase 2 — planes, suscripciones, facturas, staff, roles | Pendiente |
| **C** | L2 — RF detallados por pantalla | Pendiente |
| **D** | L3 — RF por módulo (pedidos, catálogo, checkout) | Pendiente |
| **E** | L4 — vitrina y comprador | Pendiente |
| **F** | APIs (mapeo L1 en §14), integraciones WhatsApp, pagos | En progreso |
| **G** | Criterios de aceptación y casos de prueba | Pendiente |
| **H** | Figma Make → alineación con L1 Platform | En progreso (§15) |
| **I** | Plan implementación Fases 1–6 | ✅ [PLAN_IMPLEMENTACION.md](./PLAN_IMPLEMENTACION.md) |

---

## 12. Registro de cambios

| Versión | Fecha | Cambio |
| --- | --- | --- |
| 0.7 | 2025-06-21 | Enlace a PLAN_IMPLEMENTACION.md |
| 0.5 | 2025-06-21 | Enlace a MAPA_NAVEGACION_PANTALLAS.md (inventario maestro) |
| 0.4 | 2025-06-21 | Figma Make Brou Shop: inventario pantallas, stack UI, mapeo vs L1 |
| 0.3 | 2025-06-21 | URL producción + Swagger/OpenAPI en Vercel |
| 0.2 | 2025-06-21 | Integración backend BrouStore: stack, módulos, mapeo API L1, brechas |
| 0.1 | 2025-06-21 | Documento inicial: L1 Fase 1 + navegación L2/L3 desde sitemap y prompt Figma |

---

## 13. Apéndice — Checklist diseño Figma L1

Frames mínimos (`L1 / [Nombre] / Desktop 1440`):

- [ ] Login staff
- [ ] Dashboard
- [ ] Lista cuentas (+ tablet 768px)
- [ ] Nueva cuenta
- [ ] Detalle cuenta (tabs Resumen, Tiendas, Equipo, Facturación)
- [ ] Editar cuenta
- [ ] Lista tiendas
- [ ] Detalle tienda
- [ ] Crear/editar tienda (drawer o página)
- [ ] Modal suspensión
- [ ] Página Components (design system)
- [ ] Estados: empty, skeleton, error slug, banner suspended

Organización Figma: página **L1 Platform**, secciones **Components**, **Screens**, **States**.

---

## 14. Backend — BrouStore API

> Inventario basado en el repo [brouTiendaBackend-danny](https://github.com/dannyoberto/brouTiendaBackend-danny). Ampliar cuando el backend evolucione.

### 14.1 Stack, entornos y convenciones

| Aspecto | Valor |
| --- | --- |
| Framework | NestJS + TypeORM |
| Base de datos | PostgreSQL (Docker Compose incluido) |
| Auth backoffice | JWT Bearer (`AuthGuard('jwt')`) |
| Prefijo global | `/api` |
| Versionado | URI `/v1` → base **`/api/v1/...`** |
| Público (L4) | `/api/v1/public/stores/:slug/...` sin JWT |

**Entornos**

| Entorno | Base URL | Swagger | OpenAPI JSON |
| --- | --- | --- | --- |
| **Producción** | `https://broutiendasbackend.vercel.app` | [/docs/v1](https://broutiendasbackend.vercel.app/docs/v1) | [/docs/v1-json](https://broutiendasbackend.vercel.app/docs/v1-json) |
| **Local** | `http://localhost:3000` | `/docs/v1` | `/docs/v1-json` |

**Desarrollo local:** clonar repo → `docker-compose up -d` → `npm install` → `npm run start:dev`

> El Swagger en producción lista **todos los endpoints desplegados** (~30 tags). Usar como referencia viva; este doc resume el mapeo a pantallas L1/L3.

### 14.2 Módulos implementados (32 controllers)

**Plataforma / L1**

| Recurso API | Módulo | Notas |
| --- | --- | --- |
| `POST /api/v1/login` | authentication | Solo `platform_staff_users` hoy |
| `platform-accounts` | platform_accounts | CRUD + `GET :id/stores` |
| `platform-users` | platform_users | CRUD usuarios comercio |
| `account-users` | account_users | Membresía cuenta ↔ usuario |
| `platform-staff-users` | platform_staff_users | Staff interno |
| `platform-staff-memberships` | platform_staff_memberships | Roles staff |
| `platform-roles` | platform_roles | Catálogo roles |
| `platform-role-permissions` | platform_role_permissions | Permisos por rol |
| `platform-plans` | platform_plans | Planes SaaS |
| `stores` | stores | CRUD + anidados (settings, horarios, suscripción) |
| `store-subscriptions` | store_subscriptions | Por tienda |
| `subscription-invoices` | subscription_invoices | Por cuenta, tienda o suscripción |
| `order-statuses` | order_statuses | Catálogo global |

**Operación tienda / L3**

| Recurso API | Área |
| --- | --- |
| `store-products`, `store-product-variants`, `store-product-options`, … | Catálogo |
| `store-product-categories` | Categorías |
| `store-orders`, `store-order-items` | Pedidos |
| `store-customers`, `store-customer-addresses` | Compradores |
| `store-media`, `store-media-derivatives` | Medios |
| `store-extras`, `store-extra-groups` | Extras |
| `store-settings`, `store-operating-hours` | Config tienda |
| `store-currency-settings`, `currencies` | Monedas |

**Vitrina / L4 (parcial)**

| Endpoint | Descripción |
| --- | --- |
| `GET public/stores/:slug/catalog` | Catálogo publicado |
| `GET public/stores/:slug/is-open` | Tienda abierta ahora |
| `POST public/stores/:slug/orders` | Pedido invitado |

### 14.3 Mapeo pantallas L1 → API (Fase 1)

| Pantalla / RF | Rutas UI | API existente | Estado |
| --- | --- | --- | --- |
| RF-L1-001 Login | `/platform/login` | `POST /api/v1/login` | ✅ Staff JWT |
| RF-L1-002 Dashboard KPIs | `/platform` | — | ❌ Sin endpoint agregado |
| RF-L1-002 Actividad reciente | `/platform` | — | ❌ Pendiente auditoría |
| RF-L1-003 Lista cuentas | `/platform/accounts` | `GET /api/v1/platform-accounts` | ⚠️ Sin filtros/paginación |
| RF-L1-004 Nueva cuenta | `/platform/accounts/new` | `POST /api/v1/platform-accounts` | ⚠️ Owner/invitación en flujo aparte (`platform-users` + `account-users`) |
| RF-L1-005 Detalle — Resumen | `…/accounts/:id` | `GET /api/v1/platform-accounts/:id` | ✅ |
| RF-L1-005 Tab Tiendas | `?tab=tiendas` | `GET /api/v1/platform-accounts/:id/stores` | ✅ |
| RF-L1-005 Tab Equipo | `?tab=equipo` | `GET /api/v1/account-users` | ⚠️ Sin filtro por `accountId` en listado |
| RF-L1-005 Tab Facturación | `?tab=facturacion` | `GET /api/v1/subscription-invoices/by-account/:accountId` | ✅ |
| RF-L1-006 Editar cuenta | `…/edit` | `PATCH /api/v1/platform-accounts/:id` | ✅ status vía body |
| RF-L1-007 Lista tiendas | `/platform/stores` | `GET /api/v1/stores?accountId=` | ⚠️ Filtros UI (slug, plan) no en API |
| RF-L1-008 Detalle tienda | `/platform/stores/:id` | `GET /api/v1/stores/:id` + `GET …/subscription/current` | ✅ Pedidos recientes: `store-orders?storeId=` |
| RF-L1-009 Crear/editar tienda | `/platform/stores/new` | `POST/PATCH /api/v1/stores` | ✅ |
| RF-L1-009 Asignar plan | post-creación | `POST /api/v1/store-subscriptions` | ✅ |
| RF-L1-010 Suspender | modal | `PATCH platform-accounts` / `PATCH stores` con `status` | ⚠️ Sin motivo, notificación ni endpoint dedicado |

### 14.4 Brechas backend vs requisitos (priorizar)

| Brecha | Impacto UI L1 | Sugerencia |
| --- | --- | --- |
| Sin dashboard/KPIs agregados | RF-L1-002 | `GET /platform/dashboard` o queries dedicadas |
| Sin paginación/filtros en listados | Tablas cuentas/tiendas | Query params estándar (`page`, `limit`, `status`, `q`) |
| Login solo staff | L2 merchant `/login` | Segundo flujo auth `platform_users` |
| Sin RBAC por `permission_key` | Todos los JWT ven todo | Guards por rol/permiso |
| Suspender sin auditoría | RF-L1-010 | Endpoint `POST …/suspend` + motivo + email |
| `account-users` sin filtro cuenta | Tab Equipo | `GET account-users?accountId=` |
| Alta cuenta + owner atómica | Wizard nueva cuenta | Transaction o endpoint compuesto |
| Impersonation merchant | Acción staff | Pendiente diseño API |
| Migración legacy | `/platform/migration` | Módulo ETL no presente aún |

### 14.5 Entidades alineadas con el backend

Campos clave ya modelados en TypeORM (coinciden con requisitos UI):

**`platform_accounts`:** `legalName`, `tradeName`, `taxId`, `billingEmail`, `phone`, `countryCode`, `status`, timestamps.

**`stores`:** `accountId`, `slug`, `nombreComercial`, `nombreCorto`, `descripcion`, `rif`, `email`, `telefono`, `direccion`, `timezone`, `shortUrl`, `photoUrl`, `facebookPixelId`, `coloresJson`, `legacySheetId` (solo staff/ETL).

### 14.6 Próximo paso sugerido (doc)

- [ ] Matriz completa L3 pantalla → endpoint (§7)
- [ ] Contratos request/response por RF (desde Swagger)
- [ ] Definir endpoints faltantes del dashboard y suspensión antes de implementar frontend L1

---

## 15. UI — Figma Make «Brou Shop»

> **Archivo:** [Brou — Shop](https://www.figma.com/make/HkRhLXBJ8tokZNthlS2tC6/Brou---Shop)  
> **File key:** `HkRhLXBJ8tokZNthlS2tC6`  
> **Tipo:** Figma **Make** (app React interactiva, no frames estáticos de diseño)  
> **Preview login:** [abrir `/login`](https://www.figma.com/make/HkRhLXBJ8tokZNthlS2tC6/Brou---Shop?preview-route=%2Flogin)

### 15.1 Qué es este archivo

Es un **prototipo funcional exportable** (React + Vite + Tailwind + shadcn/ui) con branding BROU. Parte de una plantilla de agendamiento (*AgentCitas*); hay que **adaptarlo** al panel L1 WhatsPidelo (`/platform/*`, cuentas SaaS, tiendas, suscripciones).

**Stack del prototipo**

| Capa | Tecnología |
| --- | --- |
| UI | React 18, TypeScript, Vite |
| Estilos | Tailwind CSS 4, CSS variables (`theme.css`) |
| Componentes | shadcn/ui + Radix UI (~40 primitivos) |
| Routing | React Router 7 |
| Tema | `next-themes` (light/dark) |
| Iconos | Lucide React |
| Animación | Motion (login) |
| Gráficos | Recharts (métricas) |

### 15.2 Rutas actuales en Figma Make

| Ruta Make | Pantalla | Rol en prototipo |
| --- | --- | --- |
| `/login` | Login | Auth mock (credenciales demo) |
| `/` | Dashboard | KPIs, notificaciones |
| `/calendar` | Calendario | Citas (dominio agendamiento) |
| `/services` | Roles y servicios | CRUD servicios |
| `/staff` | Personal | CRUD staff local |
| `/locations` | Localizaciones | Sucursales |
| `/metrics` | Métricas | Gráficos |
| `/settings` | Configuraciones | Perfil, tema, empresa |
| `/users` | Usuarios | Solo `super_admin` |
| `/companies` | Empresas | Solo `super_admin` — **parcialmente análogo a Cuentas** |
| `/clients` | Clientes | Solo `admin` — no aplica a L1 staff |

**Sidebar `super_admin`:** Dashboard, Localizaciones, Métricas, Empresas, Usuarios, Configuraciones (oculta Calendario, Servicios, Personal).

### 15.3 Tokens BROU (oficial — `theme.css`)

| Token | Valor | Uso |
| --- | --- | --- |
| `--primary` | `#000943` (light) / `#1EE200` (dark) | Botones, focus ring |
| `--active-icon` | `#1EE200` | Icono nav activo |
| CTAs formularios | `#006BFF` | Crear, acciones en tablas |
| Fondo login | `#f5f5f7` | Pantalla auth |
| Sidebar activo | `bg-[#000943]` + icono `#1EE200` | Navegación L1 |

Ver tabla completa en §4.2 y [DISENO_SISTEMA_ESTADO.md](./DISENO_SISTEMA_ESTADO.md).

### 15.4 Mapeo Figma Make → requisitos L1 Platform

| Pantalla Make | Ruta objetivo L1 | RF | Estado |
| --- | --- | --- | --- |
| `login.tsx` | `/platform/login` | RF-L1-001 | ⚠️ Ajustar copy a «Brou \| Platform»; conectar API |
| `dashboard.tsx` | `/platform` | RF-L1-002 | ⚠️ KPIs deben ser cuentas/tiendas/trials/facturas, no citas |
| `companies.tsx` | `/platform/accounts` | RF-L1-003–006 | ⚠️ Renombrar conceptos; tabla vs cards; campos `platform_accounts` + owner |
| — | `/platform/stores` | RF-L1-007–009 | ❌ No existe en Make |
| — | Detalle cuenta (tabs) | RF-L1-005 | ❌ No existe |
| — | Modal suspensión | RF-L1-010 | ❌ No existe |
| `users.tsx` | `/platform/users` o `/platform/staff` | L1 Fase 2 | ⚠️ Revisar cuál módulo cubre |
| `calendar`, `services`, `staff`, `clients` | — | — | ❌ Dominio agendamiento; **no usar en L1** |
| `layout.tsx` | Layout maestro L1 | §4.3 | ✅ Base reutilizable (sidebar, header, avatar, dark mode) |
| `components/ui/*` | Design system | §4.4 | ✅ shadcn listo (button, table, dialog, drawer, badge, tabs…) |

### 15.5 Componentes reutilizables ya en Make

Listos para el frontend real (carpeta `src/app/components/`):

- **Layout:** `layout.tsx`, `protected-route.tsx`, `page-title.tsx`, `kpi-card.tsx`, `empty-state.tsx`, `view-toggle.tsx`
- **UI base:** button, input, table, dialog, drawer/sheet, badge, tabs, pagination, skeleton, sonner (toast), sidebar, breadcrumb, etc.

### 15.6 Brechas de alineación (acción diseño/dev)

1. **Prefijo rutas:** `/` → `/platform/*` en app final.
2. **Naming UI:** «Empresas» → «Cuentas»; agregar «Tiendas» al menú L1.
3. **Menú sidebar:** reemplazar ítems de agendamiento por los 11 ítems oficiales (§5.1).
4. **Login copy:** «Brou \| Platform» + «Acceso Platform» (mantener estilo login actual).
5. **Auth:** reemplazar mock (`auth-context`) por JWT del backend.
6. **Pantallas faltantes:** lista/detalle tiendas, tabs cuenta, wizard nueva cuenta, modal suspensión.

### 15.7 Estrategia sugerida

```
Figma Make (shell UI + design system)
        ↓ adaptar rutas, menú, copy
Frontend React repo (nuevo o export de Make)
        ↓ conectar API
https://broutiendasbackend.vercel.app/api/v1
```

**Export desde Make:** el archivo incluye `EXPORT_GUIDE.md` y script `export-project.sh` para bajar el código a un repo local.

### 15.8 Checklist alineación Figma → L1

- [ ] Renombrar módulo agenda → Platform (copy y menú §5.1)
- [ ] Sidebar con menú oficial §5.1
- [ ] Login conectado a API real
- [ ] Dashboard con KPIs de plataforma
- [ ] Cuentas: tabla + filtros + estados badge
- [ ] Nueva cuenta / editar / detalle con tabs
- [ ] Módulo Tiendas completo
- [ ] Eliminar o aislar pantallas de agendamiento (calendar, services…)
- [ ] Prototipo navegable: Login → Dashboard → Cuentas → Detalle → Tienda
