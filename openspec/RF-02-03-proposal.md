# SDD Proposal — RF-02 (Ficha de centro) + RF-03 (Publicación de centro)

**Branch:** `RF-02-03`
**Base:** `feat/emergency-map-dashboard`

---

## Resumen

Agregar dos funcionalidades centrales que transforman el prototipo estático en una app interactiva:

- **RF-02**: Al tocar un marcador en el mapa, abrir una ficha (bottom sheet) con datos completos del centro.
- **RF-03**: Formulario para que cualquier persona publique un nuevo centro sin autenticación.

Ambos conviven en la misma rama porque comparten tipos, estado global y lógica de datos.

---

## RF-02 — Ficha de centro

### Qué debe mostrar

| Campo | Tipo | Visible siempre |
|---|---|---|
| Nombre | string | ✅ |
| Tipo (refugio/hospital/acopio) | badge con color | ✅ |
| Dirección | string | ✅ |
| Teléfono(s) de emergencia | string | ✅ (label-emergency) |
| Timestamp última actualización | datetime | ✅ |
| Recursos necesitados | lista con estado | ✅ |
| Heridos atendidos (solo hospital) | número | ✅ |
| Puestos disponibles (solo hospital) | número | ✅ |
| Descripción | string | scroll |

### Comportamiento

- Tap en marcador de centro → bottom sheet desde abajo (~40% pantalla, expandible a ~80%)
- Tap fuera o swipe down → cierra
- En desktop, podría ser panel lateral derecho en vez de bottom sheet
- Botones en footer: Reportar (placeholder), Compartir (placeholder)

### Archivos a crear/modificar

| Archivo | Acción | Razón |
|---|---|---|
| `components/center/CenterSheet.tsx` | **CREAR** | Bottom sheet con ficha de centro |
| `components/center/CenterSheet.types.ts` | **CREAR** | Tipos específicos de la ficha |
| `components/map/MapView.tsx` | **MODIFICAR** | Agregar `onMarkerClick` callback |
| `app/page.tsx` | **MODIFICAR** | Estado `selectedCenter`, render condicional de CenterSheet |
| `types/entity.ts` | **MODIFICAR** | Agregar `injuredCount` y `availableBeds` |

### Lo que NO incluye este RF (fuera de scope)

- Reporte de contenido (RF-08) — solo placeholder
- Compartir — solo placeholder
- Integración con Supabase — datos mock

---

## RF-03 — Publicación de centro

### Campos del formulario

| Campo | Requerido | Tipo | UX |
|---|---|---|---|
| Nombre | ✅ | texto | Input simple |
| Tipo | ✅ | selector | Chips visuales con icono (no dropdown) |
| Coordenadas | ✅ | lat/lng | Botón "Usar mi ubicación" + ajuste manual en mapa |
| Dirección textual | ✅ | texto | Input de dirección |
| Teléfono emergencia | ✅ | tel | Input telefónico, al menos 1 |
| Descripción | ❌ | textarea | Opcional |

### Comportamiento

- FAB "+" abre el formulario como modal/drawer desde abajo
- Sin login — publicación inmediata
- Al enviar, se agrega al estado local (mock) y aparece en el mapa
- Feedback visual optimista (RNF-02): el centro aparece antes de confirmación del server
- Formulario completable en menos de 60 segundos (RNF-03)

### Archivos a crear/modificar

| Archivo | Acción | Razón |
|---|---|---|
| `components/center/CenterForm.tsx` | **CREAR** | Formulario de publicación |
| `components/ui/LocationPicker.tsx` | **CREAR** | Componente reutilizable de selección de ubicación |
| `components/ui/TypeChips.tsx` | **CREAR** | Selector visual de tipo con chips+icono |
| `components/ui/FAB.tsx` | **MODIFICAR** | Agregar `onClick` para abrir formulario |
| `app/page.tsx` | **MODIFICAR** | Estado `formOpen`, render de CenterForm |

### Lo que NO incluye este RF

- Validación avanzada (solo validación básica de campos requeridos)
- Subida de fotos
- Conexión a Supabase (persistencia en memoria/local state)
- Moderación posterior

---

## Decisiones técnicas

### 1. Bottom sheet vs modal vs drawer

Se implementa como **bottom sheet** en mobile y **slide-over panel derecho** en desktop, consistente con el diseño actual (DESIGN.md). Reutiliza el patrón de z-index del sidebar.

### 2. Estado global

Sin store externo (Redux/Zustand). Usamos **React state** en `page.tsx` y pasamos props. Cuando llegue Supabase, migramos a contexto o query client.

### 3. Datos mock

Todo opera sobre `SAMPLE_CENTERS` en `lib/constants.ts`. RF-03 agrega centros al array local (useState). Más adelante se reemplaza con llamadas a Supabase sin cambiar componentes.

### 4. FAB como disparador

El FAB existente cambia de stateless a aceptar `onAddCenter` prop. Al hacer clic, abre CenterForm. En el futuro podría ofrecer elegir entre publicar centro o solicitud de ayuda (RF-05).

### 5. Separación de tipos

Los centros (`EmergencyEntity`) y solicitudes (`HelpRequest`) tienen interfaces separadas. CenterSheet solo acepta `EmergencyEntity`. La ficha de solicitud de ayuda vendrá en RF-05.

---

## Estimación de cambios

| Tipo | Cantidad |
|---|---|
| Archivos nuevos | 4 |
| Archivos a modificar | 4 |
| Líneas estimadas | ~350-450 |

**Riesgo de review:** el diff debería estar dentro del presupuesto de 400 líneas. Si se pasa por poco, es cohesivo (misma feature área).

---

## Rollback plan

1. Si RF-03 rompe el layout: revertir cambios en `page.tsx` y `FAB.tsx`, mantener CenterSheet
2. Si la bottom sheet tiene problemas de z-index en mobile: revisar capas con BottomBar y FAB
3. Si el build falla: `git checkout -- .` y re-aplicar por componente

---

## Progreso de fases

- [x] Explore
- [ ] Proposal (este documento — pendiente de aprobación)
- [ ] Spec
- [ ] Design
- [ ] Tasks
- [ ] Apply
- [ ] Verify
- [ ] Sync
- [ ] Archive
