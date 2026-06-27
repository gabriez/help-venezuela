# SDD Spec: User Node Editing

## Change Name

`user-node-edit`

## Requirements

### R1 — Edit button in CenterSheet footer

Añadir un botón "Editar" en el footer de `CenterSheet` (junto al botón "Reportar") que abre un modal de edición.

### R2 — Edit modal with type, phone, description

El modal de edición debe contener:

- **Tipo/Categoría**: selector tipo chip (reutilizar `TypeChips` o similar) con los tipos de centro disponibles
- **Teléfono**: input de texto
- **Descripción**: textarea

### R3 — Save via AppContext.updateCenter

Al guardar, llamar a `useApp().updateCenter(id, { type, phone, description })`.

### R4 — Validation

- Teléfono no puede estar vacío
- Tipo debe ser seleccionado
- Mostrar errores inline

### R5 — Admin panel unchanged

No modificar `components/admin/CentersTab.tsx` ni `components/admin/AdminLayout.tsx`.

## UI/UX

- Modal centrado con backdrop oscuro (mismo patrón que ReportModal)
- Título "Editar centro"
- Botón "Guardar cambios" y "Cancelar"
- Al guardar exitosamente, se cierra el modal y se actualiza la vista

## Data Flow

```
CenterSheet → edit modal → form state (type, phone, description)
  → validate → updateCenter(id, updates) → cierra modal → CenterSheet se actualiza via props
```
