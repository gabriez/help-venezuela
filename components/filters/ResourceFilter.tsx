"use client";

import {
  Building2,
  ChevronDown,
  Droplet,
  Hospital,
  type LucideIcon,
  Package as PackageIcon,
  Pill,
  Search,
  TriangleAlert,
  UtensilsCrossed,
  X,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import LocationSearch from "@/components/ui/LocationSearch";
import { ENTITY_CONFIGS } from "@/lib/constants";
import type { GeocodeResult } from "@/lib/geocode";
import { getStateForCoords } from "@/lib/venezuela-states";
import type { EmergencyEntity, EntityConfig, HelpRequest } from "@/types";
import { EntityType } from "@/types";

interface ResourceFilterProps {
  visibleTypes: Set<EntityType>;
  onToggle: (type: EntityType) => void;
  onClose: () => void;
  centers: EmergencyEntity[];
  requests: HelpRequest[];
  /** Cuando el usuario busca un lugar desde el panel de filtros y lo selecciona */
  onSearchSelect?: (result: GeocodeResult) => void;
  /** Cuando el usuario selecciona un centro desde la lista del panel */
  onCenterSelect?: (center: EmergencyEntity) => void;
}

function CheckIcon() {
  return (
    <svg
      className="w-3 h-3 text-white"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={3}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M5 13l4 4L19 7" />
    </svg>
  );
}

const CENTER_TYPES = [
  EntityType.Shelter,
  EntityType.Hospital,
  EntityType.Acopio,
  EntityType.Vehicle,
] as const;

const REQUEST_TYPES = [
  EntityType.Rescue,
  EntityType.Food,
  EntityType.Water,
  EntityType.Meds,
  EntityType.Personnel,
] as const;

interface SummaryItem {
  label: string;
  icon: string;
  count: number;
}
// Icon lookup
const LUCILE_ICONS: Record<string, LucideIcon> = {
  "building-2": Building2,
  hospital: Hospital,
  package: PackageIcon,
  "triangle-alert": TriangleAlert,
  "utensils-crossed": UtensilsCrossed,
  droplet: Droplet,
  pill: Pill,
};

type CountMap = Record<string, number>;

export default function ResourceFilter({
  visibleTypes,
  onToggle,
  onClose,
  centers,
  requests,
  onSearchSelect,
  onCenterSelect,
}: ResourceFilterProps) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);

  // ── Name search + collapsible state groups ──
  const [searchQuery, setSearchQuery] = useState("");
  const [expandedStates, setExpandedStates] = useState<Set<string>>(
    () => new Set(),
  );

  // Grouped centers: filter by name match → group by state → sort
  const groupedCenters = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    const filtered = centers.filter(
      (c) => !q || c.name.toLowerCase().includes(q),
    );
    const map = new Map<
      string,
      {
        state: ReturnType<typeof getStateForCoords>;
        centers: EmergencyEntity[];
      }
    >();
    for (const center of filtered) {
      const state = getStateForCoords(center.lat, center.lng);
      const key = state?.id ?? "__unknown__";
      if (!map.has(key)) {
        map.set(key, { state, centers: [] });
      }
      map.get(key)!.centers.push(center);
    }
    return Array.from(map.entries()).sort((a, b) => {
      if (a[0] === "__unknown__") return 1;
      if (b[0] === "__unknown__") return -1;
      return (a[1].state?.name ?? "").localeCompare(b[1].state?.name ?? "");
    });
  }, [centers, searchQuery]);

  // Filtered requests: name match against title
  const filteredRequests = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return requests;
    return requests.filter((r) => r.title.toLowerCase().includes(q));
  }, [requests, searchQuery]);

  // Expand all groups by default on first load — same pattern as SupplyList
  useEffect(() => {
    if (expandedStates.size === 0 && groupedCenters.length > 0) {
      setExpandedStates(new Set(groupedCenters.map(([key]) => key)));
    }
  }, [groupedCenters, expandedStates.size]);

  const toggleGroup = useCallback((key: string) => {
    setExpandedStates((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  }, []);

  // ── Existing logic: type counts, summary ──
  const existingTypes = useMemo(() => {
    const types: CountMap = {};
    centers.forEach((c) => {
      if (typeof types[c.type] === "number") return (types[c.type] += 1);
      types[c.type] = 1;
    });
    requests.forEach((r) => {
      if (typeof types[r.type] === "number") return (types[r.type] += 1);
      types[r.type] = 1;
    });
    return types;
  }, [centers, requests]);

  const summary = useMemo((): SummaryItem[] => {
    const items: SummaryItem[] = [];
    CENTER_TYPES.forEach((type) => {
      const count = centers.filter((c) => c.type === type).length;
      if (count > 0) {
        const config = ENTITY_CONFIGS[type];
        items.push({
          label: config?.label ?? type,
          icon: config?.icon ?? "",
          count,
        });
      }
    });
    REQUEST_TYPES.forEach((type) => {
      const count = requests.filter((r) => r.type === type).length;
      if (count > 0) {
        const config = ENTITY_CONFIGS[type];
        items.push({
          label: config?.label ?? type,
          icon: config?.icon ?? "",
          count,
        });
      }
    });
    return items.length > 0
      ? items
      : [{ label: "Sin datos", icon: "", count: 0 }];
  }, [centers, requests]);

  const showTypes = (Object.values(EntityType) as EntityType[]).filter((t) =>
    Object.keys(existingTypes).includes(t),
  );

  return (
    <div className="flex flex-col h-full overflow-y-scroll">
      {/* ─── shrink-0: Filter section (sticky) ─── */}
      <div className="shrink-0 p-4 space-y-6">
        {/* Close button — mobile only */}
        <div className="flex justify-end">
          <button
            onClick={onClose}
            className="inline-flex items-center justify-center w-12 h-12 rounded-md text-on-surface-variant hover:bg-surface-container"
            aria-label="Cerrar panel"
          >
            <X size={20} />
          </button>
        </div>

        {/* Buscador global — reusa LocationSearch que ya tiene Nominatim integrado */}
        {onSearchSelect && (
          <section>
            <h2 className="font-heading text-headline-sm text-on-surface mb-3">
              Buscar lugar
            </h2>
            <LocationSearch
              onSelect={onSearchSelect}
              placeholder="Buscar ciudad, estado, referencia…"
            />
          </section>
        )}

        {/* Entity checkboxes — dynamic */}
        <section>
          <h2 className="font-heading text-headline-sm text-on-surface mb-3">
            Tipo de punto
          </h2>
          <div className="space-y-0.5">
            {!mounted ? null : showTypes.length === 0 ? (
              <p className="text-sm text-on-surface-variant py-2">
                No hay datos cargados.
              </p>
            ) : (
              showTypes.map((type) => {
                const config: EntityConfig | undefined = ENTITY_CONFIGS[type];
                if (!config) return null;
                const checked = visibleTypes.has(type);
                const count = existingTypes[type] as number;
                return (
                  <button
                    key={type}
                    onClick={() => onToggle(type)}
                    className="flex items-center gap-3 w-full min-h-12 px-2 rounded-md hover:bg-surface-container-high"
                  >
                    <span
                      className="w-5 h-5 rounded-sm flex items-center justify-center shrink-0"
                      style={{
                        backgroundColor: checked ? config.color : "transparent",
                        border: `2px solid ${
                          checked ? config.color : "var(--color-outline)"
                        }`,
                      }}
                    >
                      {checked && <CheckIcon />}
                    </span>
                    <div className="flex-1 min-w-0 flex items-center justify-between">
                      <span className="font-sans text-sm text-on-surface">
                        {config.label}
                      </span>
                      <span className="font-mono text-data-mono text-on-surface-variant ml-2">
                        {count}
                      </span>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </section>
      </div>

      {/* ─── flex-1: Scrollable content (center list + requests) ─── */}
      <div className="flex-1 px-4 pb-4 space-y-5">
        {/* Name search input — SupplyList-style */}
        <div className="flex items-center gap-2 h-11 px-3 rounded-lg bg-surface-container border border-outline-variant">
          <Search size={16} className="shrink-0 text-on-surface-variant" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Buscar centro o solicitud..."
            className="flex-1 bg-transparent text-sm text-on-surface placeholder:text-on-surface-variant/50 focus:outline-none"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery("")}
              className="text-on-surface-variant hover:text-on-surface text-xs"
            >
              ✕
            </button>
          )}
        </div>

        {/* State-grouped center list */}
        {groupedCenters.length === 0 ? (
          <p className="text-sm text-on-surface-variant text-center py-8">
            No hay centros
          </p>
        ) : (
          groupedCenters.map(([key, group]) => {
            const isExpanded = !expandedStates.has(key);
            const stateName = group.state?.name ?? "Sin ubicación";
            return (
              <div key={key}>
                {/* State group header — collapsible */}
                <button
                  onClick={() => toggleGroup(key)}
                  className="flex items-center justify-between w-full px-1 py-2 mb-2 cursor-pointer"
                >
                  <div className="flex items-center gap-2">
                    <h3 className="font-heading text-headline-sm text-on-surface">
                      {stateName}
                    </h3>
                    <span className="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full bg-primary/20 text-primary text-xs font-bold">
                      {group.centers.length}
                    </span>
                  </div>
                  <ChevronDown
                    size={18}
                    className={`text-on-surface-variant transition-none ${
                      isExpanded ? "rotate-0" : "-rotate-90"
                    }`}
                  />
                </button>

                {/* Centers in this state */}
                {isExpanded && (
                  <div className="space-y-3">
                    {group.centers.map((center) => {
                      const config = ENTITY_CONFIGS[center.type];
                      return (
                        <div
                          key={center.id}
                          className="flex items-center gap-3 px-3 py-2.5 rounded-md bg-surface-container"
                        >
                          {/* Type badge — colored dot + label */}
                          <span
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold shrink-0"
                            style={{
                              backgroundColor: `${config.color}20`,
                              color: config.color,
                            }}
                          >
                            <span
                              className="w-2 h-2 rounded-full shrink-0"
                              style={{ backgroundColor: config.color }}
                            />
                            {config.label}
                          </span>
                          {/* Name — clickable to select */}
                          <button
                            onClick={() => onCenterSelect?.(center)}
                            className="font-sans text-sm font-semibold text-on-surface truncate hover:text-primary text-left flex-1 min-w-0"
                          >
                            {center.name}
                          </button>
                          {/* "Ir a ubicación" button */}
                          <button
                            onClick={() => onCenterSelect?.(center)}
                            className="text-sm text-primary font-semibold shrink-0 hover:underline"
                          >
                            Ir a ubicación
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })
        )}

        {/* Requests section */}
        {filteredRequests.length > 0 ? (
          <section>
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-heading text-headline-sm text-on-surface">
                Solicitudes de ayuda
              </h3>
              <span className="text-xs text-on-surface-variant">
                Vencen en 24h
              </span>
            </div>
            <div className="space-y-2">
              {filteredRequests.map((req) => {
                const config = ENTITY_CONFIGS[req.type];
                return (
                  <div
                    key={req.id}
                    className="flex items-center gap-3 px-3 py-2.5 rounded-md bg-surface-container"
                  >
                    <span
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold shrink-0"
                      style={{
                        backgroundColor: `${config.color}20`,
                        color: config.color,
                      }}
                    >
                      <span
                        className="w-2 h-2 rounded-full shrink-0"
                        style={{ backgroundColor: config.color }}
                      />
                      {config.label}
                    </span>
                    <span className="font-sans text-sm text-on-surface truncate flex-1 min-w-0">
                      {req.title}
                    </span>
                  </div>
                );
              })}
            </div>
          </section>
        ) : groupedCenters.length > 0 ? (
          <p className="text-sm text-on-surface-variant text-center py-4">
            No hay solicitudes
          </p>
        ) : null}
      </div>

      {/* ─── shrink-0: Summary footer ─── */}
      {mounted && (
        <div className="shrink-0 px-4 pb-4">
          <section>
            <h2 className="font-heading text-headline-sm text-on-surface mb-3">
              Resumen
            </h2>
            <div className="space-y-2">
              {summary.map((item) => {
                const IconComponent = item.icon
                  ? (LUCILE_ICONS[item.icon] as LucideIcon | undefined)
                  : undefined;
                return (
                  <div
                    key={item.label}
                    className="flex items-center justify-between px-3 py-2.5 rounded-md bg-surface-container"
                  >
                    <div className="flex items-center gap-2.5">
                      {IconComponent ? (
                        <IconComponent
                          size={16}
                          className="text-on-surface-variant shrink-0"
                        />
                      ) : (
                        <span
                          className="w-4 h-4 rounded-sm shrink-0 bg-outline"
                          aria-hidden="true"
                        />
                      )}
                      <span className="font-sans text-sm text-on-surface">
                        {item.label}
                      </span>
                    </div>
                    <span className="font-mono text-data-mono text-on-surface-variant">
                      {item.count}
                    </span>
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
