"use client";

import L from "leaflet";
import { Crosshair, MapPin, Target } from "lucide-react";
import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from "react";
import "leaflet/dist/leaflet.css";

interface LocationPickerProps {
  value: { lat: number; lng: number } | null;
  onChange: (coords: { lat: number; lng: number }) => void;
}

export interface MiniMapHandle {
  getCenter: () => { lat: number; lng: number } | null;
}

/** Inner map component — split out so the parent can be client-only. */
const MiniMap = forwardRef<
  MiniMapHandle,
  {
    value: { lat: number; lng: number } | null;
    onChange: (coords: { lat: number; lng: number }) => void;
  }
>(function MiniMap({ value, onChange }, ref) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markerRef = useRef<L.Marker | null>(null);

  useImperativeHandle(ref, () => ({
    getCenter: () => {
      const map = mapRef.current;
      if (!map) return null;
      const c = map.getCenter();
      return { lat: c.lat, lng: c.lng };
    },
  }));

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center: [9.5, -66.5],
      zoom: 6,
      zoomControl: true,
      attributionControl: false,
    });

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "&copy; OpenStreetMap",
    }).addTo(map);

    map.on("click", (e: L.LeafletMouseEvent) => {
      const { lat, lng } = e.latlng;
      if (markerRef.current) {
        markerRef.current.setLatLng([lat, lng]);
      } else {
        markerRef.current = L.marker([lat, lng]).addTo(map);
      }
      onChange({ lat, lng });
    });

    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
      markerRef.current = null;
    };
  }, []);

  // Update marker when value changes from GPS
  useEffect(() => {
    const map = mapRef.current;
    if (!value || !map) return;

    if (markerRef.current) {
      markerRef.current.setLatLng([value.lat, value.lng]);
    } else {
      markerRef.current = L.marker([value.lat, value.lng]).addTo(map);
    }
    map.setView([value.lat, value.lng]);
  }, [value?.lat, value?.lng]);

  return (
    <div
      className="relative w-full rounded-lg overflow-hidden"
      style={{ height: 180 }}
    >
      {/* Leaflet container */}
      <div ref={containerRef} className="w-full h-full" />

      {/* Crosshair overlay — centered, pointer-events: none so clicks pass through */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-[1000]">
        <svg
          width="36"
          height="36"
          viewBox="0 0 36 36"
          fill="none"
          className="drop-shadow-md"
          style={{ filter: "drop-shadow(0 1px 2px rgba(0,0,0,0.5))" }}
        >
          {/* Outer circle */}
          <circle
            cx="18"
            cy="18"
            r="14"
            stroke="#e74c3c"
            strokeWidth="2"
            fill="rgba(231,76,60,0.12)"
          />
          {/* Center dot */}
          <circle cx="18" cy="18" r="2" fill="#e74c3c" />
          {/* Crosshair lines */}
          <line
            x1="18"
            y1="2"
            x2="18"
            y2="8"
            stroke="#e74c3c"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <line
            x1="18"
            y1="28"
            x2="18"
            y2="34"
            stroke="#e74c3c"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <line
            x1="2"
            y1="18"
            x2="8"
            y2="18"
            stroke="#e74c3c"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <line
            x1="28"
            y1="18"
            x2="34"
            y2="18"
            stroke="#e74c3c"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
      </div>
    </div>
  );
});

export default function LocationPicker({
  value,
  onChange,
}: LocationPickerProps) {
  const miniMapRef = useRef<MiniMapHandle>(null);
  const [gettingLocation, setGettingLocation] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGetCurrentLocation = () => {
    if (!navigator.geolocation) {
      setError("Tu dispositivo no soporta geolocalización.");
      return;
    }

    setGettingLocation(true);
    setError(null);

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        onChange({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setGettingLocation(false);
      },
      (err) => {
        const msg =
          err.code === 1
            ? "Permiso denegado. Podés seleccionar la ubicación en el mapa."
            : err.code === 2
              ? "No se pudo determinar la ubicación. Seleccioná en el mapa."
              : "La solicitud de ubicación expiró. Seleccioná en el mapa.";
        setError(msg);
        setGettingLocation(false);
      },
      { enableHighAccuracy: false, timeout: 30000, maximumAge: 5000 },
    );
  };

  const handleUsePointer = () => {
    const center = miniMapRef.current?.getCenter();
    if (center) {
      onChange(center);
    }
  };

  return (
    <div className="space-y-2">
      <label className="block font-sans text-sm font-semibold text-on-surface">
        Ubicación <span className="text-error">*</span>
      </label>

      {/* Mini map with crosshair */}
      <div className="text-xs text-center text-on-surface-variant mb-1">
        Arrastrá el mapa para centrar el puntero y apretá el botón para fijar
      </div>
      <MiniMap ref={miniMapRef} value={value} onChange={onChange} />

      {/* Pointer capture button */}
      <button
        type="button"
        onClick={handleUsePointer}
        className="flex items-center justify-center gap-2 w-full h-10 md:h-12 rounded-lg bg-secondary text-on-secondary font-semibold text-sm hover:bg-secondary/90"
      >
        <Target size={16} />
        Tomar ubicación del puntero
      </button>

      {/* GPS button */}
      <button
        type="button"
        onClick={handleGetCurrentLocation}
        disabled={gettingLocation}
        className="flex items-center justify-center gap-2 w-full h-10 md:h-12 rounded-lg bg-primary text-on-primary font-semibold text-sm hover:bg-primary/90 disabled:opacity-50"
      >
        <Crosshair size={16} />
        {gettingLocation ? "Obteniendo ubicación..." : "Usar mi ubicación"}
      </button>

      {/* Coordinates display */}
      {value && (
        <div className="flex items-center gap-2 px-3 py-2 rounded-md bg-surface-container text-sm text-on-surface-variant font-mono">
          <MapPin size={14} />
          <span>
            {value.lat.toFixed(4)}, {value.lng.toFixed(4)}
          </span>
        </div>
      )}

      {/* Error message */}
      {error && <p className="text-xs text-error">{error}</p>}
    </div>
  );
}
