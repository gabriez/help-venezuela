"use client";

import L from "leaflet";
import { Crosshair, MapPin, Target } from "lucide-react";
import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from "react";
import "leaflet/dist/leaflet.css";
import type { GeocodeResult } from "@/lib/geocode";
import LocationSearch from "./LocationSearch";

interface LocationPickerProps {
  value: { lat: number; lng: number } | null;
  onChange: (coords: { lat: number; lng: number }) => void;
  /** Optional: called when the user selects a location from search or reverse-geocodes */
  onAddressFound?: (address: string) => void;
}

/**
 * Handle imperativo para controlar el MiniMap desde el padre (LocationPicker).
 *
 * En React, "imperativo" significa que el padre LLAMA a estos métodos
 * directamente (miniMapRef.current.panTo(...)) en vez de pasar props.
 * Usamos forwardRef + useImperativeHandle para esto.
 *
 * Con estos métodos el LocationPicker puede:
 * - panTo: mover la cámara a un punto con zoom controlado
 * - fitBounds: ajustar el zoom para que se vea un área completa
 * - getCenter: leer dónde está centrado el mapa actualmente
 */
export interface MiniMapHandle {
  /** Devuelve el centro actual del mapa ({lat, lng}) */
  getCenter: () => { lat: number; lng: number } | null;
  /**
   * Mueve la cámara a (lat, lng) con zoom opcional.
   * Usa flyTo() de Leaflet que hace una animación suave tipo "vuelo".
   * Si no pasás zoom, usa 14 por defecto (nivel ciudad).
   */
  panTo: (lat: number, lng: number, zoom?: number) => void;
  /**
   * Ajusta el zoom y centro para que el rectángulo [south, north, west, east]
   * se vea completo en el mapa, con padding de 48px para no quedar pegado al borde.
   * Ideal para cuando seleccionás un lugar de la búsqueda y querés ver su área.
   */
  fitBounds: (bounds: [number, number, number, number]) => void;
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

  /**
   * Exponemos métodos al padre via useImperativeHandle.
   *
   * Cada método:
   * 1. Primero checkea si el mapa existe (puede ser null si no se montó)
   * 2. Delega a la API nativa de Leaflet
   * 3. No causa re-renders porque no toca estado de React
   */
  useImperativeHandle(ref, () => ({
    getCenter: () => {
      const map = mapRef.current;
      if (!map) return null;
      const c = map.getCenter();
      return { lat: c.lat, lng: c.lng };
    },

    /**
     * panTo: mueve el mapa a una posición con animación suave.
     *
     * Parámetros:
     * - lat, lng: coordenadas destino
     * - zoom: nivel de zoom (1-18). 14 es el default porque muestra
     *   una ciudad/vecindario, que es el nivel útil para la app.
     *
     * flyTo() vs setView():
     * - setView(): salta instantáneo, sin animación
     * - flyTo(): anima el desplazamiento con curva de zoom (como un
     *   avión que despega, viaja y aterriza). Más profesional.
     *
     * duration: 0.5 segundos — suficiente para sentir la transición
     * sin ser molesto en una app de emergencia.
     */
    panTo: (lat: number, lng: number, zoom?: number) => {
      const map = mapRef.current;
      if (!map) return;
      map.flyTo([lat, lng], zoom ?? 14, { duration: 0.5 });
    },

    /**
     * fitBounds: ajusta el mapa para que un área geográfica entre completa.
     *
     * Útil cuando el usuario busca "Caracas" y queremos mostrar toda
     * la ciudad, no solo un punto. Leaflet calcula automáticamente
     * el zoom necesario.
     *
     * bounds llega como [south, north, west, east] de Nominatim.
     * Lo convertimos a L.latLngBounds que Leaflet entiende como
     * un rectángulo con dos esquinas opuestas.
     *
     * padding: [48, 48] — 48px de margen interno para que el área
     * no quede pegada al borde del mapa.
     */
    fitBounds: (bounds: [number, number, number, number]) => {
      const map = mapRef.current;
      if (!map) return;
      const [south, north, west, east] = bounds;
      map.fitBounds(L.latLngBounds([south, west], [north, east]), {
        padding: [48, 48],
      });
    },
  }));

  /**
   * Efecto de montaje: se ejecuta UNA SOLA VEZ cuando el MiniMap
   * se renderiza por primera vez (deps = []).
   *
   * Si el formulario ya tiene coordenadas (ej: editando un centro
   * existente), usamos esas como centro inicial. Si no, mostramos
   * Venezuela entero (zoom 6).
   */
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const initialCenter: [number, number] = value
      ? [value.lat, value.lng]
      : [9.5, -66.5];
    const initialZoom = value ? 14 : 6;

