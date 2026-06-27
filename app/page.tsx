"use client";

import dynamic from "next/dynamic";
import Header from "@/components/layout/Header";
import BottomBar from "@/components/layout/BottomBar";
import ResourceFilter from "@/components/filters/ResourceFilter";
import Fab from "@/components/ui/FAB";
import CenterSheet from "@/components/center/CenterSheet";
import CenterForm from "@/components/center/CenterForm";
import SupplyList from "@/components/center/SupplyList";
import HelpRequestForm from "@/components/request/HelpRequestForm";
import RequestSheet from "@/components/request/RequestSheet";
import { useHomePage } from "@/lib/useHomePage";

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
    handleSubmitCenter,
    handleUpdateResources,
    handleSubmitRequest,
    centerCount,
    requestCount,
  } = useHomePage();

  return (
    <div className="h-dvh flex flex-col bg-surface overflow-hidden">
      <Header
        onMenuToggle={() => setSidebarOpen((prev) => !prev)}
        onSupplyListToggle={() => setSupplyListOpen((prev) => !prev)}
      />

      <div className="flex-1 flex overflow-hidden">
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

        {sidebarOpen && (
          <div
            className="md:!hidden fixed inset-0 z-40 bg-black/50"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        <div className="flex-1 relative">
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
        />
      )}

      {selectedRequest && (
        <RequestSheet request={selectedRequest} onClose={closeRequestSheet} />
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
			onCenterSelect={handleSupplyListCenterSelect}
			/>

      <BottomBar centerCount={centerCount} requestCount={requestCount} />
      <Fab
        onCenterClick={() => setFormOpen(true)}
        onRequestClick={() => setHelpRequestFormOpen(true)}
      />
    </div>
  );
}
