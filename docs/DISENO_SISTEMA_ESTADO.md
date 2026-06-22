# Diseño visual — Sistema BROU

> **Estado:** tokens oficiales definidos; pantallas y badges pendientes  
> **Versión:** 1.1 · 2025-06-21  
> **Decisión de marca:** **BROU es prioridad** — paleta, logo y UI del Figma Make  
> **Relacionado:** [REQUISITOS_WHATSPIDELO.md](./REQUISITOS_WHATSPIDELO.md) §4.2 · [Figma Make Brou Shop](https://www.figma.com/make/HkRhLXBJ8tokZNthlS2tC6/Brou---Shop)

---

## 1. Marca y naming

| Concepto | Valor |
| --- | --- |
| **Marca visual (prioridad)** | **BROU** — verde `#1EE200`, navy `#000943` |
| Producto / dominio negocio | WhatsPidelo (SaaS multi-tienda) |
| Repo backend | BrouStore |
| Figma Make | Brou — Shop |
| Login staff (copy) | «Brou \| Platform» · «Acceso Platform» |
| ~~Descartado como primario~~ | Verde WhatsApp `#25D366` |

---

## 2. Paleta oficial BROU

Implementación: Figma Make → `src/styles/theme.css`

### 2.1 Colores de marca

| Nombre | Hex | CSS var | Uso |
| --- | --- | --- | --- |
| Verde BROU | `#1EE200` | `--active-icon`, `--primary` (dark) | Acento, iconos activos, primary modo oscuro |
| Navy BROU | `#000943` | `--primary` (light), `--ring` (light) | Botones login, CTAs navy, sidebar item activo (light) |
| Azul acción | `#006BFF` | (hardcoded en forms) | «Crear», CTAs principales en listados |
| Gris texto | `#5a5a68` | — | Subtítulos login |
| Gris body | `#2c2c2c` | — | Texto principal formularios |

### 2.2 Superficies (light)

| Token | Valor | Uso |
| --- | --- | --- |
| `--background` | `#ffffff` | Fondo app |
| `--card` | `#ffffff` | Cards |
| `--input-background` | `#f3f3f5` | Inputs |
| Fondo login | `#f5f5f7` | Pantalla auth |
| `--muted` | `#ececf0` | Fondos suaves |
| `--muted-foreground` | `#717182` | Texto secundario |
| `--border` | `rgba(0,0,0,0.1)` | Bordes |

### 2.3 Superficies (dark)

| Token | Valor |
| --- | --- |
| `--background` | `#0a0a0a` |
| `--card` | `#151515` |
| `--primary` | `#1EE200` |
| `--sidebar` | `#0f0f0f` |
| `--input-background` | `#121212` |

### 2.4 Semánticos

| Rol | Light | Token |
| --- | --- | --- |
| Success | `#10b981` | `--success` |
| Error | `#d4183d` | `--destructive` |
| Warning | `#f59e0b` | ⚠️ pendiente `--warning` |
| Info | `#006BFF` | igual azul acción |

### 2.5 Badges de negocio (pendiente en CSS)

Definir en próxima iteración de `theme.css`:

| Badge cuenta | Color sugerido |
| --- | --- |
| `lead` | gris `#717182` |
| `active` | verde `#10b981` o `#1EE200` |
| `past_due` | ámbar `#f59e0b` |
| `suspended` | rojo `#d4183d` |
| `cancelled` | gris oscuro `#374151` |

| Badge suscripción | Color sugerido |
| --- | --- |
| `trialing` | azul `#006BFF` |
| `active` | verde |
| `past_due` | ámbar |
| `paused` | gris |
| `cancelled` / `expired` | gris oscuro |

---

## 3. Tipografía

| Aspecto | Valor | Estado |
| --- | --- | --- |
| Familia | **Inter** | ❌ cargar en frontend |
| Root size | `16px` (`--font-size`) | ✅ |
| H1 | 24px (`text-2xl`) | ✅ |
| Pesos | 400 normal, 500 medium | ✅ |
| Iconos | Lucide, 20–24px | ✅ |

**Pendiente:** `fonts.css` con `@import` Inter; escala caption/small documentada.

---

## 4. Espaciado, radius, layout

| Token | Valor |
| --- | --- |
| Grid base | 8px (Tailwind) |
| `--radius` | `0.625rem` (10px) |
| `--radius-xl` | +4px sobre base |
| Padding cards | `p-6` (24px) · `p-8` (32px) |
| Sidebar | `lg:w-64` (256px), colapsable |
| Content | `max-w-7xl` (1280px) |
| Breakpoints | Mobile `<768` · Desktop `lg:` 1024px+ |

### Navegación activa (patrón Make)

```css
/* Light — item sidebar activo */
background: #000943;
color: white;
icon-color: #1EE200;

/* Dark — item sidebar activo */
background: #1EE200;
color: black;
```

---

## 5. Componentes (shadcn en Make)

Disponibles y alineados a BROU vía CSS variables: Button, Input, Select, Table, Dialog, Sheet, Badge, Tabs, Card, Avatar, Dropdown, Skeleton, Sonner, Sidebar, Pagination, etc.

**Pendiente documentar variants:** Button danger, Badge por estado, Table con filtros.

---

## 6. Assets de marca

| Asset | Archivo Make | Uso |
| --- | --- | --- |
| Logo principal | `src/imports/logo1.svg` | Login, sidebar expandido |
| Logo desktop sidebar | `logo1-1.png` | Sidebar L1 |
| Logo mobile | `logo1.png` | Header mobile |
| Logo header | `logo2.png` | Header desktop |

**Pendiente:** guía tamaños mínimos, fondos permitidos, favicon.

---

## 7. Pantallas con diseño BROU

| Capa | Con diseño propio | Hereda estilos BROU |
| --- | ---: | --- |
| L1 Platform | ~21% pantallas | ✅ Sí — fuente del design system |
| L2 Cuenta | 0% pantallas | ✅ Sí — mismo tokens + shadcn |
| L3 Admin tienda | 0% pantallas | ✅ Sí — mismo tokens + shadcn |
| L4 Vitrina B2C | 0% pantallas | ✅ Base BROU + tema por tienda |

Inventario completo: [MAPA_NAVEGACION_PANTALLAS.md](./MAPA_NAVEGACION_PANTALLAS.md)

---

## 7.1 Herencia de estilos L2 · L3 · L4

**Sí — L2, L3 y L4 heredan el mismo design system.** No se crea un Figma ni una paleta distinta por capa. Lo que cambia es el **layout de navegación** y el **contexto**, no los componentes ni los tokens base.

```
┌─────────────────────────────────────────────────────────┐
│  CAPA COMPARTIDA (una sola vez)                         │
│  theme.css · shadcn/ui · Lucide · Inter · badges BROU  │
└─────────────────────────────────────────────────────────┘
         │              │              │              │
         ▼              ▼              ▼              ▼
       L1              L2              L3             L4
   /platform/*    /account/*     …/stores/:id    /:storeSlug
   sidebar        sidebar L2     sidebar L3      vitrina pública
   staff          merchant       operación       + colores_json
```

### Qué se reutiliza tal cual (todas las capas)

| Elemento | Origen | L2 | L3 | L4 |
| --- | --- | --- | --- | --- |
| `theme.css` / tokens BROU | Make | ✅ | ✅ | ✅ base |
| Button, Input, Table, Dialog, Badge… | shadcn Make | ✅ | ✅ | ✅ |
| Tipografía Inter + escala | §3 | ✅ | ✅ | ✅ |
| Colores semánticos (success, error…) | §2.4 | ✅ | ✅ | ✅ |
| Empty state, KPI card, pagination | componentes Make | ✅ | ✅ | ⚠️ simplificado |
| Dark mode | `next-themes` | ✅ | ✅ | opcional L4 |
| Patrón sidebar + header + content | `layout.tsx` | adaptar menú | adaptar menú | header tienda |

### Qué cambia por capa (solo estructura, no estilo)

| Capa | Layout | Branding en chrome |
| --- | --- | --- |
| **L1** | Sidebar staff + badge «Platform» | Logo BROU |
| **L2** | Mismo shell; menú cuenta (Tiendas, Equipo, Billing…) | Logo BROU + nombre cuenta |
| **L3** | Mismo shell; menú tienda (Pedidos, Productos…); **selector de tienda** en header | Logo BROU + nombre tienda |
| **L4** | Layout vitrina (sin sidebar admin); nav de catálogo | Logo **tienda** + `colores_json` del merchant |

### L4 — excepción controlada (tema por tienda)

La vitrina **hereda componentes base** (Button, Card, Input checkout) pero puede **sobrescribir** variables CSS con `stores.colores_json` (primario tienda, fondo, etc.). El merchant configura esto en L3 → Apariencia.

```css
/* Ejemplo: vitrina inyecta sobre tokens BROU */
.store-theme {
  --primary: var(--store-primary, #000943);  /* fallback BROU navy */
  --accent: var(--store-accent, #1EE200);    /* fallback BROU green */
}
```

WhatsApp green `#25D366` solo aplicaría si el **comercio** lo elige en su apariencia — no como default de plataforma.

### Implicación para diseño / Figma

| Antes (incorrecto) | Ahora (correcto) |
| --- | --- |
| Diseñar L2, L3, L4 desde cero | **Nuevas pantallas = mismos componentes**, nuevo menú y contenido |
| 4 design systems | **1 design system BROU** + 4 layouts de navegación |
| Figma separado por capa | Mismo Make / repo; carpetas `pages/l1`, `pages/l2`, `pages/l3`, `pages/l4` |

### Implicación para el doc de requisitos

Al documentar RF-L2, RF-L3, RF-L4:

- Referenciar **§4.2** (tokens BROU) — no redefinir colores
- Referenciar **componentes §5** — no rediseñar botones/tablas
- Especificar solo: rutas, campos, acciones, permisos por rol

### Esfuerzo de diseño estimado (con herencia)

| Capa | Pantallas nuevas | Diseño neto |
| --- | ---: | --- |
| L1 restante | ~30 | Wireframes + contenido; mismos patrones |
| L2 | 20 | Copiar layout L1/L2 shell; cambiar menú y tablas |
| L3 | 42 | Más formularios y tablas; mismos componentes |
| L4 | 12 | Layout vitrina distinto; cards producto con tema tienda |

**No hace falta un segundo Figma ni una segunda paleta para L2–L4.**

---

## 8. Qué falta (checklist)

### Hecho ✅

- [x] Decisión marca: **BROU**
- [x] Tokens base en `theme.css`
- [x] Dark mode
- [x] Componentes shadcn
- [x] Logo en Make

### Pendiente

- [ ] Cargar fuente Inter
- [ ] Token `--warning` + badges cuenta/suscripción
- [ ] Unificar CTAs: ¿siempre `#006BFF` o navy `#000943`?
- [ ] Completar pantallas L1 Fase 1 con estilo BROU
- [ ] Guidelines.md en Make
- [ ] L2 / L3 / L4 diseño

---

## 9. Registro de cambios

| Versión | Fecha | Cambio |
| --- | --- | --- |
| 1.1 | 2025-06-21 | BROU confirmado como marca oficial; paleta unificada |
| 1.0 | 2025-06-21 | Auditoría inicial |
