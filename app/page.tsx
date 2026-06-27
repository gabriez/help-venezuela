"use client";

import { useState, useMemo, useCallback, useEffect } from "react";
import dynamic from "next/dynamic";
import Header from "@/components/layout/Header";
import BottomBar from "@/components/layout/BottomBar";
import ResourceFilter from "@/components/filters/ResourceFilter";
import Fab from "@/components/ui/FAB";
import CenterSheet from "@/components/center/CenterSheet";
import CenterForm from "@/components/center/CenterForm";
import SupplyList from "@/components/center/SupplyList";
import HelpRequestForm from "@/components/request/HelpRequestForm";
import { EntityType } from "@/types";
import type { EmergencyEntity, HelpRequest, ResourceItem } from "@/types";
import { useApp } from "@/lib/AppContext";

const MapView = dynamic(() => import("@/components/map/MapView"), {
  ssr: false,
  loading: () => (
    <div className="flex-1 flex items-center justify-center bg-surface">
      <span className="text-on-surface-variant font-sans text-base">
        Cargando mapa...
      </span>
    </div>
  ),
});

const ALL_TYPES: EntityType[] = [
  EntityType.Shelter,
  EntityType.Hospital,
  EntityType.Acopio,
  EntityType.Rescue,
  EntityType.Food,
  EntityType.Water,
  EntityType.Meds,
];

export default function HomePage() {
  const { centers, requests, addCenter, addRequest, updateResources } =
    useApp();

  const [visibleTypes, setVisibleTypes] = useState<Set<EntityType>>(
    new Set(ALL_TYPES),
  );
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [selectedCenter, setSelectedCenter] = useState<EmergencyEntity | null>(
    null,
  );
  const [formOpen, setFormOpen] = useState(false);
  const [helpRequestFormOpen, setHelpRequestFormOpen] = useState(false);
  const [supplyListOpen, setSupplyListOpen] = useState(false);
  const [now, setNow] = useState(Date.now);

  // Refresh the clock every minute so 24h expiry is accurate
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 60000);
    return () => clearInterval(id);
  }, []);

  const handleSubmitCenter = useCallback(
    (center: EmergencyEntity) => {
      addCenter(center);
      setFormOpen(false);
    },
    [addCenter],
  );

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

  const toggleType = (type: EntityType) => {
    setVisibleTypes((prev) => {
      const next = new Set(prev);
      if (next.has(type)) {
        next.delete(type);
      } else {
        next.add(type);
      }
      return next;
    });
  };

  const centerCount = useMemo(
    () => centers.filter((c) => visibleTypes.has(c.type)).length,
    [centers, visibleTypes],
  );

  const requestCount = useMemo(
    () =>
      requests.filter((r) => {
        const age = now - new Date(r.timestamp).getTime();
        return age < 24 * 60 * 60 * 1000 && visibleTypes.has(r.type);
      }).length,
    [requests, visibleTypes, now],
  );

  return (
    <div className="h-dvh flex flex-col bg-surface overflow-hidden">
      <Header
        onMenuToggle={() => setSidebarOpen((prev) => !prev)}
        onSupplyListToggle={() => setSupplyListOpen((prev) => !prev)}
      />

      <div className="flex-1 flex overflow-hidden">
        {/* Sidebar — left side */}
        <aside
          className={`
            fixed inset-y-0 left-0 z-50 w-[320px] md:w-[380px] shrink-0
            bg-surface/95 backdrop-blur-xl
            border-r border-outline-variant
            ${sidebarOpen ? "block" : "hidden"}
          `}
        >
          <ResourceFilter
            visibleTypes={visibleTypes}
            onToggle={toggleType}
            onClose={() => setSidebarOpen(false)}
          />
        </aside>

        {/* Sidebar backdrop — mobile only */}
        {sidebarOpen && (
          <div
            className="md:!hidden fixed inset-0 z-40 bg-black/50"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        {/* Map area */}
        <div className="flex-1 relative">
          <MapView
            centers={centers}
            requests={requests}
            visibleTypes={visibleTypes}
            onMarkerSelect={(center: EmergencyEntity) =>
              setSelectedCenter(center)
            }
          />
        </div>
      </div>

      {selectedCenter && (
        <CenterSheet
          center={selectedCenter}
          onClose={() => setSelectedCenter(null)}
          onUpdateResources={handleUpdateResources}
        />
      )}

      <CenterForm
        open={formOpen}
        onClose={() => setFormOpen(false)}
        onSubmit={handleSubmitCenter}
      />

      <HelpRequestForm
        open={helpRequestFormOpen}
        onClose={() => setHelpRequestFormOpen(false)}
        onSubmit={handleSubmitRequest}
      />

      <SupplyList
        open={supplyListOpen}
        centers={centers}
        onClose={() => setSupplyListOpen(false)}
      />

      <BottomBar centerCount={centerCount} requestCount={requestCount} />
      <Fab
        onCenterClick={() => setFormOpen(true)}
        onRequestClick={() => setHelpRequestFormOpen(true)}
      />
    </div>
  );
}
