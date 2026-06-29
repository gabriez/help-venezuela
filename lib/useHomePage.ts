"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useApp } from "@/lib/AppContext";
import type { GeocodeResult } from "@/lib/geocode";
import type { EmergencyEntity, HelpRequest, ResourceItem } from "@/types";
import { EntityType } from "@/types";

const ALL_TYPES: readonly EntityType[] = [
  EntityType.Shelter,
  EntityType.Hospital,
  EntityType.Acopio,
  EntityType.Rescue,
  EntityType.Food,
  EntityType.Water,
  EntityType.Meds,
  EntityType.Personnel,
  EntityType.Vehicle,
];

export function useHomePage() {
  const {
    centers,
    requests,
    reports,
    addCenter,
    updateCenter,
    addRequest,
    addReport,
    updateResources,
  } = useApp();

  // ── Filters ──────────────────────────────────────────────────
  const [visibleTypes, setVisibleTypes] = useState<Set<EntityType>>(
    new Set(ALL_TYPES),
  );

  const toggleType = useCallback((type: EntityType) => {
    setVisibleTypes((prev) => {
      const next = new Set(prev);
      if (next.has(type)) next.delete(type);
      else next.add(type);
      return next;
    });
  }, []);

  // ── Panels ───────────────────────────────────────────────────
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [selectedCenterId, setSelectedCenterId] = useState<string | null>(null);
  const selectedCenter = useMemo(
    () =>
      selectedCenterId
        ? (centers.find((c) => c.id === selectedCenterId) ?? null)
        : null,
    [centers, selectedCenterId],
  );
  const [selectedRequestId, setSelectedRequestId] = useState<string | null>(
    null,
  );
  const selectedRequest = useMemo(
    () =>
      selectedRequestId
        ? (requests.find((r) => r.id === selectedRequestId) ?? null)
        : null,
    [requests, selectedRequestId],
  );
  const [formOpen, setFormOpen] = useState(false);
  const [editingCenter, setEditingCenter] = useState<EmergencyEntity | null>(
    null,
  );
  const [helpRequestFormOpen, setHelpRequestFormOpen] = useState(false);
  const [donationsOpen, setDonationsOpen] = useState(false);
  const [supplyListOpen, setSupplyListOpen] = useState(false);

  // ── Handlers ─────────────────────────────────────────────────
  const handleSubmitCenter = useCallback(
    (center: EmergencyEntity) => {
      addCenter(center);
      setFormOpen(false);
    },
    [addCenter],
  );

  const handleEditCenter = useCallback((center: EmergencyEntity) => {
    setEditingCenter(center);
    setSelectedCenterId(null);
    setFormOpen(true);
  }, []);

  const handleSubmitEditCenter = useCallback(
    (center: EmergencyEntity) => {
      if (editingCenter) {
        updateCenter(center.id, center);
        setEditingCenter(null);
        setFormOpen(false);
      } else {
        addCenter(center);
        setFormOpen(false);
      }
    },
    [editingCenter, updateCenter, addCenter],
  );

  const handleCloseForm = useCallback(() => {
    setFormOpen(false);
    setEditingCenter(null);
  }, []);

  const handleUpdateResources = useCallback(
    (centerId: string, resources: ResourceItem[]) => {
      updateResources(centerId, resources);
    },
    [updateResources],
  );

  const handleSubmitRequest = useCallback(
    (request: HelpRequest) => {
      addRequest(request);
      setHelpRequestFormOpen(false);
    },
    [addRequest],
  );

  const handleMarkerSelect = useCallback(
    (center: EmergencyEntity) => setSelectedCenterId(center.id),
    [],
  );

  const handleRequestSelect = useCallback(
    (request: HelpRequest) => setSelectedRequestId(request.id),
    [],
  );

  // ── Map focus control (centers, flies, or fits to location) ──
  /**
   * focusCoords: cuando cambia, el MapView reacciona moviendo el mapa.
   * - lat/lng: siempre presente, coordenadas destino
   * - bounds: opcional. Si existe, MapView hace fitBounds() en vez de flyTo()
   *
   * Se usa desde:
   * - handleSearchGlobal — búsqueda por lugar (boundingbox opcional)
   * - handleSupplyListCenterSelect — click en un centro desde la lista de suministros
   */
  const [focusCoords, setFocusCoords] = useState<{
    lat: number;
    lng: number;
    bounds?: [number, number, number, number];
  } | null>(null);

  /**
   * handleSearchGlobal: cuando el usuario busca un lugar desde el panel
   * de filtros y selecciona un resultado.
   *
   * Si el resultado tiene boundingbox, lo pasamos para que MapView
   * haga fitBounds (muestra el área completa). Si no, solo las
   * coordenadas y el mapa hace flyTo con zoom 14.
   */
  const handleSearchGlobal = useCallback((result: GeocodeResult) => {
    setFocusCoords({
      lat: result.lat,
      lng: result.lng,
      bounds: result.boundingbox,
    });
  }, []);

  const handleSupplyListCenterSelect = useCallback(
    (center: EmergencyEntity) => {
      setSelectedCenterId(center.id);
      setFocusCoords({ lat: center.lat, lng: center.lng });
      setSupplyListOpen(false);
    },
    [],
  );

  // ── Computed ─────────────────────────────────────────────────
  const [now, setNow] = useState(Date.now);

  useEffect(() => {
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude: lat, longitude: lng } = pos.coords;
        setFocusCoords((prev) => ({
          ...prev,
          lat,
          lng,
        }));
      },
      (err) => {
        setFocusCoords((prev) => ({
          ...prev,
          lat: 10.50611,
          lng: -66.91444,
        }));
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

    const id = setInterval(() => setNow(Date.now()), 60000);
    return () => clearInterval(id);
  }, []);

  const centerCount = useMemo(
    () => centers.filter((c) => visibleTypes.has(c.type)).length,
    [centers, visibleTypes],
  );

  const activeRequests = useMemo(
    () =>
      requests.filter((r) => {
        const age = now - new Date(r.timestamp).getTime();
        return age < 24 * 60 * 60 * 1000 && visibleTypes.has(r.type);
      }),
    [requests, visibleTypes, now],
  );

  return {
    centers,
    allRequests: requests, // sin filtrar — para que el panel de filtros detecte todos los tipos
    requests: activeRequests, // filtrados — para mapa y display
    reports,
    visibleTypes,
    toggleType,
    sidebarOpen,
    setSidebarOpen,
    selectedCenter,
    selectedRequest,
    handleMarkerSelect,
    handleRequestSelect,
    closeSheet: () => {
      setSelectedCenterId(null);
      setFocusCoords(null);
    },
    closeRequestSheet: () => setSelectedRequestId(null),
    formOpen,
    setFormOpen,
    editingCenter,
    helpRequestFormOpen,
    setHelpRequestFormOpen,
    supplyListOpen,
    setSupplyListOpen,
    donationsOpen,
    setDonationsOpen,
    handleSubmitCenter,
    handleEditCenter,
    handleSubmitEditCenter,
    handleCloseForm,
    handleUpdateResources,
    handleSubmitRequest,
    addReport,
    focusCoords,
    handleSearchGlobal,
    handleSupplyListCenterSelect,
    centerCount,
    requestCount: activeRequests.length,
  };
}
