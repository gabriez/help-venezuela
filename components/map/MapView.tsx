"use client";

import L, { type LatLngTuple } from "leaflet";
import { useEffect, useRef } from "react";
import "leaflet/dist/leaflet.css";
import { ENTITY_CONFIGS } from "@/lib/constants";
import type { EmergencyEntity, EntityConfig, HelpRequest } from "@/types";
import { EntityType } from "@/types";
import type { ReportEntry } from "@/types/admin";

export interface FocusTarget {
  lat: number;
  lng: number;
  /** Si está presente, el mapa hace fitBounds() en vez de flyTo() */
  bounds?: [number, number, number, number];
}

interface MapViewProps {
  centers: EmergencyEntity[];
  requests: HelpRequest[];
  visibleTypes: Set<EntityType>;
  reports: ReportEntry[];
  focusCoords?: FocusTarget | null;
  onMarkerSelect?: (center: EmergencyEntity) => void;
  onRequestSelect?: (request: HelpRequest) => void;
}

// ---------------------------------------------------------------------------
// Inline SVG strings for each Lucide icon — used inside Leaflet DivIcon HTML
// These match the Lucide v1.21 icon paths (stroke="white" for contrast on
// colored marker backgrounds).
// ---------------------------------------------------------------------------
const ENTITY_SVG_ICONS: Record<EntityType, string> = {
  [EntityType.Shelter]: `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 12h4"/><path d="M10 8h4"/><path d="M14 21v-3a2 2 0 0 0-4 0v3"/><path d="M6 10H4a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-2"/><path d="M6 21V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v16"/></svg>`,
  [EntityType.Hospital]: `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 7v4"/><path d="M14 21v-3a2 2 0 0 0-4 0v3"/><path d="M14 9h-4"/><path d="M18 11h2a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-9a2 2 0 0 1 2-2h2"/><path d="M18 21V5a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v16"/></svg>`,
  [EntityType.Acopio]: `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 21.73a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73z"/><path d="M12 22V12"/><polyline points="3.29 7 12 12 20.71 7"/><path d="m7.5 4.27 9 5.15"/></svg>`,
  [EntityType.Rescue]: `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4"/><path d="M12 17h.01"/></svg>`,
  [EntityType.Food]: `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m16 2-2.3 2.3a3 3 0 0 0 0 4.2l1.8 1.8a3 3 0 0 0 4.2 0L22 8"/><path d="M15 15 3.3 3.3a4.2 4.2 0 0 0 0 6l7.3 7.3c.7.7 2 .7 2.8 0L15 15Zm0 0 7 7"/><path d="m2.1 21.8 6.4-6.3"/><path d="m19 5-7 7"/></svg>`,
  [EntityType.Water]: `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22a7 7 0 0 0 7-7c0-2-1-3.9-3-5.5s-3.5-4-4-6.5c-.5 2.5-2 4.9-4 6.5C6 11.1 5 13 5 15a7 7 0 0 0 7 7z"/></svg>`,
  [EntityType.Meds]: `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m10.5 20.5 10-10a4.95 4.95 0 1 0-7-7l-10 10a4.95 4.95 0 1 0 7 7Z"/><path d="m8.5 8.5 7 7"/></svg>`,
  [EntityType.Personnel]: `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>`,
  [EntityType.Vehicle]: `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2"/><path d="M15 18H9"/><path d="M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.624l-3.48-4.35A1 1 0 0 0 17.52 8H14"/><circle cx="17" cy="18" r="2"/><circle cx="7" cy="18" r="2"/></svg>`,
};

/**
 * Build a Leaflet DivIcon for the given entity type.
 * Circle marker: 36x36px with entity color, white border, centered Lucide icon.
 * Rescue markers get a red glow via box-shadow.
 */
/** Check if an entity has a pending report. */
function hasPendingReport(reports: ReportEntry[], targetId: string): boolean {
  return reports.some((r) => r.targetId === targetId && r.status === "pending");
}

/** Add a single center marker to the layer group, with click handler. */
function addCenterMarker(
  center: EmergencyEntity,
  markers: L.LayerGroup,
  visibleTypes: Set<EntityType>,
  reports: ReportEntry[],
  onMarkerSelect?: (center: EmergencyEntity) => void,
): void {
  if (!visibleTypes.has(center.type)) return;
  const config = ENTITY_CONFIGS[center.type];
  if (!config) return;

  const reported = hasPendingReport(reports, center.id);

  const marker = L.marker([center.lat, center.lng], {
    icon: createMarkerIcon(center.type, config, reported),
    zIndexOffset: center.type === EntityType.Rescue ? 1000 : 0,
  });

  marker.bindTooltip(center.name, {
    direction: "top",
    offset: L.point(0, -18),
    className: "map-tooltip",
  });

  if (onMarkerSelect) {
    marker.on("click", () => {
      onMarkerSelect(center);
    });
  }

  markers.addLayer(marker);
}

