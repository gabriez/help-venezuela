# SDD Proposal — RF-07: Panel de moderación

**Branch:** `RF-07`

---

## Resumen

Ruta protegida `/admin` con login simple. Panel de moderación para gestionar centros, solicitudes y reportes. Mock credentials reemplazables por Supabase.

---

## Requisitos

| # | Función |
|---|---|
| 1 | Login con usuario/contraseña (mock: `admin` / `admin123`) |
| 2 | Panel con tabs: Reportes, Centros, Solicitudes, Historial |
| 3 | Cola de reportes pendientes (reportes simulados por ahora → RF-08 los generará) |
| 4 | Ocultar o eliminar centros y solicitudes |
| 5 | Marcar solicitud como resuelta manualmente |
| 6 | Log de acciones con timestamp y descripción |
| 7 | Botón "Cerrar sesión" |

---

## Arquitectura

### 1. Shared state — AppContext

Crear `lib/AppContext.tsx` que centraliza el estado compartido entre la ruta principal y el admin:

```
AppContext
├── centers: EmergencyEntity[]
├── setCenters
├── requests: HelpRequest[]
├── setRequests
├── reports: ReportEntry[]      (cola de reportes)
├── setReports
├── log: LogEntry[]             (historial de acciones)
├── addLogEntry
├── isAuthenticated: boolean
├── login / logout
```

El layout envuelve la app con `AppProvider`. page.tsx consume el contexto en vez de usar `useState` local.

### 2. Rutas

| Ruta | Componente |
|---|---|
| `/admin/login` | LoginForm — formulario de inicio de sesión |
| `/admin` | AdminLayout — panel con tabs (protegido) |

### 3. `AuthGuard` — componente protector

Si no hay sesión activa, redirige a `/admin/login`.

### 4. Componentes del admin

| Componente | Propósito |
|---|---|
| `components/admin/AdminLayout.tsx` | Layout del panel: sidebar con navegación lateral, header con "Cerrar sesión" |
| `components/admin/ReportsTab.tsx` | Tabla de reportes: tipo, contenido, fecha, acciones (ignorar/ocultar/eliminar) |
| `components/admin/CentersTab.tsx` | Centros existentes: nombre, tipo, fecha, acciones (ocultar/eliminar) |
| `components/admin/RequestsTab.tsx` | Solicitudes existentes: título, tipo, fecha, acciones (resolver/ocultar/eliminar) |
| `components/admin/HistoryTab.tsx` | Log de acciones: timestamp, usuario, acción, descripción |

### 5. Tipos nuevos

```ts
export interface ReportEntry {
  id: string;
  targetType: "center" | "request";
  targetId: string;
  targetName: string;
  reason: string;
  reportedAt: string;
  status: "pending" | "resolved" | "dismissed";
}

export interface LogEntry {
  id: string;
  timestamp: string;
  user: string;
  action: string;
  description: string;
}
```

### 6. Mock data

| Datos | Origen |
|---|---|
| Credenciales | `admin` / `admin123` (hardcoded, luego Supabase) |
| Reportes pendientes | Array mock con 3-4 ejemplos |
| Log inicial | Array mock con acciones de ejemplo |
| Centros | Contexto compartido con page.tsx |
| Solicitudes | Contexto compartido con page.tsx |

---

## Archivos

| Archivo | Acción |
|---|---|
| `types/admin.ts` | **CREAR** — ReportEntry, LogEntry interfaces |
| `lib/AppContext.tsx` | **CREAR** — Context provider con estado compartido |
| `app/admin/login/page.tsx` | **CREAR** — Página de login |
| `app/admin/page.tsx` | **CREAR** — Panel admin protegido |
| `components/admin/AuthGuard.tsx` | **CREAR** — Wrapper de protección |
| `components/admin/AdminLayout.tsx` | **CREAR** — Layout del panel |
| `components/admin/ReportsTab.tsx` | **CREAR** — Tab de reportes |
| `components/admin/CentersTab.tsx` | **CREAR** — Tab de centros |
| `components/admin/RequestsTab.tsx` | **CREAR** — Tab de solicitudes |
| `components/admin/HistoryTab.tsx` | **CREAR** — Tab de historial |
| `app/layout.tsx` | **MODIFICAR** — Envolver con AppProvider |
| `app/page.tsx` | **MODIFICAR** — Usar contexto en vez de useState local |

---

## Diseño visual (frontend-design skill)

- **Paleta**: same dark theme (surface colores existentes) — el admin debe sentirse parte de la misma app
- **Layout**: sidebar angosta 56px con iconos (vertical tabs) + contenido a la derecha en desktop; bottom tab bar en mobile
- **Tipografía**: mono para IDs y timestamps, sans para el resto
- **Tablas**: filas con hover state, acciones inline (iconos chicos), sin paginación en v1
- **Login**: card centrada, minimalista — solo logo + formulario

---

## Lo que NO incluye

- Supabase real (mock hasta RNF-01)
- RF-08 (reportar desde fichas — se implementa después)
- Paginación ni búsqueda avanzada

---

## Estimación

| Tipo | Cantidad |
|---|---|
| Archivos nuevos | 9 |
| Archivos a modificar | 2 |
| Líneas estimadas | ~500-600 |

---

**¿Aprobás para arrancar?**
