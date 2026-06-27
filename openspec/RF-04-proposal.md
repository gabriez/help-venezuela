# SDD Proposal — RF-04 (Recursos por centro)

**Branch:** `RF-04`
**Base:** `RF-02-03`

---

## Resumen

Agregar interactividad a la lista de recursos de cada centro. Cualquier persona puede agregar un recurso, marcarlo como cubierto, y ver su estado con timestamp. Un proceso de TTL de 15 minutos marca como "sin confirmar" los recursos sin confirmación reciente.

---

## RF-04 — Recursos por centro

### Qué debe hacer

| Acción | Comportamiento |
|---|---|
| **Agregar recurso** | Modal con nombre del recurso + selector de ubicación en mapa (opcional) |
| **Marcar como cubierto** | Click en recurso → toggle a `covered`, reinicia contador |
| **Marcar como necesario** | Click en recurso → toggle a `needed`, reinicia contador |
| **TTL 5 minutos** | Si `status === 'needed'` y pasaron >15min desde último timestamp, se marca visualmente como `unconfirmed` |
| **Timestamp visible** | Cada recurso muestra "hace X min" o "hace X h" |

### Modal de agregar recurso

- Se abre desde la ficha del centro (CenterSheet)
- Campo: nombre del recurso (texto, requerido)
- LocationPicker reutilizado: mini mapa con puntero para ubicación opcional del recurso
- Botón "Agregar" → crea recurso con `status: 'needed'` y timestamp actual
- Se cierra al agregar o cancelar

### Archivos

| Archivo | Acción |
|---|---|
| `components/center/ResourceModal.tsx` | **CREAR** — Modal para agregar y gestionar recursos |
| `components/center/CenterSheet.tsx` | **MODIFICAR** — Recursos clickeables, botón "Agregar recurso", timestamps, TTL |
| `types/entity.ts` | **MODIFICAR** — Agregar `lat?` y `lng?` a `ResourceItem` para ubicación opcional |
| `app/page.tsx` | **MODIFICAR** — Handler para actualizar recursos de un centro |

### Lo que NO incluye

- Conexión a Supabase (datos mock en state)
- Moderación de recursos

---

## Decisiones técnicas

### 1. ResourceModal como modal centrado

Overlay oscuro + card centrada max-w-[420px], consistente con CenterForm. El modal contiene el formulario y la lista de recursos existentes con acciones.

### 2. TTL en frontend

No hay backend todavía. El TTL de 15 minutos se calcula comparando `Date.now() - new Date(res.timestamp).getTime() > 15 * 60 * 1000` en el render. No hay proceso serverless hasta que llegue Supabase.

### 3. Ubicación opcional en recurso

`ResourceItem` extiende con `lat?: number, lng?: number`. Si se proporciona, se muestra un mini indicador en el recurso. Reutiliza `LocationPicker` dentro del modal.

### 4. Optimistic updates

Al togglear un recurso o agregar uno nuevo, se actualiza el estado inmediatamente. El centro modificado se pasa hacia arriba vía callback.

---

## Flujo

```
CenterSheet (ficha abierta)
  │
  ├── Recurso existente: click → toggle covered/needed (reinicia timer)
  │
  └── Botón "Agregar recurso" → ResourceModal
        │
        ├── Nombre del recurso (input)
        ├── Ubicación opcional (LocationPicker)
        │
        └── [Agregar] → nuevo recurso → cierra modal → CenterSheet actualizado
```

---

## Estimación

| Tipo | Cantidad |
|---|---|
| Archivos nuevos | 1 |
| Archivos a modificar | 3 |
| Líneas estimadas | ~250-300 |
