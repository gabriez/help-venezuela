# SDD Proposal — RF-08: Reporte de contenido falso

**Branch:** `RF-08` (desde `RF-07`)

---

## Resumen

Botón "Reportar" en fichas de centro y solicitud. Encola en el panel de moderación (RF-07) y agrega un indicador visual en el marcador del mapa hasta que un moderador resuelva.

---

## Requisitos

| # | Función |
|---|---|
| 1 | Botón "Reportar" en CenterSheet (ficha de centro) |
| 2 | Botón "Reportar" en la ficha de solicitud de ayuda |
| 3 | Formulario rápido con 3 motivos: "Información falsa", "Ya no existe", "Otro" |
| 4 | Encolar en `AppContext.reports` (el panel de moderación RF-07 ya lo consume) |
| 5 | Indicador visual en el marcador del mapa (ícono de advertencia superpuesto) |
| 6 | El indicador desaparece cuando el moderador resuelve/descarta el reporte |

---

## Arquitectura

### Flujo

```
Usuario toca "Reportar" en CenterSheet
  → Modal chico: selecciona motivo
  → Se agrega ReportEntry a AppContext.reports
  → El marcador en el mapa muestra indicador ⚠️
  → Moderador ve el reporte en /admin tab Reportes
  → Moderador resuelve o ignora
  → El indicador desaparece del mapa
```

### Cambios necesarios

| Archivo | Acción |
|---|---|
| `components/center/CenterSheet.tsx` | **MODIFICAR** — Descomentar/agregar botón "Reportar" + modal de motivo |
| `components/request/HelpRequestForm.tsx` | No tocar (es el formulario de publicación). La ficha de solicitud no existe como componente separado — se muestra en el mapa como marcador. ¿Dónde se ve el detalle de una solicitud? |
| `components/map/MapView.tsx` | **MODIFICAR** — Pasar reports, agregar indicador ⚠️ a marcadores reportados |
| `types/admin.ts` | Sin cambios (ReportEntry ya existe) |
| `lib/AppContext.tsx` | Agregar `addReport(targetType, targetId, targetName, reason)` |
| `components/admin/ReportsTab.tsx` | Sin cambios (ya consume reports) |

### ¿Dónde se reporta una solicitud?

Actualmente no hay una "ficha de solicitud" (un CenterSheet equivalente para HelpRequest). Las solicitudes solo existen como marcadores en el mapa. Opciones:

**A) Crear `RequestSheet.tsx`** — ficha similar a CenterSheet pero para HelpRequest, con botón Reportar. Se abre al tocar un marcador de solicitud.

**B) Reportar desde un modal genérico** al tocar el marcador en el mapa (sin ficha dedicada).

**C) Usar el tooltip del marcador** como punto de entrada para reportar.

**Recomiendo A)** porque es consistente con la UX de los centros y permite mostrar detalles de la solicitud (título, descripción, timestamp, tiempo restante).

### Mapa — indicador visual

Cuando un centro o solicitud tiene un reporte con status `"pending"`, el marcador muestra un ícono ⚠️ rojo superpuesto (esquina superior derecha del círculo de 36px). Para esto:

- MapView recibe `reports: ReportEntry[]` como prop
- Al construir el marker HTML, verificar si hay un reporte pendiente para ese `targetId`
- Si hay, agregar un badge ⚠️ en el div del marker

---

## Archivos a modificar

| Archivo | Cambio |
|---|---|
| `lib/AppContext.tsx` | Agregar `addReport(targetType, targetId, targetName, reason)` |
| `components/center/CenterSheet.tsx` | Botón Reportar + modal de motivo |
| `components/request/RequestSheet.tsx` | **CREAR** — Ficha de solicitud con botón Reportar |
| `components/map/MapView.tsx` | Pasar reports + badge ⚠️ en markers reportados |
| `app/page.tsx` | Agregar RequestSheet, pasar reports a MapView |
| `lib/useHomePage.ts` | Manejar selección de solicitud en el mapa |

---

## Diseño visual

- **Modal de reporte**: mismo estilo que los modales existentes, 3 chips de motivo, textarea para "Otro", botón "Enviar reporte"
- **Badge en marcador**: ⚠️ rojo, 14px, superpuesto en la esquina superior derecha del círculo del marcador, con borde blanco
- **RequestSheet**: mismo patrón que CenterSheet pero más simple (solo título, descripción, tipo, timestamp, tiempo restante, botón reportar)

---

## Lo que NO incluye

- Sistema de votos/acumulación de reportes (múltiples usuarios reportando el mismo item)
- Notificaciones push al moderador
- Bloqueo automático de contenido con X reportes

---

**¿Aprobás para arrancar?**
