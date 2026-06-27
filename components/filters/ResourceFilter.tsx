"use client";

import {
  Building2,
  Droplet,
  Hospital,
  type LucideIcon,
  Package as PackageIcon,
  Pill,
  TriangleAlert,
  UtensilsCrossed,
  X,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import LocationSearch from "@/components/ui/LocationSearch";
import { ENTITY_CONFIGS } from "@/lib/constants";
import type { GeocodeResult } from "@/lib/geocode";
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
}: ResourceFilterProps) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);
  // Dynamic: compute existing types from data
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
    // centers.forEach((c) => types.add(c.type));
    // requests.forEach((r) => types.add(r.type));
    return types;
  }, [centers, requests]);

  // Summary counts from actual data
  const summary = useMemo((): SummaryItem[] => {
    const items: SummaryItem[] = [];
    // Center summary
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
    // Request summary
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

  // Dynamic: show only types that exist in data
  const showTypes = (Object.values(EntityType) as EntityType[]).filter((t) =>
    Object.keys(existingTypes).includes(t),
  );

  return (
    <div className="p-4 space-y-6 overflow-y-auto h-full">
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

      {/* Summary from real data */}
      {mounted && (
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
      )}
    </div>
  );
}
