# SDD Proposal: User Node Editing

## Change Name

`user-node-edit`

## Problem

Actualmente los usuarios regulares no pueden editar los datos de un nodo (centro) desde el panel lateral. Solo el admin puede editar (y ni siquiera hay un botón de editar en CenterSheet). Los usuarios necesitan poder corregir:

- Categoría/tipo (ej: cambiar de "Refugio" a "Hospital")
- Teléfono
- Descripción

## Proposed Solution

Agregar un botón "Editar" en el footer de `CenterSheet` que abra un modal (reutilizando `CenterForm` o un subset) permitiendo editar solo:

- `type` (categoría)
- `phone`
- `description`

El admin panel (`CentersTab` y `AdminLayout`) ya tiene su propio flujo separado y no se toca. Cuando se implemente edición completa de admin, se hará sobre esa ruta.

## Acceptance Criteria

1. Botón "Editar" visible en `CenterSheet` para cualquier usuario
2. Al tocarlo, se abre un modal con los campos editables: tipo, teléfono, descripción
3. Guardar persiste via `updateCenter` de AppContext
4. Admin panel sigue igual (sin cambios)

## Non-goals

- No se toca el admin panel
- No se agregan campos de admin (lat/lng, resources, etc.)
- No se agrega edición de nombre del nodo (solo admin)
