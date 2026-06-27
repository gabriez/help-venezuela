'use client';

import { useState, useMemo } from 'react';
import dynamic from 'next/dynamic';
import Header from '@/components/layout/Header';
import BottomBar from '@/components/layout/BottomBar';
import ResourceFilter from '@/components/filters/ResourceFilter';
import Fab from '@/components/ui/FAB';
import { EntityType } from '@/types';
import { SAMPLE_CENTERS, SAMPLE_REQUESTS } from '@/lib/constants';

const MapView = dynamic(() => import('@/components/map/MapView'), {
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
    () => SAMPLE_CENTERS.filter((c) => visibleTypes.has(c.type)).length,
    [visibleTypes],
  );

  const requestCount = useMemo(
    () =>
      SAMPLE_REQUESTS.filter((r) => visibleTypes.has(r.type)).length,
    [visibleTypes],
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
            fixed lg:relative inset-y-0 left-0 z-50 w-[320px] shrink-0
            bg-surface/95 lg:bg-transparent backdrop-blur-xl
            border-r border-outline-variant
            ${sidebarOpen ? 'block' : 'hidden'}
            transition-all duration-0
          `}
        >
          <ResourceFilter
            visibleTypes={visibleTypes}
            onToggle={toggleType}
            isOpen={sidebarOpen}
            onClose={() => setSidebarOpen(false)}
          />
        </aside>

        {/* Sidebar backdrop — mobile only (desktop sidebar is in-flow) */}
        {sidebarOpen && (
          <div
            className="lg:!hidden fixed inset-0 z-40 bg-black/50"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        {/* Map area */}
        <div className="flex-1 relative">
          <MapView
            centers={SAMPLE_CENTERS}
            requests={SAMPLE_REQUESTS}
            visibleTypes={visibleTypes}
          />
        </div>
      </div>

      <BottomBar centerCount={centerCount} requestCount={requestCount} />
      <Fab />
    </div>
  );
}