    const map = L.map(containerRef.current, {
      center: initialCenter,
      zoom: initialZoom,
      zoomControl: true,
      attributionControl: false,
    });

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "&copy; OpenStreetMap",
    }).addTo(map);

    // Si hay valor inicial, mostrar el marcador desde el arranque
    if (value) {
      markerRef.current = L.marker([value.lat, value.lng]).addTo(map);
    }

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

  /**
   * Efecto de sincronización del marcador: solo actualiza la posición
   * visual del pin rojo en el mapa.
   *
   * NOTA: esto NO mueve la cámara. Si el usuario selecciona un lugar
   * de la búsqueda, el marcador se mueve, pero la cámara ya fue movida
   * antes por panTo() o fitBounds() en el callback. Separar estas
   * responsabilidades evita que el efecto pise el zoom calculado.
   *
   * Antes este efecto también llamaba map.setView(), lo que causaba
   * que al seleccionar un resultado de búsqueda, el mapa se centraba
   * SIEMPRE en el punto exacto, ignorando el boundingbox. Al sacarlo,
   * dejamos que los callbacks decidan cómo y cuándo mover la cámara.
   */
  useEffect(() => {
    const map = mapRef.current;
    if (!value || !map) return;

    if (markerRef.current) {
      markerRef.current.setLatLng([value.lat, value.lng]);
    } else {
      markerRef.current = L.marker([value.lat, value.lng]).addTo(map);
    }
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
  onAddressFound,
}: LocationPickerProps) {
  const miniMapRef = useRef<MiniMapHandle>(null);
  const [gettingLocation, setGettingLocation] = useState(false);
  const [error, setError] = useState<string | null>(null);

  /**
   * handleSearchSelect: cuando el usuario elige un resultado de la búsqueda.
   *
   * Flujo:
   * 1. onChange → actualiza el formulario padre con las coordenadas
   * 2. El efecto de value mueve el marcador a la nueva posición
   * 3. Si el resultado tiene boundingbox → fitBounds() muestra el área completa
   * 4. Si no tiene boundingbox → panTo() con zoom 14 (nivel ciudad/calle)
   *
   * La decisión entre fitBounds y panTo depende del tipo de resultado:
   * - "Caracas, Venezuela" → boundingbox enorme → fitBounds muestra el Área Metropolitana
   * - "Plaza Bolívar, Caracas" → boundingbox chico → fitBounds muestra la cuadra
   * - Resultado sin boundingbox → panTo zoom 14 (fallback seguro)
   */
  const handleSearchSelect = useCallback(
    (result: GeocodeResult) => {
      onChange({ lat: result.lat, lng: result.lng });

      if (result.boundingbox) {
        // Tiene área definida → ajustamos el mapa para que se vea completa
        miniMapRef.current?.fitBounds(result.boundingbox);
      } else {
        // Sin área → centramos con zoom 14 (default ciudad)
        miniMapRef.current?.panTo(result.lat, result.lng);
      }
    },
    [onChange],
  );

  /**
   * handleGetCurrentLocation: obtiene la ubicación GPS del dispositivo.
   *
   * Además de setear las coordenadas como antes, ahora también mueve
   * la cámara a esa ubicación con zoom 15 (más cerca que 14 porque
   * el GPS es preciso — sabemos exactamente dónde está la persona).
   *
   * enableHighAccuracy: false — usamos GPS normal, no el de alta
   * precisión que consume más batería.
   * timeout: 30s — tiempo máximo para obtener la ubicación.
   * maximumAge: 5s — aceptamos caché de hasta 5 segundos.
   */
  const handleGetCurrentLocation = () => {
    if (!navigator.geolocation) {
      setError("Tu dispositivo no soporta geolocalización.");
      return;
    }

    setGettingLocation(true);
    setError(null);

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude: lat, longitude: lng } = pos.coords;
        onChange({ lat, lng });
        // Zoom 15 porque GPS es preciso — muestra la manzana exacta
        miniMapRef.current?.panTo(lat, lng, 15);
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

      {/* Search — geocoding via Nominatim */}
      <LocationSearch
        onSelect={handleSearchSelect}
        onAddressFound={onAddressFound}
        placeholder="Buscar ciudad, centro, referencia…"
      />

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
