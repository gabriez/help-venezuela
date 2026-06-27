# SDD Proposal — RF-06: Tratamiento prioritario de Rescates

**Branch:** `RF-06`

**Cambio:** Un solo archivo, ~3 líneas efectivas.

## Qué falta

Los marcadores de tipo Rescue (`#ef4444`, icono triángulo, glow rojo) ya están visualmente diferenciados. Lo único pendiente según `ProjectDetails.md` es:

> Las solicitudes de tipo Rescate se renderizan con icono rojo y en capa superior a cualquier otro marcador.

## Implementación

En `components/map/MapView.tsx`, al crear markers de tipo `Rescue`, agregar `zIndexOffset: 1000`. Leaflet usa `zIndexOffset` para elevar marcadores por encima de otros en el mismo layer group.

## Archivo

| Archivo | Acción |
|---|---|
| `components/map/MapView.tsx` | MODIFICAR — `zIndexOffset: 1000` en el array de options de markers Rescue |

## Estimación

1 archivo, 3 líneas. Sin build risk.
