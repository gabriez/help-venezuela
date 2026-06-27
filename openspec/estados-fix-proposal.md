# SDD Proposal — estados-fix

**Branch:** `estados-fix` (desde `main`)

---

## Resumen

Dos cambios independientes pero en el mismo branch:

1. **SupplyList geográfico** — los centros en la barra lateral de suministros se agrupan por estado de Venezuela según sus coordenadas (lat/lng).
2. **Límite de caracteres en unidad personalizada** — el input "Otro" del selector de unidades se limita a 15 caracteres.

---

## Cambio 1: SupplyList agrupado por estado

### Problema

Actualmente `SupplyList` muestra todos los centros que piden recursos en una lista plana. Cuando hay muchos centros dispersos por el país, la información aparece mezclada sin contexto geográfico. Un usuario en Caracas no puede identificar rápidamente qué centros en Miranda o Distrito Capital tienen recursos disponibles.

### Solución propuesta

Agrupar los centros por estado de Venezuela usando sus coordenadas (lat/lng). Cada grupo se muestra como una sección colapsable con el nombre del estado y un contador de centros.

### Enfoque técnico

1. **Crear `lib/venezuela-states.ts`** — archivo de datos con:
   - Lista de los 23 estados + Distrito Capital + Dependencias Federales
   - Cada estado con: nombre, abreviatura, bounding box aproximado (lat_min, lat_max, lng_min, lng_max)
   - Función `getStateForCoords(lat, lng): VenezuelanState | null`

2. **Modificar `SupplyList.tsx`**:
   - Importar `getStateForCoords`
   - Agrupar `filtered` centers por estado usando un `useMemo`
   - Renderizar secciones: `Estado (N)` con acordeón colapsable
   - Los centros sin coordenadas o fuera de los bounding boxes van a "Sin ubicación"
   - Search y filters siguen funcionando igual, solo cambia la agrupación visual

### Estados de Venezuela (bounding boxes aproximados)

Se usan bounding boxes rectangulares por simplicidad y performance. Los puntos cerca de los límites entre estados podrían clasificarse en el estado incorrecto, pero es aceptable para el propósito de organización visual. Se puede refinar a polígonos en el futuro.

### Archivos a modificar/crear

| Archivo | Cambio |
|---|---|
| `lib/venezuela-states.ts` | **NUEVO** — datos de estados + función lookup |
| `components/center/SupplyList.tsx` | Agrupar centros por estado |

---

## Cambio 2: Límite de 15 caracteres en unidad personalizada

### Problema

En `ResourceModal.tsx`, cuando el usuario selecciona "Otro" en el selector de unidades, el input `customUnit` acepta texto sin límite, pudiendo ingresar unidades absurdamente largas que rompen el layout.

### Solución

Agregar `maxLength={15}` al input de unidad personalizada.

### Archivos a modificar

| Archivo | Cambio |
|---|---|
| `components/center/ResourceModal.tsx` | `maxLength={15}` en el input `customUnit` |

---

## No objetivos

- No se agregan datos geopolíticos adicionales (municipios, parroquias)
- No se modifica el backend ni la base de datos
- No se cambian los filtros existentes
- No se modifica el comportamiento del mapa
- No se agregan tests (el proyecto no tiene test runner configurado)

## Riesgos

- Bounding boxes pueden clasificar puntos fronterizos en el estado equivocado
- Centros con lat/lng (0,0) o inválidos terminan en "Sin ubicación"
- Múltiples centros en el mismo estado sin coordenadas no se muestran si el lookup falla
