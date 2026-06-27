# RF-09: AppContext refactor — Provider explosion

## Problema

`lib/AppContext.tsx` es un god context que mezcla 4 responsabilidades distintas:

1. **Auth** — login/logout, sessionStorage
2. **Centers** — CRUD de centros (delega en `useCenters`)
3. **Requests** — CRUD de solicitudes (delega en `useHelpRequests`)
4. **Moderation** — reports + log + acciones de moderación

Además tiene 4 métodos vacíos (updateCenter, removeCenter, updateRequest, removeRequest, updateResources) que son TODOs pendientes.

321 líneas un solo archivo. Cada vez que un componente llama a `useApp()` recibe TODO aunque solo necesite auth o solo necesite moderación. Esto fuerza re-renders innecesarios.

## Solución

Provider explosion: cada responsabilidad → su propio provider + hook.

### Nuevos archivos

| Archivo | Responsabilidad |
|---|---|
| `lib/auth/AuthProvider.tsx` | login, logout, isAuthenticated |
| `lib/moderation/ModerationProvider.tsx` | reports, log, addReport, resolveReport, dismissReport |
| `lib/AppContext.tsx` **reducido** | composition layer: anida los providers, re-exporta `useApp()` unificado |

### Archivos a modificar

| Archivo | Cambio |
|---|---|
| `lib/AppContext.tsx` | Sacar auth → AuthProvider. Sacar moderation → ModerationProvider. Queda solo como composition + re-export de `useApp()`. |
| `app/layout.tsx` | En lugar de un solo `<AppProvider>`, usar el composition layer que ya anida todo. Sin cambios visibles. |
| `components/admin/AuthGuard.tsx` | Importar `useAuth()` en lugar de `useApp()` |
| `app/admin/login/page.tsx` | Importar `useAuth()` en lugar de `useApp()` |
| `app/admin/page.tsx` | Sin cambios (sigue usando AuthGuard que usa useAuth) |
| `components/admin/AdminLayout.tsx` | Solo necesita reports count + logout → puede importar `useAuth()` + `useModeration()` |
| `components/admin/ReportsTab.tsx` | Solo usa reports → puede importar `useModeration()` directamente |
| Componentes de reportes en sheets | Usan `addReport` → pueden seguir con `useApp()` o migrar a `useModeration()` |

### Comportamiento

- `useApp()` sigue funcionando igual, devuelve todo combinado. No rompe nada.
- Los componentes que quieran pueden hacer `useAuth()` o `useModeration()` directamente para evitar re-renders por cambios en datos que no usan.
- Los TODOs vacíos (removeCenter, etc.) se quedan donde están, se resuelven en RF-XX con Supabase.

## Archivos a crear/modificar

Fase 1 — Provider split (no rompe nada):

1. Crear `lib/auth/AuthProvider.tsx`
2. Crear `lib/moderation/ModerationProvider.tsx`
3. Modificar `lib/AppContext.tsx` → composition layer
4. Verificar `app/layout.tsx` (no requiere cambios)

Fase 2 — Migraciones puntuales (opcionales, bajo demanda):
5. `AuthGuard.tsx` → usa `useAuth()`
6. `admin/login/page.tsx` → usa `useAuth()`

Fase 3 — Resolver TODOs vacíos (si aplica):
7. `removeCenter` / `removeRequest` → implementar en useCenters / useHelpRequests

## Criterios de aceptación

- `pnpm build` pasa limpio
- Login/logout funciona igual
- Reportar desde sheets funciona igual
- Admin panel muestra reportes igual
- `useApp()` sigue devolviendo el mismo shape (retrocompatible)
