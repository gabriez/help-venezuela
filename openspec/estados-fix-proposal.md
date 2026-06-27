# SDD Proposal — RF-12: Personal de ayuda, edición de insumos y vehículos de apoyo

**Branch:** `estados-fix` (continuación)

---

## Resumen

Tres cambios independientes pero en el mismo flujo:

1. **Nuevo tipo "Personal de Ayuda"** en el formulario de pedir ayuda
2. **Edición de insumos** en el modal de recursos (ResourceModal)
3. **Nuevo tipo de centro "Vehículo de Apoyo"** con campos específicos

---

## Cambio 1: Personal de Ayuda en solicitudes

### Problema

Actualmente `HelpRequestForm` ofrece 4 tipos: Comida, Agua, Medicamentos, Rescate. No hay forma de solicitar personal voluntario o especializado (médicos, paramédicos, logística).

### Solución

Agregar `EntityType.Personnel` al enum y a `HELP_REQUEST_TYPES`.

### Archivos

| Archivo | Cambio |
|---|---|
| `types/entity.ts` | + `EntityType.Personnel = "personnel"` |
| `lib/constants.ts` | + config para Personnel (color, label, icon) |
| `components/ui/TypeChips.tsx` | + icono en ICON_MAP |
| `components/request/HelpRequestForm.tsx` | + `EntityType.Personnel` en `HELP_REQUEST_TYPES` |

---

## Cambio 2: Edición de insumos existentes

### Problema

Hoy `ResourceModal` permite **agregar** recursos y **cambiar el estado** (needed/covered), pero no **editar** el nombre, cantidad o unidad de un recurso existente. Si el usuario se equivocó, tiene que eliminar y volver a crear.

### Solución

Al hacer clic en un recurso existente en el modal, en lugar de solo togglear el estado:

1. Se abre un estado de **edición** que precarga el formulario con los valores actuales
2. El usuario puede modificar nombre, cantidad, unidad
3. Botón cambia de "Agregar" a "Guardar cambios"
4. Se agrega callback `onUpdate(index, resource)` al modal

### Archivos

| Archivo | Cambio |
|---|---|
| `components/center/ResourceModal.tsx` | Agregar `onUpdate` prop, estado `editingIndex`, pre-carga del form |
| `components/center/CenterSheet.tsx` | Pasar `handleUpdateResource` al ResourceModal |

---

## Cambio 3: Vehículo de Apoyo (nuevo tipo de centro)

### Problema

No hay forma de ofrecer vehículos para transporte de insumos, heridos o personal. La gente tiene vehículos particulares, buses o camiones y no tiene dónde registrarlos para coordinar apoyo logístico.

### Análisis

**¿Por qué va como centro y no como solicitud?** Porque un vehículo es un recurso persistente (como un centro de acopio), no una necesidad puntual que expira en 24h. Alguien ofrece su vehículo por días/semanas.

**¿Dónde se publica?** En el formulario de "Publicar centro" (CenterForm), con un nuevo chip tipo "Vehículo de Apoyo".

**¿Qué datos necesita?**

| Campo | Tipo | Requerido |
|---|---|---|
| Nombre del responsable | texto | sí |
| Modelo del vehículo | texto | sí |
| Teléfono | texto (solo dígitos) | sí |
| Ubicación | lat/lng (mapa) | sí |
| Dirección | texto | sí |
| Tipo de vehículo | select | sí |
| Acción que ofrece | select | sí |

**Tipo de vehículo (select):**

- Vehículo particular
- Bus
- Camión

**Acción que ofrece (select):**

- Transporte a lugar afectado
- Transporte a unidades médicas
- Transporte de insumos
- *(cuarta opción propuesta)*: **Movilización de personal** — traslado de voluntarios, médicos o brigadistas hacia zonas que lo necesiten

### Datos extra

Se agregan campos opcionales a `EmergencyEntity`:

```typescript
vehicleModel?: string;
personName?: string;       // nombre del responsable
vehicleType?: string;      // "particular" | "bus" | "camion"
actionType?: string;       // tipo de accion que ofrece
```

### Archivos

| Archivo | Cambio |
|---|---|
| `types/entity.ts` | + `EntityType.Vehicle = "vehicle"`, + campos vehicle* en EmergencyEntity |
| `lib/constants.ts` | + config para Vehicle |
| `components/ui/TypeChips.tsx` | + icono en ICON_MAP (Truck o similar) |
| `components/center/CenterForm.tsx` | TypeChips custom options incluyendo Vehicle + campos condicionales vehicleModel, personName, vehicleType, actionType |
| `components/center/CenterSheet.tsx` | Mostrar campos extra de vehículo si type === vehicle |
| `lib/useHomePage.ts` | Asegurar que `visibleTypes` incluya Vehicle |

---

## Preguntas para vos

1. **Cuarta opción de acción**: propongo **"Movilización de personal"** como cuarto tipo de acción (traslado de voluntarios/médicos). ¿Te parece bien o preferís otra?
2. **Nombre del centro vs responsable**: ¿El campo "nombre" del centro debería ser el nombre del responsable directamente, o tiene sentido tener "Nombre del centro" separado de "Nombre del responsable"?

---

## No objetivos

- No se modifican el mapa, la agrupación por estado (ya implementado)
- No se agregan tests
- Vehicle no expira (se comporta como centro)
