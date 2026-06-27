'use client';

import { X, Package, UtensilsCrossed, Droplet, type LucideIcon } from 'lucide-react';
import { EntityType } from '@/types';
import type { EntityConfig } from '@/types';
import { ENTITY_CONFIGS, SUPPLY_SUMMARY } from '@/lib/constants';

interface ResourceFilterProps {
  visibleTypes: Set<EntityType>;
  onToggle: (type: EntityType) => void;
  isOpen: boolean;
  onClose: () => void;
}

/**
 * Entity types shown as checkbox filters in the sidebar.
 * "Centro de Acopio" is excluded from checkboxes — it appears
 * under the "Suministros" summary section instead.
 */
const CHECKBOX_TYPES: EntityType[] = [
  EntityType.Shelter,
  EntityType.Hospital,
  EntityType.Rescue,
  EntityType.Food,
  EntityType.Water,
  EntityType.Meds,
];

/* Map SupplySummary icon strings to Lucide components */
const SUPPLY_ICONS: Record<string, LucideIcon> = {
  'package': Package,
  'utensils-crossed': UtensilsCrossed,
  'droplet': Droplet,
};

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

export default function ResourceFilter({
  visibleTypes,
  onToggle,
  isOpen,
  onClose,
}: ResourceFilterProps) {
  return (
    <div className="p-4 space-y-6 overflow-y-auto h-full">
      {/* Close button — mobile only */}
      <div className="flex justify-end lg:hidden">
        <button
          onClick={onClose}
          className="inline-flex items-center justify-center w-12 h-12 rounded-md text-on-surface-variant hover:bg-surface-container"
          aria-label="Cerrar panel"
        >
          <X size={20} />
        </button>
      </div>

      {/* Entity checkboxes */}
      <section>
        <h2 className="font-heading text-headline-sm text-on-surface mb-3">
          Tipo de punto
        </h2>
        <div className="space-y-0.5">
          {CHECKBOX_TYPES.map((type) => {
            const config: EntityConfig | undefined = ENTITY_CONFIGS[type];
            if (!config) return null;
            const checked = visibleTypes.has(type);

            return (
              <button
                key={type}
                onClick={() => onToggle(type)}
                className="flex items-center gap-3 w-full min-h-12 px-2 rounded-md hover:bg-surface-container-high"
              >
                <span
                  className="w-5 h-5 rounded-sm flex items-center justify-center shrink-0"
                  style={{
                    backgroundColor: checked ? config.color : 'transparent',
                    border: `2px solid ${checked ? config.color : 'var(--color-outline)'}`,
                  }}
                >
                  {checked && <CheckIcon />}
                </span>
                <span className="font-sans text-sm text-on-surface">
                  {config.label}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Supplies summary */}
      <section>
        <h2 className="font-heading text-headline-sm text-on-surface mb-3">
          Suministros
        </h2>
        <div className="space-y-2">
          {SUPPLY_SUMMARY.map((item) => {
            const IconComponent = SUPPLY_ICONS[item.icon];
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
  );
}
