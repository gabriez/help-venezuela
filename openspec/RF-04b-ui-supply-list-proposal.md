# SDD Proposal — RF-04b: UI fixes + Lista de Suministros

**Branch:** `RF-04`

---

## Resumen

Cuatro cambios de UI sobre la rama RF-04 existente:

1. **Crosshair en LocationPicker** — indicador visual en el centro del mini mapa
2. **FAB "Reportar"** — botón con texto en vez de icono +
3. **Header "Filtros"** — botón de texto en vez de hamburguesa
4. **Lista de Suministros** — panel nuevo con todos los recursos agregados, agrupados por centro y filtrables por tipo

---

## 1. LocationPicker — Crosshair pointer

### Problema

Al tocar el mini mapa para elegir ubicación, no hay feedback visual de qué punto se va a seleccionar antes del click.

### Solución

Overlay con **crosshair SVG** (retícula/puntero) centrado permanentemente en el mini mapa. El usuario arrastra el mapa para posicionar el crosshair sobre el punto deseado, y al hacer click se coloca el marcador y se actualizan las coordenadas. En móviles, el crosshair permite precisión aunque el dedo oculte el punto de toque.

### Archivo

| Archivo | Acción |
|---|---|
| `components/ui/LocationPicker.tsx` | MODIFICAR — agregar crosshair overlay + actualizar lógica de selección |

---

## 2. FAB "Reportar"

### Problema

El botón + no comunica su acción. No queda claro qué hace.

### Solución

Cambiar icono `Plus` por texto "Reportar". El botón mantiene su posición (bottom-24 right-4), color primary, y onClick.

### Archivo

| Archivo | Acción |
|---|---|
| `components/ui/FAB.tsx` | MODIFICAR — reemplazar `Plus` icon por texto "Reportar" |

---

## 3. Header — "Filtros" en vez de hamburguesa

### Problema

El icono hamburguesa no es descriptivo. En mobile sobre todo, el usuario no sabe qué hay en ese menú.

### Solución

Reemplazar el icono `Menu` por un botón de texto que diga **"Filtros"**. Mantiene la misma funcionalidad (`onMenuToggle`), misma aria-label actualizada.

### Archivo

| Archivo | Acción |
|---|---|
| `components/layout/Header.tsx` | MODIFICAR — reemplazar `Menu` icon por botón "Filtros" |

---

## 4. Lista de Suministros

### Qué muestra

Panel lateral/bottom sheet que lista todos los recursos de todos los centros, agrupados por centro y filtrables por tipo de entidad.

### Filtros disponibles

- **Todos** (default)
- **Hospital**
- **Acopio** (centro de acopio)
- **Refugio**

### Layout

- Botón en Header (lado derecho): "Lista de Suministros"
- Al clickear, se abre un panel (mobile: bottom sheet full, desktop: side panel derecho, ~380px)
- Chips de filtro arriba
- Lista agrupada por centro:
  - Nombre del centro + badge de tipo
  - Cada recurso: nombre, estado (Cubierto/Necesario/Sin confirmar), timestamp

### Arquitectura

- Nuevo componente `components/center/SupplyList.tsx` que recibe `centers[]` como prop
- El botón se agrega en `Header.tsx` y dispara un callback
- `page.tsx` tiene un nuevo estado `supplyListOpen: boolean` y pasa `centers` al componente
- Reutiliza la lógica TTL (15 min) y `timeAgo` de ResourceModal
- Sin estado adicional — solo lectura de los recursos existentes

### Archivos

| Archivo | Acción |
|---|---|
| `components/center/SupplyList.tsx` | **CREAR** — panel con lista de suministros |
| `components/layout/Header.tsx` | MODIFICAR — agregar botón "Lista de Suministros" con callback |
| `app/page.tsx` | MODIFICAR — estado `supplyListOpen`, conectar SupplyList |

---

## Lo que NO incluye

- Backend ni Supabase — datos mock en state de page.tsx
- Editar recursos desde la lista (solo lectura)
- Búsqueda por texto
- Paginación

---

## Estimación

| Tipo | Cantidad |
|---|---|
| Archivos nuevos | 1 |
| Archivos a modificar | 4 |
| Líneas estimadas | ~200-250 |

---

## Pregunta

¿Aprobás la propuesta para arrancar implementación?
