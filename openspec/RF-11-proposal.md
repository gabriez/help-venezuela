# RF-11: Gestión de insumos en admin, cantidad numérica, y navegación desde lista de suministros

## Problema

Tres carencias detectadas:

1. **Admin no puede gestionar insumos**: el panel de moderación permite ocultar/eliminar centros enteros, pero no hay interfaz para ver ni eliminar recursos específicos de un centro.
2. **Cantidad sin formato**: el campo cantidad acepta texto libre y no tiene unidad estándar — debería ser solo números y mostrarse como "X UND".
3. **Lista de suministros no es interactiva**: `SupplyList` muestra centros con sus recursos pero no se puede tocar un centro para abrir su ficha ni enfocar el mapa en sus coordenadas.

## Solución

### 1. Admin: gestión de insumos por centro

En `CentersTab`, cada fila de centro se vuelve expandible: al hacer clic en el nombre se despliega la lista de recursos del centro, cada uno con botón de eliminar. Al eliminar un recurso, se persiste a Supabase via `updateCenterResources`.

### 2. Cantidad numérica + UND

- El input de cantidad en `ResourceModal` cambia a `type="number"` con validación de solo enteros ≥ 1
- Al guardar, se almacena como string numérico (ej. `"50"`)
- Al mostrar en `CenterSheet`, `SupplyList` y `ResourceModal`, se renderiza como `"50 UND"` en lugar del raw value

### 3. SupplyList interactivo

- Cada centro en `SupplyList` se vuelve clickeable (el nombre, no todo el bloque)
- Al hacer clic: llama a `onCenterSelect(centerId)` que:
  - Abre `CenterSheet` con ese centro
  - Enfoca el mapa en sus coordenadas (centra y hace zoom)
- Se pasa `onCenterSelect` como prop desde `page.tsx` → `SupplyList`

## Archivos a modificar

| Archivo | Cambio |
|---|---|
| `components/admin/CentersTab.tsx` | Cada fila expandible con lista de recursos + botón eliminar |
| `components/center/ResourceModal.tsx` | Input de cantidad tipo number, validación ≥ 1 |
| `components/center/CenterSheet.tsx` | Mostrar cantidad como "X UND" |
| `components/center/SupplyList.tsx` | Nombre clickeable, callback onCenterSelect, mostrar cantidad como "X UND" |
| `components/map/MapView.tsx` | Nuevo método `flyTo(lat, lng)` expuesto o prop `focusCenter` |
| `lib/useHomePage.ts` | Agregar `handleSupplyListCenterSelect`, pasar a MapView y SupplyList |
| `app/page.tsx` | Pasar `handleSupplyListCenterSelect` a SupplyList |

## Comportamiento

- Admin: al expandir un centro en CentersTab, se ve "Agua: 50 UND [🗑️]", "Camas: 20 UND [🗑️]"
- Usuario: al escribir cantidad solo acepta números ≥ 1
- Usuario: al tocar un nombre de centro en SupplyList → se abre CenterSheet + mapa se mueve a esa ubicación

## No incluye

- Editar recursos desde admin (solo eliminar)
- Agregar recursos desde admin
- Ordenar o filtrar recursos por cantidad
- Animaciones de transición en el mapa

---

**Status**: propuesto
**Depende de**: nada (cambios locales a componentes existentes)
