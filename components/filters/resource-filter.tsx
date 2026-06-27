'use client';

import { ENTITY_CONFIGS, SUPPLY_SUMMARY } from '@/lib/constants';

interface ResourceFilterProps {
  visibleTypes: Set<string>;
  onToggle: (type: string) => void;
}

/**
 * Entity types shown as checkbox filters in the sidebar.
 * "Centro de Acopio" is excluded from checkboxes — it appears
 * under the "Suministros" summary section instead.
 */
const CHECKBOX_TYPES = [
  'refugio',
  'hospital',
  'rescate',
  'comida',
  'agua',
  'medicamentos',
] as const;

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
}: ResourceFilterProps) {
  return (
    <div className="p-4 space-y-6 overflow-y-auto h-full">
      {/* Entity checkboxes */}
      <section>
        <h2 className="font-heading text-headline-sm text-on-surface mb-3">
          Tipo de punto
        </h2>
        <div className="space-y-0.5">
          {CHECKBOX_TYPES.map((type) => {
            const config = ENTITY_CONFIGS[type];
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
          {SUPPLY_SUMMARY.map((item) => (
            <div
              key={item.label}
              className="flex items-center justify-between px-3 py-2.5 rounded-md bg-surface-container"
            >
              <div className="flex items-center gap-2.5">
                <span
                  className="w-3 h-3 rounded-sm shrink-0"
                  style={{ backgroundColor: item.color }}
                  aria-hidden="true"
                />
                <span className="font-sans text-sm text-on-surface">
                  {item.label}
                </span>
              </div>
              <span className="font-mono text-data-mono text-on-surface-variant">
                {item.count}
              </span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
