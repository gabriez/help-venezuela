# SDD Design — RF-02 (Ficha de centro) + RF-03 (Publicación de centro)

---

## Diagrama de flujo: interacción completa

```
Usuario                  Mapa/UI                  CenterSheet           CenterForm
   │                        │                        │                     │
   ├─ Tap marcador ───────► │                        │                     │
   │                        ├─► onMarkerClick(id) ──►│                     │
   │                        │                        │                     │
   │◄─── Bottom sheet ──────┤◄──── render props ─────│                     │
   │                        │                        │                     │
   ├─ Tap FAB "+" ────────► │                        │                     │
   │                        ├──────────────────────────────────────────► │
   │◄─── Formulario ────────┤◄─────────────────────────────────────────── │
   │                        │                        │                     │
   │─ Completa campos ─────►│                        │                     │
   │─ "Usar mi ubicación" ─►│                        │                     │
   │─ Tap en mapa ─────────►│                        │                     │
   │                        │                        │                     │
   │─ "Publicar" ──────────►├──────────────────────────────────────────► │
   │                        │◄──── nuevo centro ──────────────────────────│
   │                        │                        │                     │
   │◄─── Mapa actualizado ──┤                        │                     │
```

---

## Arquitectura de componentes

```
app/page.tsx
│
├── Header
│
├── div.flex-1.flex
│   ├── aside (ResourceFilter)
│   └── div.flex-1.relative
│       └── MapView
│           ├── markers (L.marker + DivIcon)
│           └── (click → onMarkerSelect)
│
├── CenterSheet                 ← RF-02 (nuevo)
│   ├── Pull-handle
│   ├── Header (nombre + tipo badge + phone)
│   ├── Body (dirección, descripción, recursos)
│   └── Footer (Reportar, Compartir — placeholders)
│
├── CenterForm                  ← RF-03 (nuevo)
│   ├── Header (título + cerrar)
│   ├── NameInput
│   ├── TypeChips               ← reutilizable
│   ├── LocationPicker          ← reutilizable (mini Leaflet map + GPS)
│   ├── AddressInput
│   ├── PhoneInput
│   ├── DescriptionTextarea
│   └── SubmitButton + CancelButton
│
├── BottomBar
└── FAB
    └── onClick → setFormOpen(true)
```

---

## Decisiones de diseño

### D1: CenterSheet como panel overlay responsivo

**Decisión:** Un solo componente `CenterSheet` que cambia de layout según viewport con CSS.

- **Mobile (<768px):** bottom sheet con `fixed bottom-0`, `max-h-[80%]`, transición de altura
- **Desktop (≥768px):** panel lateral derecho con `fixed right-0`, `w-[380px]`

**Racional:** Consistente con el sidebar que también cambia de overlay a in-flow según viewport. Un solo componente evita duplicación.

### D2: CenterForm como modal centrado

**Decisión:** Modal con overlay oscuro, centrado, max-width 480px.

**Racional:** El formulario necesita enfoque completo del usuario. A diferencia de la ficha (que se consulta), el formulario es una tarea que requiere llenar campos. Modal evita distracción del mapa. En mobile ocupa casi toda la pantalla.

### D3: LocationPicker con Leaflet inline

**Decisión:** Un mini mapa Leaflet dentro del formulario + botón "Usar mi ubicación".

**Racional:** RF-03 requiere que el usuario pueda: (a) usar GPS del dispositivo, (b) seleccionar en el mapa. Un mini mapa Leaflet dentro del formulario es la solución más directa. El mapa grande queda detrás del modal, pero el mini mapa permite selección precisa.

**Detalle técnico:** Se renderiza un `MapView` chico (200-300px height) dentro del formulario usando el mismo patrón `dynamic(() => import(...), { ssr: false })`. Al hacer clic en el mini mapa, se capturan las coordenadas. Un marcador muestra la ubicación actual seleccionada.

### D4: Manejo de estado sin store

**Decisión:** Estado local en `page.tsx` con `useState`.

Estado que maneja:

- `selectedCenter: EmergencyEntity | null` — centro seleccionado (RF-02)
- `formOpen: boolean` — formulario abierto/cerrado (RF-03)
- `centers: EmergencyEntity[]` — lista de centros (RF-03 agrega aquí)

**Racional:** No justifica un store externo hasta que llegue la API. La migración a contexto o React Query será directa porque los componentes reciben props.

### D5: Generación de ID para nuevos centros

**Decisión:** `id: 'center-' + Date.now() + '-' + Math.random().toString(36).slice(2, 8)`

**Racional:** IDs únicos para el mock. Cuando llegue Supabase, el ID lo genera la DB.

---

## Secuencia: Publicación de centro

