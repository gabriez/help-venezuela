"use client";

import {
  Building2,
  ChevronDown,
  Clock,
  Hospital,
  Package,
  Search,
  X,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { ENTITY_CONFIGS } from "@/lib/constants";
import { resolveResourceStatus, resourceTimeAgo } from "@/lib/resources";
import { getStateForCoords } from "@/lib/venezuela-states";
import type { EmergencyEntity, ResourceItem } from "@/types";
import { EntityType } from "@/types";

interface SupplyListProps {
  open: boolean;
  centers: EmergencyEntity[];
  onClose: () => void;
  onCenterSelect?: (center: EmergencyEntity) => void;
}

// resolveStatus and timeAgo moved to lib/resources.ts

const STATUS_BADGE: Record<
  ResourceItem["status"],
  { label: string; icon: string; className: string }
> = {
  covered: {
    label: "Cubierto",
    icon: "✅",
    className: "text-tertiary",
  },
  needed: {
    label: "Necesario",
    icon: "🔄",
    className: "text-secondary",
  },
};

type FilterType =
  | "all"
  | EntityType.Shelter
  | EntityType.Hospital
  | EntityType.Acopio;

const FILTER_ICONS: Record<FilterType, React.ReactNode> = {
  all: null,
  [EntityType.Hospital]: <Hospital size={14} />,
  [EntityType.Acopio]: <Package size={14} />,
  [EntityType.Shelter]: <Building2 size={14} />,
};

export default function SupplyList({
  open,
  centers,
  onClose,
  onCenterSelect,
}: SupplyListProps) {
  const [filter, setFilter] = useState<FilterType>("all");
  const [resourceFilter, setResourceFilter] = useState<
    "all" | "covered" | "needed"
  >("all");
  const [searchQuery, setSearchQuery] = useState("");

  // Dynamic filter types from actual data
  const dynamicFilters = useMemo(() => {
    const types = new Set(centers.map((c) => c.type as FilterType));
    return [
      { key: "all" as const, label: "Todos" },
      ...(
        [
          [EntityType.Hospital, "Hospital"],
          [EntityType.Acopio, "Acopio"],
          [EntityType.Shelter, "Refugio"],
        ] as const
      )
        .filter(([type]) => types.has(type))
        .map(([type, label]) => ({ key: type, label })),
    ];
  }, [centers]);

  const filtered = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return centers
      .filter((c) => filter === "all" || c.type === filter)
      .filter(
        (c) =>
          c.resources &&
          c.resources.length > 0 &&
          (!q || c.name.toLowerCase().includes(q)),
      );
  }, [centers, filter, searchQuery]);

  // ── Group by Venezuelan state ──
  const [expandedStates, setExpandedStates] = useState<Set<string>>(
    () => new Set(),
  );

  const groupedCenters = useMemo(() => {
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
  }, [filtered]);

  // Expand all groups by default when data changes
  // Sync expanded state with grouped data on first load — intentional pattern
  // to expand all groups by default without pre-computing state before data.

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

  if (!open) return null;

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 z-[110] bg-black/50 md:bg-black/30"
        onClick={onClose}
      />

      {/* Panel */}
      <div
        className={`
          fixed z-[120] bg-surface-container-low border-outline-variant
          md:top-0 md:right-0 md:left-auto md:h-full md:w-[380px] md:border-l
          bottom-0 left-0 right-0 h-full max-h-full rounded-t-2xl md:rounded-t-none
flex flex-col
          animate-hv-slide-up
        `}
      >
        {/* Pull handle — mobile only */}
        <div className="flex justify-center pt-2 pb-1 md:hidden">
          <div className="w-10 h-1 rounded-full bg-outline" />
        </div>

        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-outline-variant shrink-0">
          <h2 className="font-heading text-headline-sm text-on-surface">
            Suministros
          </h2>
          <button
            onClick={onClose}
            className="inline-flex items-center justify-center w-10 h-10 rounded-md text-on-surface-variant hover:bg-surface-container"
            aria-label="Cerrar"
          >
            <X size={20} />
          </button>
        </div>

        {/* Search input */}
        <div className="px-4 pt-3 shrink-0">
          <div className="flex items-center gap-2 h-11 px-3 rounded-lg bg-surface-container border border-outline-variant">
            <Search size={16} className="shrink-0 text-on-surface-variant" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar por nombre de centro..."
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
        </div>

        {/* Filter chips — dynamic from data */}
        <div className="flex items-center gap-2 px-4 py-3 border-b border-outline-variant overflow-x-auto shrink-0">
          {dynamicFilters.map((f) => (
            <button
              key={f.key}
              onClick={() => setFilter(f.key)}
              className={`inline-flex items-center gap-1.5 h-9 px-3 rounded-full text-sm font-semibold whitespace-nowrap transition-none ${
                filter === f.key
                  ? "bg-primary text-on-primary"
                  : "bg-surface-container text-on-surface-variant hover:bg-surface-container-high"
              }`}
            >
              {FILTER_ICONS[f.key]}
              {f.label}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto px-4 py-4 space-y-5">
          {filtered.length === 0 ? (
            <p className="text-sm text-on-surface-variant text-center py-8">
              No hay suministros registrados
              {filter !== "all" ? " para este tipo" : ""}.
            </p>
          ) : (
            groupedCenters.map(([key, group]) => {
              const isExpanded = expandedStates.has(key);
              const stateName = group.state?.name ?? "Sin ubicación";
              return (
                <div key={key}>
                  {/* State group header */}
                  <button
                    onClick={() => toggleGroup(key)}
                    className="flex items-center justify-between w-full px-1 py-2 mb-2"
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
                    <div className="space-y-4">
                      {group.centers.map((center) => {
                        const config = ENTITY_CONFIGS[center.type];
                        const resources = center.resources ?? [];
                        return (
                          <div key={center.id}>
                            {/* Center header */}
                            <div className="flex items-center gap-2 mb-2">
                              <span
                                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold"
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
                              <button
                                onClick={() => onCenterSelect?.(center)}
                                className="font-sans text-sm font-semibold text-on-surface truncate hover:text-primary text-left"
                              >
                                {center.name}
                              </button>
                            </div>

                            {/* Resource filter chips */}
                            <div className="flex items-center gap-1.5 mb-2">
                              {(
                                [
                                  { key: "all" as const, label: "Todo" },
                                  {
                                    key: "covered" as const,
                                    label: "Cubierto",
                                  },
                                  {
                                    key: "needed" as const,
                                    label: "Necesario",
                                  },
                                ] as const
                              ).map((f) => (
                                <button
                                  key={f.key}
                                  onClick={() => setResourceFilter(f.key)}
                                  className={`text-xs font-semibold px-2 py-0.5 rounded-full transition-none ${
                                    resourceFilter === f.key
                                      ? "bg-primary text-on-primary"
                                      : "bg-surface-container text-on-surface-variant hover:bg-surface-container-high"
                                  }`}
                                >
                                  {f.label}
                                </button>
                              ))}
                            </div>

                            {/* Resources */}
                            <div className="space-y-1">
                              {resources
                                .filter((res) => {
                                  const s = resolveResourceStatus(res);
                                  return (
                                    resourceFilter === "all" ||
                                    resourceFilter === s
                                  );
                                })
                                .map((res, i) => {
                                  const displayStatus =
                                    resolveResourceStatus(res);
                                  const badge = STATUS_BADGE[displayStatus];
                                  return (
                                    <button
                                      key={i}
                                      onClick={() => onCenterSelect?.(center)}
                                      className="w-full text-left flex items-center justify-between px-3 py-2 rounded-md bg-surface-container text-sm hover:bg-surface-container-high transition-none"
                                    >
                                      <div className="min-w-0">
                                        <span className="block text-on-surface truncate">
                                          {res.name}
                                        </span>
                                        {res.quantity && (
                                          <span className="block text-xs text-tertiary mt-0.5 font-semibold">
                                            {res.quantity}
                                            {res.unit ? ` ${res.unit}` : ""}
                                          </span>
                                        )}
                                        <span className="flex items-center gap-1 text-xs text-on-surface-variant mt-0.5">
                                          <Clock size={11} />
                                          {resourceTimeAgo(res.timestamp)}
                                        </span>
                                      </div>
                                      <span
                                        className={`shrink-0 flex items-center gap-1 ml-3 text-xs font-semibold ${badge.className}`}
                                      >
                                        <span>{badge.icon}</span>
                                        {badge.label}
                                      </span>
                                    </button>
                                  );
                                })}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    </>
  );
}
