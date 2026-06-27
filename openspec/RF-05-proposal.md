# SDD Proposal — RF-05: Publicación de solicitud de ayuda

**Branch:** `RF-05`
**Base:** `RF-04`

---

## Resumen

Formulario para publicar solicitudes de ayuda individual (Comida, Agua, Medicamentos, Rescate). Mismo patrón que RF-03 (CenterForm) pero más simple: sin dirección ni teléfono. Reutiliza LocationPicker y TypeChips. Las solicitudes aparecen en el mapa inmediatamente y expiran a las 24h.

---

## RF-05 — Qué implementar

### Formulario de solicitud

| Campo | Tipo | Requerido |
|---|---|---|
| Tipo de ayuda | Chips (Comida/Agua/Medicamentos/Rescate) | Sí |
| Título | Texto corto | Sí |
| Descripción | Textarea | No |
| Ubicación | LocationPicker (GPS + puntero crosshair) | Sí |

### Comportamiento

- FAB "Reportar" → muestra popup con 2 opciones: **"Publicar centro"** y **"Pedir ayuda"**
- "Pedir ayuda" abre `HelpRequestForm`
- Al enviar, la solicitud aparece en el mapa con su icono correspondiente
- Las solicitudes con >24h de antigüedad se filtran del mapa (no se borran del state)
- `HelpRequest` type ya existe — no requiere cambios de tipo

### Archivos

| Archivo | Acción |
|---|---|
| `components/request/HelpRequestForm.tsx` | **CREAR** — formulario modal para solicitud de ayuda |
| `components/ui/FAB.tsx` | **MODIFICAR** — popup con 2 opciones al clickear |
| `app/page.tsx` | **MODIFICAR** — estado `requests[]`, handler submit, filtro 24h, conectar FAB |

### Lo que NO incluye

- Editar o eliminar solicitudes
- Marcar como resuelta (lo hará RF-07 moderación)
- Notificaciones push
- Backend Supabase (datos mock en state)

---

## Decisiones técnicas

### 1. Popup de acción al hacer click en FAB

Click en "Reportar" → muestra 2 botones flotantes arriba del FAB: "Publicar centro" y "Pedir ayuda". Click afuera o elegir una opción cierra el popup. Similar a un speed-dial material.

### 2. HelpRequestForm como modal centrado

Mismo estilo que ResourceModal (fondo oscuro, card centrada max-w-[420px]). Reutiliza:

- `TypeChips` para seleccionar tipo (Food, Water, Meds, Rescue)
- `LocationPicker` para coordenadas

### 3. 24h expiry client-side

Filtrar en `useMemo` las requests donde `Date.now() - new Date(r.timestamp).getTime() > 24 * 60 * 60 * 1000`. No se borra del array — solo no se renderizan en el mapa ni cuentan en el BottomBar.

### 4. IDs generados

`req-{Date.now()}-{random(4)}` — mismo patrón que centros.

### 5. TypeChips reutilizado

Se adapta `TypeChips` para que acepte solo los tipos de ayuda (Food, Water, Meds, Rescue). El componente ya es genérico.

---

## Flujo

```
FAB "Reportar"
  │
  ├── [Publicar centro] → CenterForm (existente)
  │
  └── [Pedir ayuda] → HelpRequestForm
        │
        ├── Tipo (TypeChips: Comida/Agua/Medicamentos/Rescate)
        ├── Título (input)
        ├── Descripción (textarea)
        ├── Ubicación (LocationPicker)
        │
        └── [Publicar] → nueva solicitud → mapa + BottomBar actualizados
```

---

## Estimación

| Tipo | Cantidad |
|---|---|
| Archivos nuevos | 1 |
| Archivos a modificar | 2 |
| Líneas estimadas | ~200-250 |

---

**¿Aprobás para arrancar?**
