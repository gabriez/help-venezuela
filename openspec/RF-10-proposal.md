# RF-10: Supabase persistence — reports, logs, and entity CRUD

## Problema

- `reports` y `log` están en memoria (mock), se pierden al recargar
- `removeCenter` / `removeRequest` son TODOs vacíos
- `updateCenter` / `updateRequest` / `updateResources` son TODOs vacíos
- ReportsTab puede "Eliminar" un centro pero no borra de Supabase

## Solución

### Nuevas tablas

| Tabla | Columnas | Propósito |
|---|---|---|
| `reports` | id (uuid PK), target_type, target_id, target_name, reason, reported_at, status, created_at | Reportes de usuarios |
| `admin_logs` | id (uuid PK), timestamp, user, action, description, created_at | Historial de moderación |

### Archivos a modificar

| Archivo | Cambio |
|---|---|
| `db/schema/reports.ts` | **Nuevo** — Drizzle schema para `reports` |
| `db/schema/admin-logs.ts` | **Nuevo** — Drizzle schema para `admin_logs` |
| `db/schema/index.ts` | Exportar nuevos schemas |
| `drizzle.config.ts` | Sin cambios (schema glob ya captura `db/schema/**`) |
| `lib/moderation/ModerationProvider.tsx` | Reemplazar `useState` local con `useEffect` + Supabase CRUD. Mantener mock como fallback offline. |
| `hooks/useCenters.ts` | Agregar `removeCenter(id)` y `updateCenter(id, updates)` |
| `hooks/useHelpRequests.ts` | Agregar `removeRequest(id)` y `updateRequest(id, updates)` |
| `lib/AppContext.tsx` | Conectar `removeCenter`, `removeRequest`, `updateCenter`, `updateRequest`, `updateResources` a los hooks |

### Comportamiento offline-first

1. Cache-first en localStorage (ya implementado)
2. Mutación optimista (local state first)
3. Background sync con Supabase
4. Retry queue para writes fallidos (ya implementado)
5. Reports/log: cache local + Supabase persist

## Criterios de aceptación

- `pnpm build` pasa limpio
- Al reportar un centro/solicitud, el reporte aparece en ReportsTab incluso después de recargar
- Al resolver un reporte, el centro/solicitud se borra de Supabase
- Admin log persiste entre recargas
- Los reportes mock precargados se mantienen como seed data
