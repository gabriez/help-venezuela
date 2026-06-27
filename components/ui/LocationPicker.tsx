"use client";

import { useEffect, useRef, useState } from "react";
import L from "leaflet";
import { MapPin, Crosshair } from "lucide-react";
import "leaflet/dist/leaflet.css";

interface LocationPickerProps {
	value: { lat: number; lng: number } | null;
	onChange: (coords: { lat: number; lng: number }) => void;
}

/** Inner map component — split out so the parent can be client-only. */
function MiniMap({
	value,
	onChange,
}: {
	value: { lat: number; lng: number } | null;
	onChange: (coords: { lat: number; lng: number }) => void;
}) {
	const containerRef = useRef<HTMLDivElement>(null);
	const mapRef = useRef<L.Map | null>(null);
	const markerRef = useRef<L.Marker | null>(null);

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
		map.setView([value.lat, value.lng], 13);
	}, [value?.lat, value?.lng]);

	return (
		<div
			ref={containerRef}
			className="w-full rounded-lg overflow-hidden"
			style={{ height: 220 }}
		/>
	);
}

export default function LocationPicker({
	value,
	onChange,
}: LocationPickerProps) {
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
				setError(
					err.code === 1
						? "Permiso denegado. Podés seleccionar la ubicación en el mapa."
						: "No se pudo obtener la ubicación. Seleccioná en el mapa.",
				);
				setGettingLocation(false);
			},
			{ enableHighAccuracy: true, timeout: 10000 },
		);
	};

	return (
		<div className="space-y-2">
			<label className="block font-sans text-sm font-semibold text-on-surface">
				Ubicación <span className="text-error">*</span>
			</label>

			{/* Mini map */}
			<MiniMap value={value} onChange={onChange} />

			{/* GPS button */}
			<button
				type="button"
				onClick={handleGetCurrentLocation}
				disabled={gettingLocation}
				className="flex items-center justify-center gap-2 w-full h-12 rounded-lg bg-primary text-on-primary font-semibold text-sm hover:bg-primary/90 disabled:opacity-50"
			>
				<Crosshair size={18} />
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
