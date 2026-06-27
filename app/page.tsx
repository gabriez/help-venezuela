"use client";

import { useState, useMemo } from "react";
import dynamic from "next/dynamic";
import Header from "@/components/layout/Header";
import BottomBar from "@/components/layout/BottomBar";
import ResourceFilter from "@/components/filters/ResourceFilter";
import Fab from "@/components/ui/FAB";
import CenterSheet from "@/components/center/CenterSheet";
import CenterForm from "@/components/center/CenterForm";
import { EntityType } from "@/types";
import type { EmergencyEntity } from "@/types";
import { useCenters } from "@/hooks/useCenters";
import { useHelpRequests } from "@/hooks/useHelpRequests";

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
  const [visibleTypes, setVisibleTypes] = useState<Set<EntityType>>(
    new Set(ALL_TYPES),
  );
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [selectedCenter, setSelectedCenter] = useState<EmergencyEntity | null>(
    null,
  );
  const [formOpen, setFormOpen] = useState(false);

  const { centers, publishCenter } = useCenters();
  const { requests } = useHelpRequests();

  console.log(centers);

  const handleSubmitCenter = (center: EmergencyEntity) => {
    publishCenter(center);
    setFormOpen(false);
  };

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
    () => requests.filter((r) => visibleTypes.has(r.type)).length,
    [requests, visibleTypes],
  );

  return (
    <div className="h-screen flex flex-col bg-surface overflow-hidden">
      <Header onMenuToggle={() => setSidebarOpen((prev) => !prev)} />

      <div className="flex-1 flex overflow-hidden">
        {/* Sidebar — left side */}
        {/* Desktop: always visible, 320px, right border separator */}
        {/* Mobile: hidden by default, overlay from left when open */}
        <aside
          className={`
            fixed inset-y-0 left-0 z-50 w-[320px] md:w-[380px] shrink-0
            bg-surface/95  backdrop-blur-xl
            border-r border-outline-variant
            ${sidebarOpen ? "block" : "hidden"}
            transition-all duration-0
          `}
        >
          <ResourceFilter
            visibleTypes={visibleTypes}
            onToggle={toggleType}
            onClose={() => setSidebarOpen(false)}
          />
        </aside>

        {/* Sidebar backdrop — mobile only (desktop sidebar is in-flow) */}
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
        />
      )}

      <CenterForm
        open={formOpen}
        onClose={() => setFormOpen(false)}
        onSubmit={handleSubmitCenter}
      />

      <BottomBar centerCount={centerCount} requestCount={requestCount} />
      <Fab onClick={() => setFormOpen(true)} />
    </div>
  );
}
