'use client';

import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import type { EmergencyEntity, HelpRequest } from '@/lib/types';
import { ENTITY_CONFIGS } from '@/lib/constants';

interface MapViewProps {
  centers: EmergencyEntity[];
  requests: HelpRequest[];
  visibleTypes: Set<string>;
}

export default function MapView({ centers, requests, visibleTypes }: MapViewProps) {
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

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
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
      color: string,
      type: string,
      label: string,
    ) => {
      if (!visibleTypes.has(type)) return;

      const marker = L.circleMarker([lat, lng], {
        radius: 12,
        fillColor: color,
        fillOpacity: 1,
        weight: 2,
        color: '#ffffff',
        opacity: 1,
      });

      marker.bindTooltip(label, {
        direction: 'top',
        offset: L.point(0, -14),
        className: 'map-tooltip',
      });

      markers.addLayer(marker);
    };

    for (const center of centers) {
      const config = ENTITY_CONFIGS[center.type];
      if (config) {
        addMarker(
          center.location.lat,
          center.location.lng,
          config.color,
          center.type,
          center.name,
        );
      }
    }

    for (const req of requests) {
      // Only show active requests on the map
      if (req.status !== 'active') continue;
      const config = ENTITY_CONFIGS[req.type];
      if (config) {
        addMarker(
          req.location.lat,
          req.location.lng,
          config.color,
          req.type,
          req.title,
        );
      }
    }
  }, [centers, requests, visibleTypes]);

  return <div ref={containerRef} className="absolute inset-0" />;
}