/** Add a single request marker to the layer group, with click handler. */
function addRequestMarker(
  req: HelpRequest,
  markers: L.LayerGroup,
  visibleTypes: Set<EntityType>,
  reports: ReportEntry[],
  onRequestSelect?: (request: HelpRequest) => void,
): void {
  if (!visibleTypes.has(req.type)) return;
  const config = ENTITY_CONFIGS[req.type];
  if (!config) return;

  const reported = hasPendingReport(reports, req.id);
  const marker = L.marker([req.lat, req.lng], {
    icon: createMarkerIcon(req.type, config, reported),
    zIndexOffset: req.type === EntityType.Rescue ? 1000 : 0,
  });

  marker.bindTooltip(req.title, {
    direction: "top",
    offset: L.point(0, -18),
    className: "map-tooltip",
  });

  if (onRequestSelect) {
    marker.on("click", () => {
      onRequestSelect(req);
    });
  }

  markers.addLayer(marker);
}

function createMarkerIcon(
  type: EntityType,
  config: EntityConfig,
  hasReport?: boolean,
): L.DivIcon {
  const isRescue = type === EntityType.Rescue;
  const warningBadge = hasReport
    ? `<span style="
        position:absolute;top:-6px;right:-6px;
        width:18px;height:18px;
        border-radius:50%;
        background:#ef4444;
        border:2px solid white;
        display:flex;align-items:center;justify-content:center;
        font-size:10px;line-height:1;
      ">⚠️</span>`
    : "";
  return L.divIcon({
    className: "",
    html: `<div style="
          position:relative;
          width:36px;height:36px;
          border-radius:50%;
          background:${config.color};
          border:2px solid white;
          display:flex;align-items:center;justify-content:center;
          ${isRescue ? "box-shadow:0 0 12px rgba(239,68,68,0.8);" : ""}
        ">${ENTITY_SVG_ICONS[type]}${warningBadge}</div>`,
    iconSize: [36, 36],
    iconAnchor: [18, 18],
  });
}

export default function MapView({
  centers,
  requests,
  visibleTypes,
  reports,
  focusCoords,
  onMarkerSelect,
  onRequestSelect,
}: MapViewProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markersRef = useRef<L.LayerGroup | null>(null);

  // Initialize map once
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    let initialLocation: LatLngTuple = [10.50611, -66.91444];

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude: lat, longitude: lng } = pos.coords;
        initialLocation = [lat, lng];
      },
      (err) => {
        // const msg =
        //   err.code === 1
        //     ? "Permiso denegado. Podés seleccionar la ubicación en el mapa."
        //     : err.code === 2
        //       ? "No se pudo determinar la ubicación. Seleccioná en el mapa."
        //       : "La solicitud de ubicación expiró. Seleccioná en el mapa.";
        // setError(msg);
        // setGettingLocation(false);
      },
      { enableHighAccuracy: false, timeout: 30000, maximumAge: 5000 },
    );

    const map = L.map(containerRef.current, {
      center: initialLocation,
      zoom: 14,
      zoomControl: true,
      attributionControl: true,
    });

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    }).addTo(map);

    mapRef.current = map;
    markersRef.current = L.layerGroup().addTo(map);

    return () => {
      map.remove();
      mapRef.current = null;
      markersRef.current = null;
    };
  }, []);

  // Update markers when data or visibility changes
  useEffect(() => {
    const markers = markersRef.current;
    if (!markers) return;

    markers.clearLayers();

    for (const center of centers) {
      addCenterMarker(center, markers, visibleTypes, reports, onMarkerSelect);
    }

    for (const req of requests) {
      addRequestMarker(req, markers, visibleTypes, reports, onRequestSelect);
    }
  }, [
    centers,
    requests,
    visibleTypes,
    reports,
    onMarkerSelect,
    onRequestSelect,
  ]);

  /**
   * Reacciona a focusCoords: mueve el mapa cuando el usuario selecciona
   * un lugar desde el buscador global o la lista de suministros.
   *
   * Dos modos:
   * 1. Si focusCoords tiene bounds → fitBounds() para mostrar el área
   *    (ej: búsqueda de "Caracas" → muestra el Área Metropolitana)
   * 2. Si no tiene bounds → flyTo() con zoom 14 (ej: selección de un
   *    centro desde la lista de suministros)
   */
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !focusCoords) return;

    if (focusCoords.bounds) {
      // Tiene área definida → ajusta zoom para que entre completa
      const [south, north, west, east] = focusCoords.bounds;
      map.fitBounds(L.latLngBounds([south, west], [north, east]), {
        padding: [48, 48],
      });
    } else {
      // Solo coordenadas → vuela al punto con zoom 14
      map.flyTo([focusCoords.lat, focusCoords.lng], 14, { duration: 0.8 });
    }
  }, [focusCoords]);

  return <div ref={containerRef} className="absolute inset-0 z-1" />;
}
