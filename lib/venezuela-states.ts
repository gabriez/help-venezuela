/**
 * Venezuelan states geographic data.
 *
 * Each state has an approximate bounding box (lat/lng rectangle).
 * Used to group nodes by state in the supply list sidebar.
 *
 * Limitation: bounding boxes are rectangular approximations, so points
 * near state borders may be classified into a neighboring state.
 */

export interface VenezuelanState {
  id: string;
  name: string;
  abbreviation: string;
  region: string;
  bounds: {
    latMin: number;
    latMax: number;
    lngMin: number;
    lngMax: number;
  };
}

/**
 * All 23 Venezuelan states + Capital District + Federal Dependencies.
 *
 * Order matters: more specific/smaller areas are checked first to
 * minimize false positives at border regions.
 */
export const VENEZUELAN_STATES: VenezuelanState[] = [
  // ── Capital region (small, check first) ──
  {
    id: "distrito-capital",
    name: "Distrito Capital",
    abbreviation: "DCF",
    region: "Capital",
    bounds: { latMin: 10.45, latMax: 10.57, lngMin: -67.0, lngMax: -66.82 },
  },
  {
    id: "la-guaira",
    name: "La Guaira",
    abbreviation: "LGV",
    region: "Capital",
    bounds: { latMin: 10.5, latMax: 10.65, lngMin: -67.0, lngMax: -66.4 },
  },
  {
    id: "miranda",
    name: "Miranda",
    abbreviation: "MIR",
    region: "Capital",
    bounds: { latMin: 10.0, latMax: 10.6, lngMin: -67.0, lngMax: -65.5 },
  },

  // ── Insular (small islands) ──
  {
    id: "nueva-esparta",
    name: "Nueva Esparta",
    abbreviation: "NVE",
    region: "Insular",
    bounds: { latMin: 10.8, latMax: 11.3, lngMin: -64.5, lngMax: -63.5 },
  },
  {
    id: "dependencias-federales",
    name: "Dependencias Federales",
    abbreviation: "DEP",
    region: "Insular",
    bounds: { latMin: 10.5, latMax: 12.5, lngMin: -68.0, lngMax: -62.0 },
  },

  // ── North-central ──
  {
    id: "carabobo",
    name: "Carabobo",
    abbreviation: "CAR",
    region: "Central",
    bounds: { latMin: 9.8, latMax: 10.55, lngMin: -68.5, lngMax: -67.5 },
  },
  {
    id: "aragua",
    name: "Aragua",
    abbreviation: "ARA",
    region: "Central",
    bounds: { latMin: 9.5, latMax: 10.5, lngMin: -68.0, lngMax: -66.5 },
  },

  // ── Northwest ──
  {
    id: "falcon",
    name: "Falcón",
    abbreviation: "FAL",
    region: "Noroccidental",
    bounds: { latMin: 10.5, latMax: 12.0, lngMin: -71.0, lngMax: -68.5 },
  },
  {
    id: "lara",
    name: "Lara",
    abbreviation: "LAR",
    region: "Centroccidental",
    bounds: { latMin: 9.5, latMax: 10.5, lngMin: -70.5, lngMax: -69.0 },
  },
  {
    id: "yaracuy",
    name: "Yaracuy",
    abbreviation: "YAR",
    region: "Centroccidental",
    bounds: { latMin: 9.5, latMax: 10.5, lngMin: -69.5, lngMax: -68.0 },
  },

  // ── West / Andes ──
  {
    id: "trujillo",
    name: "Trujillo",
    abbreviation: "TRU",
    region: "Andes",
    bounds: { latMin: 9.0, latMax: 10.0, lngMin: -71.0, lngMax: -70.0 },
  },
  {
    id: "merida",
    name: "Mérida",
    abbreviation: "MER",
    region: "Andes",
    bounds: { latMin: 8.0, latMax: 9.0, lngMin: -72.0, lngMax: -70.5 },
  },
  {
    id: "tachira",
    name: "Táchira",
    abbreviation: "TAC",
    region: "Andes",
    bounds: { latMin: 7.5, latMax: 8.5, lngMin: -72.5, lngMax: -71.5 },
  },

  // ── Zulia (large, separate) ──
  {
    id: "zulia",
    name: "Zulia",
    abbreviation: "ZUL",
    region: "Zuliana",
    bounds: { latMin: 8.5, latMax: 12.0, lngMin: -73.0, lngMax: -71.0 },
  },

  // ── Western plains ──
  {
    id: "barinas",
    name: "Barinas",
    abbreviation: "BAR",
    region: "Andes",
    bounds: { latMin: 7.5, latMax: 9.0, lngMin: -71.5, lngMax: -68.5 },
  },
  {
    id: "portuguesa",
    name: "Portuguesa",
    abbreviation: "POR",
    region: "Llanos",
    bounds: { latMin: 8.5, latMax: 9.5, lngMin: -70.0, lngMax: -68.5 },
  },
  {
    id: "cojedes",
    name: "Cojedes",
    abbreviation: "COJ",
    region: "Llanos",
    bounds: { latMin: 8.5, latMax: 10.0, lngMin: -69.0, lngMax: -67.5 },
  },

  // ── Central plains ──
  {
    id: "guarico",
    name: "Guárico",
    abbreviation: "GUA",
    region: "Llanos",
    bounds: { latMin: 7.5, latMax: 10.0, lngMin: -68.0, lngMax: -65.5 },
  },
  {
    id: "apure",
    name: "Apure",
    abbreviation: "APR",
    region: "Llanos",
    bounds: { latMin: 6.0, latMax: 8.0, lngMin: -72.0, lngMax: -67.0 },
  },

  // ── Eastern ──
  {
    id: "anzootegui",
    name: "Anzoátegui",
    abbreviation: "ANZ",
    region: "Oriente",
    bounds: { latMin: 8.0, latMax: 10.5, lngMin: -65.5, lngMax: -63.0 },
  },
  {
    id: "monagas",
    name: "Monagas",
    abbreviation: "MON",
    region: "Oriente",
    bounds: { latMin: 8.5, latMax: 10.5, lngMin: -64.0, lngMax: -62.0 },
  },
  {
    id: "sucre",
    name: "Sucre",
    abbreviation: "SUC",
    region: "Oriente",
    bounds: { latMin: 10.0, latMax: 11.0, lngMin: -64.5, lngMax: -62.0 },
  },
  {
    id: "delta-amacuro",
    name: "Delta Amacuro",
    abbreviation: "DEL",
    region: "Oriente",
    bounds: { latMin: 8.0, latMax: 9.5, lngMin: -62.5, lngMax: -60.0 },
  },

  // ── Southern (large, check last due to size) ──
  {
    id: "bolivar",
    name: "Bolívar",
    abbreviation: "BOL",
    region: "Sur",
    bounds: { latMin: 3.5, latMax: 8.5, lngMin: -67.0, lngMax: -60.0 },
  },
  {
    id: "amazonas",
    name: "Amazonas",
    abbreviation: "AMZ",
    region: "Sur",
    bounds: { latMin: 0.6, latMax: 5.5, lngMin: -68.0, lngMax: -64.5 },
  },
];

/**
 * Lookup a Venezuelan state by geographic coordinates.
 * Returns the first state whose bounding box contains the point,
 * or `null` if no state matches.
 */
export function getStateForCoords(
  lat: number,
  lng: number,
): VenezuelanState | null {
  for (const state of VENEZUELAN_STATES) {
    const { bounds } = state;
    if (
      lat >= bounds.latMin &&
      lat <= bounds.latMax &&
      lng >= bounds.lngMin &&
      lng <= bounds.lngMax
    ) {
      return state;
    }
  }
  return null;
}