```
Usuario              CenterForm              LocationPicker          page.tsx (state)
  │                       │                       │                      │
  │  1. Abre FAB         │                       │                      │
  │──────────────────────►│                       │                      │
  │                       │                       │                      │
  │  2. Usa mi ubicación │                       │                      │
  │──────────────────────►├─── getCurrentPosition ──►                     │
  │                       │◄────── coords ────────┤                      │
  │                       │                       │                      │
  │  3. Ajusta en mapa   │                       │                      │
  │──────────────────────►├─── map.click → lat/lng┤                      │
  │                       │                       │                      │
  │  4. Completa campos   │                       │                      │
  │──────────────────────►│                       │                      │
  │                       │                       │                      │
  │  5. Publicar          │                       │                      │
  │──────────────────────►├──────── onSubmit ──────────────►              │
  │                       │                       │                      │
  │                       │                       │  6. Agrega a array   │
  │                       │                       │  setCenters(prev =>  │
  │                       │                       │    [...prev, nuevo]) │
  │                       │                       │                      │
  │  7. Cierra form       │                       │                      │
  │◄──────────────────────┤                       │                      │
  │                       │                       │                      │
  │  8. Mapa actualizado  │                       │                      │
  │  (MapView recibe      │                       │                      │
  │   nuevo center vía    │                       │                      │
  │   props)              │                       │                      │
```

---

## Secuencia: Apertura de ficha

```
Usuario              MapView                page.tsx             CenterSheet
  │                     │                      │                     │
  │ 1. Tap marker       │                      │                     │
  │────────────────────►│                      │                     │
  │                     │ 2. onMarkerSelect    │                     │
  │                     ├─── setSelected ─────►│                     │
  │                     │    Center(id)        │                     │
  │                     │                      │ 3. Render           │
  │                     │                      ├─── show ───────────►│
  │                     │                      │                     │
  │◄───────────────────────────────────────────┤◄──── props ────────┤
  │                     │                      │                     │
  │ 4. Tap fuera        │                      │                     │
  │────────────────────►│                      │                     │
  │                     │ 5. map click         │                     │
  │                     ├─── setSelected ─────►│                     │
  │                     │    Center(null)       │                     │
  │                     │                      │ 6. Hide             │
  │                     │                      ├─── close ──────────►│
```

---

## Mockups ASCII

### CenterSheet — Mobile (<768px)

```
┌─────────────────────────────────┐
│ ═══════ (pull-handle)           │
│                                 │
│ 🏠 Refugio San Cristóbal   🔵   │
│ Refugio                          │
│                                 │
│ 📍 Calle 5, Urb. Santa Rosa     │
│ 📞 +58-212-555-0101             │
│ 🕐 Actualizado: 26/06 00:00     │
│                                 │
│ Refugio habilitado en iglesia   │
│ local. Capacidad: 80 personas.  │
│                                 │
│ ── Recursos ──                  │
│ ✅ Agua potable        (cubierto)│
│ ✅ Alimentos           (cubierto)│
│ ❓ Kit médico        (sin conf.) │
│ 🔄 Camas              (necesita) │
│                                 │
│ [Reportar]    [Compartir]       │
└─────────────────────────────────┘
```

### CenterSheet — Desktop (≥768px)

```
┌──────────────────────┐
│ ═══════              │
│                      │
│ 🏠 Refugio San       │
│    Cristóbal    🔵   │
│                      │
│ 📍 Calle 5, Urb.     │
│    Santa Rosa        │
│ 📞 +58-212-555-0101  │
│ 🕐 26/06 00:00       │
│                      │
│ Refugio habilitado   │
│ en iglesia local.    │
│                      │
│ ── Recursos ──       │
│ ✅ Agua potable      │
│ ✅ Alimentos         │
│ ❓ Kit médico        │
│ 🔄 Camas             │
│                      │
│ [Reportar]           │
│ [Compartir]          │
└──────────────────────┘
```

### CenterForm — Modal

```
┌─────────────────────────────────┐
│ Nuevo centro              [X]   │
│ ─────────────────────────────── │
│                                 │
│ Nombre del centro *             │
│ ┌─────────────────────────────┐ │
│ │                             │ │
│ └─────────────────────────────┘ │
│                                 │
│ Tipo *                          │
│ ┌──────┐ ┌──────┐ ┌──────────┐ │
│ │ 🏠   │ │ 🏥  │ │ 📦       │ │
│ │Refugio│ │Hospital│ │Acopio  │ │
│ └──────┘ └──────┘ └──────────┘ │
│                                 │
│ Ubicación *                     │
│ ┌─────────────────────────────┐ │
│ │                             │ │
│ │     [Mini mapa Leaflet]     │ │
│ │                             │ │
│ └─────────────────────────────┘ │
│ 📡 [Usar mi ubicación]         │
│ 📍 10.4806, -66.9036           │
│                                 │
│ Dirección *                     │
│ ┌─────────────────────────────┐ │
│ │                             │ │
│ └─────────────────────────────┘ │
│                                 │
│ Teléfono emergencia *           │
│ ┌─────────────────────────────┐ │
│ │                             │ │
│ └─────────────────────────────┘ │
│                                 │
│ Descripción (opcional)          │
│ ┌─────────────────────────────┐ │
│ │                             │ │
│ └─────────────────────────────┘ │
│                                 │
│        [Cancelar] [Publicar]    │
└─────────────────────────────────┘
```
