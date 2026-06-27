"use client";

import L from "leaflet";
import { useEffect, useRef } from "react";
import "leaflet/dist/leaflet.css";
import { ENTITY_CONFIGS } from "@/lib/constants";
import type { EmergencyEntity, EntityConfig, HelpRequest } from "@/types";
import { EntityType } from "@/types";

interface MapViewProps {
	centers: EmergencyEntity[];
	requests: HelpRequest[];
	visibleTypes: Set<EntityType>;
	onMarkerSelect?: (center: EmergencyEntity) => void;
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
};

/**
 * Build a Leaflet DivIcon for the given entity type.
 * Circle marker: 36x36px with entity color, white border, centered Lucide icon.
 * Rescue markers get a red glow via box-shadow.
 */
/** Add a single center marker to the layer group, with click handler. */
function addCenterMarker(
  center: EmergencyEntity,
  markers: L.LayerGroup,
  visibleTypes: Set<EntityType>,
  onMarkerSelect?: (center: EmergencyEntity) => void,
): void {
  if (!visibleTypes.has(center.type)) return;
  const config = ENTITY_CONFIGS[center.type];
  if (!config) return;

  const marker = L.marker([center.lat, center.lng], {
    icon: createMarkerIcon(center.type, config),
    zIndexOffset: center.type === EntityType.Rescue ? 1000 : 0,
  });

  marker.bindTooltip(center.name, {
    direction: "top",
    offset: L.point(0, -18),
    className: "map-tooltip",
  });

  if (onMarkerSelect) {
    marker.on("click", function () {
      onMarkerSelect(center);
    });
  }

  markers.addLayer(marker);
}

function createMarkerIcon(type: EntityType, config: EntityConfig): L.DivIcon {
	const isRescue = type === EntityType.Rescue;
	return L.divIcon({
		className: "", // clear Leaflet default classes
		html: `<div style="
      width:36px;height:36px;
      border-radius:50%;
      background:${config.color};
      border:2px solid white;
      display:flex;align-items:center;justify-content:center;
      ${isRescue ? "box-shadow:0 0 12px rgba(239,68,68,0.8);" : ""}
    ">${ENTITY_SVG_ICONS[type]}</div>`,
		iconSize: [36, 36],
		iconAnchor: [18, 18],
	});
}

export default function MapView({
	centers,
	requests,
	visibleTypes,
	onMarkerSelect,
}: MapViewProps) {
	const containerRef = useRef<HTMLDivElement>(null);
	const mapRef = useRef<L.Map | null>(null);
	const markersRef = useRef<L.LayerGroup | null>(null);

	// Initialize map once
	useEffect(() => {
		if (!containerRef.current || mapRef.current) return;

		const map = L.map(containerRef.current, {
			center: [9.5, -66.5],
			zoom: 6,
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

		const addMarker = (
			lat: number,
			lng: number,
			type: EntityType,
			label: string,
		) => {
			if (!visibleTypes.has(type)) return;

			const config = ENTITY_CONFIGS[type];
			if (!config) return;

			const marker = L.marker([lat, lng], {
				icon: createMarkerIcon(type, config),
				zIndexOffset: type === EntityType.Rescue ? 1000 : 0,
			});

			marker.bindTooltip(label, {
				direction: "top",
				offset: L.point(0, -18),
				className: "map-tooltip",
			});

			markers.addLayer(marker);
		};

		for (const center of centers) {
			addCenterMarker(center, markers, visibleTypes, onMarkerSelect);
		}

		for (const req of requests) {
			addMarker(req.lat, req.lng, req.type, req.title);
		}
	}, [centers, requests, visibleTypes]);

	return <div ref={containerRef} className="absolute inset-0 z-1" />;
}
