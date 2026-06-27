# SDD Design: User Node Editing

## Change Name

`user-node-edit`

## Technical Approach

### Files to modify

- `components/center/CenterSheet.tsx` — único archivo a modificar

### No new files needed

El modal de edición será inline dentro de `CenterSheet` (mismo patrón que el modal de reportar). Reutiliza `useApp().updateCenter` que ya existe.

### Implementation Plan

1. **Import `useApp()`** en CenterSheet (ya está importado como `addReport`)
2. **Destructure `updateCenter`** de `useApp()`
3. **Agregar estado** `showEditModal: boolean` y estado de formulario `editForm: { type, phone, description }`
4. **Agregar botón "Editar"** en el footer junto a "Reportar"
5. **Implementar modal de edición** con:
   - Selector de tipo (TypeChips reutilizado o simple)
   - Input de teléfono
   - Textarea de descripción
   - Validación inline
   - Botón "Guardar cambios"
6. **Handler onSubmit**: llama a `updateCenter(center.id, edits)` y cierra modal

### Why inline modal vs separate component?

- Es un modal pequeño y específico de CenterSheet
- Comparte el mismo patrón que el modal de reportar (ya existe en el mismo archivo)
- No justifica un archivo separado

### Type handling

- `EntityType` ya está importado via `ENTITY_CONFIGS`
- Para el selector de tipo, usamos los tipos de centro: Shelter, Hospital, Acopio, Vehicle
- No incluimos Personnel (es tipo de solicitud, no de centro)
