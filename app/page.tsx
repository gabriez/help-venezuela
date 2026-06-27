"use client";

import dynamic from "next/dynamic";
import { useEffect, useMemo, useState } from "react";
import CenterForm from "@/components/center/CenterForm";
import CenterSheet from "@/components/center/CenterSheet";
import SupplyList from "@/components/center/SupplyList";
import ResourceFilter from "@/components/filters/ResourceFilter";
import HelpButton from "@/components/help/HelpButton";
import { HelpProvider, useHelp } from "@/components/help/HelpContext";
import HelpOverlay from "@/components/help/HelpOverlay";
import BottomBar from "@/components/layout/BottomBar";
import Header from "@/components/layout/Header";
import HelpRequestForm from "@/components/request/HelpRequestForm";
import RequestSheet from "@/components/request/RequestSheet";
import Fab from "@/components/ui/FAB";
import { isTourDone, markTourDone } from "@/lib/storage";
import { useHomePage } from "@/lib/useHomePage";
import type { GeocodeResult } from "@/lib/geocode";
import type { EntityType } from "@/types";
import type { EmergencyEntity, HelpRequest } from "@/types/entity";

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

/* ─── Sidebar wrapper — auto-opens when the tour points at it ──── */
function SidebarWithTour({
  sidebarOpen,
  setSidebarOpen,
  visibleTypes,
  toggleType,
  centers,
  requests,
  onSearchSelect,
}: {
  sidebarOpen: boolean;
  setSidebarOpen: (v: boolean) => void;
  visibleTypes: Set<EntityType>;
  toggleType: (type: EntityType) => void;
  centers: EmergencyEntity[];
  requests: HelpRequest[];
  onSearchSelect?: (result: GeocodeResult) => void;
}) {
  const { currentTarget } = useHelp();
  const isForcedByTour = useMemo(
    () => currentTarget === "sidebar",
    [currentTarget],
  );
  const visible = useMemo(
    () => isForcedByTour || sidebarOpen,
    [isForcedByTour, sidebarOpen],
  );
  // const visible = ;
  console.log(currentTarget);

  return (
    <>
      <aside
        className={`
            fixed inset-y-0 left-0 z-50 w-[320px] md:w-[380px] shrink-0
            bg-surface/95 backdrop-blur-xl
            border-r border-outline-variant
            ${visible ? "block" : "hidden"}
          `}
        data-tour="sidebar"
      >
        <ResourceFilter
          visibleTypes={visibleTypes}
          onToggle={toggleType}
          onClose={() => setSidebarOpen(false)}
          centers={centers}
          requests={requests}
          onSearchSelect={onSearchSelect}
        />
      </aside>

      {/* Only show sidebar backdrop when NOT forced by the tour */}
      {sidebarOpen && !isForcedByTour && (
        <div
          className="md:!hidden fixed inset-0 z-40 bg-black/50"
          onClick={() => setSidebarOpen(false)}
        />
      )}
    </>
  );
}

/* ─── HomePage ─────────────────────────────────────────────────── */
export default function HomePage() {
  const {
    centers,
    requests,
    reports,
    visibleTypes,
    toggleType,
    sidebarOpen,
    setSidebarOpen,
    selectedCenter,
    selectedRequest,
    handleMarkerSelect,
    handleRequestSelect,
    closeSheet,
    closeRequestSheet,
    focusCoords,
    handleSupplyListCenterSelect,
    formOpen,
    setFormOpen,
    helpRequestFormOpen,
    setHelpRequestFormOpen,
    supplyListOpen,
    setSupplyListOpen,
    editingCenter,
    handleSubmitCenter,
    handleEditCenter,
    handleSubmitEditCenter,
    handleCloseForm,
    handleUpdateResources,
    handleSubmitRequest,
    handleSearchGlobal,
    centerCount,
    requestCount,
  } = useHomePage();

  // ── Help tour ──────────────────────────────────────────────────
  const [tourOpen, setTourOpen] = useState(false);

  useEffect(() => {
    if (!isTourDone()) setTourOpen(true);
  }, []);

  const handleCloseTour = () => {
    setTourOpen(false);
    markTourDone();
  };

  return (
    <HelpProvider>
      <div className="h-dvh flex flex-col bg-surface overflow-hidden">
        <Header
          onMenuToggle={() => setSidebarOpen((prev) => !prev)}
          onSupplyListToggle={() => setSupplyListOpen((prev) => !prev)}
        />

        <div className="flex-1 flex overflow-hidden">
          <SidebarWithTour
            sidebarOpen={sidebarOpen}
            setSidebarOpen={setSidebarOpen}
            visibleTypes={visibleTypes}
            toggleType={toggleType}
            centers={centers}
            requests={requests}
            onSearchSelect={handleSearchGlobal}
          />

          <div className="flex-1 relative" data-tour="map">
            <MapView
              centers={centers}
              requests={requests}
              visibleTypes={visibleTypes}
              reports={reports}
              focusCoords={focusCoords}
              onMarkerSelect={handleMarkerSelect}
              onRequestSelect={handleRequestSelect}
            />
          </div>
        </div>

        {selectedCenter && (
          <CenterSheet
            center={selectedCenter}
            onClose={closeSheet}
            onUpdateResources={handleUpdateResources}
            onEditCenter={handleEditCenter}
          />
        )}

        {selectedRequest && (
          <RequestSheet request={selectedRequest} onClose={closeRequestSheet} />
        )}

        <CenterForm
          open={formOpen}
          onClose={handleCloseForm}
          onSubmit={editingCenter ? handleSubmitEditCenter : handleSubmitCenter}
          initialCenter={editingCenter ?? undefined}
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
          onCenterSelect={handleSupplyListCenterSelect}
        />

        <BottomBar centerCount={centerCount} requestCount={requestCount} />
        <Fab
          onCenterClick={() => setFormOpen(true)}
          onRequestClick={() => setHelpRequestFormOpen(true)}
        />

        {/* Help tour button — always visible */}
        {/*<div className="fixed bottom-20 left-4 z-[250]">
          <HelpButton onClick={() => setTourOpen(true)} />
        </div>*/}

        {/* Help tour overlay */}
        {/*{tourOpen && <HelpOverlay onClose={handleCloseTour} />}*/}
      </div>
    </HelpProvider>
  );
}
