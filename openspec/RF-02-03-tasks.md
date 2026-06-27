# SDD Tasks — RF-02 (Ficha de centro) + RF-03 (Publicación de centro)

---

## Fase 1: Base — Tipos y estado

### T1.1 — Extender tipos de entidad

**Archivo:** `types/entity.ts`

Agregar a `EmergencyEntity`:

```typescript
injuredCount?: number
availableBeds?: number
```

**Criterio:** TypeScript compila sin errores.

### T1.2 — Estado global en page.tsx

**Archivo:** `app/page.tsx`

Agregar estados:

- `selectedCenter: EmergencyEntity | null`
- `formOpen: boolean`
- `centers: EmergencyEntity[]` (inicializado con `SAMPLE_CENTERS`, reemplaza el uso directo de la constante)

Pasar `centers` en vez de `SAMPLE_CENTERS` a MapView.
Pasar `onMarkerSelect` handler a MapView.

**Criterio:** Mapa se renderiza igual que antes, ahora con estado manejado.

---

## Fase 2: RF-02 — Ficha de centro

### T2.1 — MapView: onMarkerSelect callback

**Archivo:** `components/map/MapView.tsx`

- Agregar `onMarkerSelect?: (center: EmergencyEntity) => void` a `MapViewProps`
- En el loop de centros, bindear `marker.on('click', () => onMarkerSelect?.(center))`
- El callback SOLO para centros, no para HelpRequest (RF-02 es solo para centros)

**Criterio:** Al tocar un marcador de centro, se dispara el callback con la entidad.

### T2.2 — CenterSheet: componente bottom sheet

**Archivo:** `components/center/CenterSheet.tsx` (nuevo)

Estructura:

- Fixed overlay con backdrop (similar al sidebar)
- Pull-handle visual
- Header: nombre + badge de tipo (con color de ENTITY_CONFIGS) + teléfono
- Body: dirección, descripción, timestamp formateado
- Recursos: lista con indicadores de estado (covered=✅, needed=🔄, unconfirmed=❓)
- Footer: botones placeholder "Reportar" y "Compartir"
- Cerrar al tocar fuera o el botón X

Responsive:

- Mobile (<768px): bottom sheet con altura inicial ~40%
- Desktop (≥768px): panel lateral derecho, w-[380px]

**Criterio:** Al seleccionar un centro, se abre la ficha con datos correctos. Al tocar fuera, se cierra.

### T2.3 — Integrar CenterSheet en page.tsx

**Archivo:** `app/page.tsx`

```typescript
{selectedCenter && (
  <CenterSheet
    center={selectedCenter}
    onClose={() => setSelectedCenter(null)}
  />
)}
```

**Criterio:** La ficha aparece/desaparece al seleccionar/deseleccionar centro.

---

## Fase 3: RF-03 — Publicación de centro

### T3.1 — FAB con onClick

**Archivo:** `components/ui/FAB.tsx`

- Agregar `onClick?: () => void` prop
- Vincular al botón existente

**Criterio:** FAB ejecuta handler al hacer clic.

### T3.2 — LocationPicker: selector de coordenadas

**Archivo:** `components/ui/LocationPicker.tsx` (nuevo)

- Mini mapa Leaflet (300px height) con `dynamic(() => ..., { ssr: false })`
- Al hacer clic en el mapa, colocar/actualizar marcador en esa posición
- Botón "Usar mi ubicación" que llama `navigator.geolocation.getCurrentPosition()`
- Mostrar coordenadas actuales en formato texto
- Props: `value: { lat: number; lng: number } | null`, `onChange: (coords) => void`

**Criterio:** Se puede seleccionar ubicación por GPS o por clic en mapa.

### T3.3 — TypeChips: selector visual de tipo

**Archivo:** `components/ui/TypeChips.tsx` (nuevo)

- Chips circulares con icono + label
- Solo tipos de centro: Shelter, Hospital, Acopio (no solicitudes)
- El chip seleccionado se resalta con el color del tipo
- Props: `value: EntityType`, `onChange: (type) => void`
- Usar ENTITY_CONFIGS para colores y labels

**Criterio:** Se selecciona un tipo de centro visualmente, no hay dropdown.

### T3.4 — CenterForm: formulario completo

**Archivo:** `components/center/CenterForm.tsx` (nuevo)

- Modal overlay con backdrop
- Card centrada, max-w-[480px], padding estandar
- Campos:
  - Nombre (input text, required)
  - Tipo (TypeChips, required)
  - Ubicación (LocationPicker, required)
  - Dirección (input text, required)
  - Teléfono (input tel, required)
  - Descripción (textarea, optional)
- Botón "Publicar centro" (primary, disabled si faltan campos)
- Botón "Cancelar"
- Validación: required fields con mensaje de error
- Al submit: generar ID, crear EmergencyEntity, llamar `onSubmit(center)`

Props:

```typescript
interface CenterFormProps {
  open: boolean
  onClose: () => void
  onSubmit: (center: EmergencyEntity) => void
}
```

**Criterio:** Formulario funcional con validación, ubicación seleccionable, publicación inmediata.

### T3.5 — Integrar CenterForm en page.tsx

**Archivo:** `app/page.tsx`

- FAB onClick → `setFormOpen(true)`
- CenterForm `onSubmit` → agregar centro al array `centers`
- CenterForm `onClose` → `setFormOpen(false)`
- Pasar `centers` (estado) a MapView en vez de SAMPLE_CENTERS directo

**Criterio:** Flujo completo: FAB → formulario → llenar → publicar → mapa actualizado.

---

## Fase 4: Limpieza

### T4.1 — Verificar layout responsive

- CenterSheet no debe superponerse mal con BottomBar o FAB
- Formulario debe ser scrolleable en mobile
- Mini mapa en LocationPicker debe cargar sin errores SSR

### T4.2 — Build y lint

- `pnpm build` exitoso
- Sin errores de TypeScript
- Sin imports no usados

---

## Dependencias

```
T1.1 (types)
  └── T1.2 (state, page.tsx)
        ├── T2.1 (MapView onMarkerSelect)
        │     └── T2.2 (CenterSheet)
        │           └── T2.3 (integración page.tsx)
        │
        ├── T3.1 (FAB onClick)
        │     ├── T3.2 (LocationPicker)
        │     ├── T3.3 (TypeChips)
        │     └── T3.4 (CenterForm)
        │           └── T3.5 (integración page.tsx)
        │
        └── T4.x (limpieza)
```
