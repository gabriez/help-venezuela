'use client';

import { useState, useMemo } from 'react';
import dynamic from 'next/dynamic';
import Header from '@/components/layout/header';
import BottomBar from '@/components/layout/bottom-bar';
import ResourceFilter from '@/components/filters/resource-filter';
import Fab from '@/components/ui/fab';
import { SAMPLE_CENTERS, SAMPLE_REQUESTS } from '@/lib/constants';

const MapView = dynamic(() => import('@/components/map/map-view'), {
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
  const [visibleTypes, setVisibleTypes] = useState<Set<string>>(
    new Set([
      'refugio',
      'hospital',
      'centro_acopio',
      'rescate',
      'comida',
      'agua',
      'medicamentos',
    ]),
  );
  const [filterOpen, setFilterOpen] = useState(false);

  const toggleType = (type: string) => {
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
      SAMPLE_REQUESTS.filter(
        (r) => r.status === 'active' && visibleTypes.has(r.type),
      ).length,
    [visibleTypes],
  );

  return (
    <div className="h-screen flex flex-col bg-surface overflow-hidden">
      <Header onFilterClick={() => setFilterOpen((prev) => !prev)} />

      <div className="flex-1 flex overflow-hidden">
        {/* Map area */}
        <div className="flex-1 relative">
          <MapView
            centers={SAMPLE_CENTERS}
            requests={SAMPLE_REQUESTS}
            visibleTypes={visibleTypes}
          />
        </div>

        {/* Sidebar — desktop only */}
        <aside className="hidden lg:block w-[380px] shrink-0 border-l border-outline-variant bg-surface/90">
          <ResourceFilter
            visibleTypes={visibleTypes}
            onToggle={toggleType}
          />
        </aside>
      </div>

      <BottomBar centerCount={centerCount} requestCount={requestCount} />
      <Fab />

      {/* Filter overlay — mobile only */}
      {filterOpen && (
        <div className="lg:hidden fixed inset-0 z-50">
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-black/50"
            onClick={() => setFilterOpen(false)}
          />
          {/* Panel */}
          <div className="absolute right-0 top-0 bottom-0 w-80 bg-surface-container-low border-l border-outline-variant">
            <div className="flex justify-end p-3">
              <button
                onClick={() => setFilterOpen(false)}
                className="inline-flex items-center justify-center w-12 h-12 rounded-md text-on-surface-variant hover:bg-surface-container"
                aria-label="Cerrar filtros"
              >
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                >
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </div>
            <ResourceFilter
              visibleTypes={visibleTypes}
              onToggle={toggleType}
            />
          </div>
        </div>
      )}
    </div>
  );
}
