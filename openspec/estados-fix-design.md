# Design — estados-fix

---

## Arquitectura

### Data flow: SupplyList con agrupación

```
centers: EmergencyEntity[]
    │
    ▼
filtro por tipo + search query
    │
    ▼
filtered: EmergencyEntity[]
    │
    ▼
getStateForCoords() por cada centro
    │
    ▼
agrupación: Map<string, { state: StateInfo, centers: EmergencyEntity[] }>
    │
    ▼
render: secciones colapsables por estado
    │
    ▼
"Sin ubicación" (grupo residual)
```

### Módulo nuevo: `lib/venezuela-states.ts`

```
Interface VenezuelanState {
  name: string           // "Miranda"
  abbreviation: string   // "MIR"
  region: string        // "Capital", "Central", "Los Llanos", etc.
  bounds: {
    latMin: number
    latMax: number
    lngMin: number
    lngMax: number
  }
}

Function getStateForCoords(lat: number, lng: number): VenezuelanState | null
  → itera states, busca el primero cuyo bounds contenga (lat, lng)
  → devuelve null si no encuentra ninguno
```

### Decisiones de diseño

| Decisión | Opción | Motivo |
|---|---|---|
| Bounding boxes vs polígonos | Bounding boxes | Sin dependencias externas, lookup O(n) barato |
| Colapsable con estado local | `useState<Set<string>>` de ids expandidos | Simple, sin librerías |
| Orden de grupos | Alfabético por nombre de estado | Predecible para el usuario |
| "Sin ubicación" al final | Siempre último grupo | No distrae del contenido principal |
| Búsqueda vs agrupación | Primero filtra, luego agrupa | El search cruza todos los estados |

---

## Diseño de componentes

### SupplyList.tsx — cambios

```
── Estado: expand/collapse ──────────────────
▼ Miranda (3)                         [chevron]
   [Refugio] Centro A              [🔄 Necesario]
     Agua 50 UND · hace 5min
   [Hospital] Centro B             [✅ Cubierto]
     Camas 10 UND · hace 2h

▼ Zulia (2)                          [chevron]
   [Acopio] Centro C              [🔄 Necesario]
     Comida 200 UND · hace 1h

 Sin ubicación (1)                   [chevron]
   [Refugio] Centro D              [🔄 Necesario]
```

Cada grupo tiene:

- Encabezado clickeable (toggle expand/collapse)
- Chevron que rota según estado
- Los mismos `STATUS_BADGE` y cards que hoy

### ResourceModal.tsx — cambio

```diff
  <input
    type="text"
    value={customUnit}
    onChange={(e) => setCustomUnit(e.target.value)}
    placeholder="Ej: litros, paquetes, raciones..."
+   maxLength={15}
    className="..."
  />
```

---

## Datos de estados venezolanos

Se incluyen los 23 estados + Distrito Capital + Dependencias Federales:

| # | Estado | Abrev. | Región |
|---|---|---|---|
| 1 | Amazonas | AMZ | Sur |
| 2 | Anzoátegui | ANZ | Oriente |
| 3 | Apure | APR | Llanos |
| 4 | Aragua | ARA | Central |
| 5 | Barinas | BAR | Andes |
| 6 | Bolívar | BOL | Sur |
| 7 | Carabobo | CAR | Central |
| 8 | Cojedes | COJ | Llanos |
| 9 | Delta Amacuro | DEL | Oriente |
| 10 | Distrito Capital | DCF | Capital |
| 11 | Falcón | FAL | Noroccidental |
| 12 | Guárico | GUA | Llanos |
| 13 | Lara | LAR | Centroccidental |
| 14 | La Guaira | LGV | Capital |
| 15 | Mérida | MER | Andes |
| 16 | Miranda | MIR | Capital |
| 17 | Monagas | MON | Oriente |
| 18 | Nueva Esparta | NVE | Insular |
| 19 | Portuguesa | POR | Llanos |
| 20 | Sucre | SUC | Oriente |
| 21 | Táchira | TAC | Andes |
| 22 | Trujillo | TRU | Andes |
| 23 | Yaracuy | YAR | Centroccidental |
| 24 | Zulia | ZUL | Zuliana |
| 25 | Dependencias Federales | DEP | Insular |

### Bounding boxes aproximados

```typescript
{
  amazonas:    { latMin: 1.2, latMax: 5.5, lngMin: -68.0, lngMax: -65.0 },
  anzoategui:  { latMin: 8.0, latMax: 10.5, lngMin: -65.5, lngMax: -63.0 },
  apure:       { latMin: 6.0, latMax: 8.5, lngMin: -72.0, lngMax: -67.0 },
  aragua:      { latMin: 9.5, latMax: 10.5, lngMin: -68.0, lngMax: -66.5 },
  barinas:     { latMin: 7.5, latMax: 9.0, lngMin: -71.5, lngMax: -68.5 },
  bolivar:     { latMin: 3.5, latMax: 8.5, lngMin: -67.0, lngMax: -60.0 },
  carabobo:    { latMin: 9.8, latMax: 10.5, lngMin: -68.5, lngMax: -67.5 },
  cojedes:     { latMin: 8.5, latMax: 10.0, lngMin: -69.0, lngMax: -67.5 },
  delta_amacuro: { latMin: 8.0, latMax: 9.5, lngMin: -62.5, lngMax: -60.0 },
  distrito_capital: { latMin: 10.4, latMax: 10.6, lngMin: -67.1, lngMax: -66.8 },
  falcon:      { latMin: 10.5, latMax: 12.0, lngMin: -71.0, lngMax: -68.5 },
  guarico:     { latMin: 7.5, latMax: 10.0, lngMin: -68.0, lngMax: -65.5 },
  lara:        { latMin: 9.5, latMax: 10.5, lngMin: -70.5, lngMax: -69.0 },
  la_guaira:   { latMin: 10.5, latMax: 10.7, lngMin: -67.0, lngMax: -66.5 },
  merida:      { latMin: 8.0, latMax: 9.0, lngMin: -72.0, lngMax: -70.5 },
  miranda:     { latMin: 10.0, latMax: 10.6, lngMin: -67.0, lngMax: -65.5 },
  monagas:     { latMin: 8.5, latMax: 10.5, lngMin: -64.0, lngMax: -62.0 },
  nueva_esparta: { latMin: 10.8, latMax: 11.5, lngMin: -64.5, lngMax: -63.5 },
  portuguesa:  { latMin: 8.5, latMax: 9.5, lngMin: -70.0, lngMax: -68.5 },
  sucre:       { latMin: 10.0, latMax: 11.0, lngMin: -64.5, lngMax: -62.0 },
  tachira:     { latMin: 7.5, latMax: 8.5, lngMin: -72.5, lngMax: -71.5 },
  trujillo:    { latMin: 9.0, latMax: 10.0, lngMin: -71.0, lngMax: -70.0 },
  yaracuy:     { latMin: 9.5, latMax: 10.5, lngMin: -69.5, lngMax: -68.0 },
  zulia:       { latMin: 8.5, latMax: 11.0, lngMin: -73.0, lngMax: -71.0 },
  dependencias_federales: { latMin: 10.5, latMax: 12.5, lngMin: -68.0, lngMax: -62.0 },
}
```

### Orden de evaluación

El lookup itera los estados con bounding boxes más pequeños primero (Distrito Capital, La Guaira, Nueva Esparta, Carabobo...), para minimizar falsos positivos en áreas densamente pobladas.

---

## Archivos específicos

| Archivo | Cambio |
|---|---|
| `lib/venezuela-states.ts` | **CREAR**: 25 estados + `getStateForCoords()` |
| `components/center/SupplyList.tsx` | **MODIFICAR**: agrupar por estado, secciones colapsables |
| `components/center/ResourceModal.tsx` | **MODIFICAR**: `maxLength={15}` en customUnit |
