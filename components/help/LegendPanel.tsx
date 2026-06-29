"use client";

import PointIcon from "@/components/icons/PointIcon";
import type { LegendPanelProps } from "@/types";

const POINT_TYPES = [
  { color: "#3b82f6", label: "Refugio", icon: "building" },
  { color: "#10b981", label: "Hospital / Clínica", icon: "hospital" },
  { color: "#f97316", label: "Centro de Acopio", icon: "package" },
  { color: "#ef4444", label: "Rescate", icon: "alert" },
  { color: "#eab308", label: "Comida", icon: "utensils" },
  { color: "#06b6d4", label: "Agua", icon: "droplet" },
  { color: "#84cc16", label: "Medicamentos", icon: "pill" },
] as const;

const RESOURCE_STATES = [
  { icon: "✓", label: "Cubierto", color: "#10b981" },
  { icon: "↻", label: "Necesario", color: "#06b6d4" },
  { icon: "?", label: "Sin confirmar", color: "#a1a1aa" },
] as const;

const FAB_OPTIONS = [
  { icon: "🤝", label: "Pedir ayuda" },
  { icon: "🏢", label: "Publicar centro" },
] as const;

export default function LegendPanel({ onClose }: LegendPanelProps) {
  return (
    <div className="fixed inset-0 z-[210] flex items-center justify-center p-4 pointer-events-none">
      <div className="pointer-events-auto legend-panel w-full max-w-sm max-h-[85vh] overflow-y-auto">
        <h2 className="text-base font-bold text-on-surface mb-4 flex items-center gap-2">
          <svg
            viewBox="0 0 24 24"
            width="20"
            height="20"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <circle cx="12" cy="12" r="10" />
            <path d="M12 16V12" />
            <path d="M12 8H12.01" />
          </svg>
          Leyenda de la pantalla
        </h2>

        <section className="mb-5">
          <h3 className="text-xs font-semibold text-on-surface-variant uppercase tracking-wider mb-2">
            Tipos de punto
          </h3>
          <div className="grid grid-cols-2 gap-x-3 gap-y-1.5">
            {POINT_TYPES.map((pt) => (
              <div key={pt.label} className="flex items-center gap-2">
                <span
                  className="w-4 h-4 rounded-full shrink-0 flex items-center justify-center"
                  style={{ backgroundColor: pt.color }}
                >
                  <PointIcon icon={pt.icon} />
                </span>
                <span className="text-xs text-on-surface leading-tight">
                  {pt.label}
                </span>
              </div>
            ))}
          </div>
        </section>

        <section className="mb-5">
          <h3 className="text-xs font-semibold text-on-surface-variant uppercase tracking-wider mb-2">
            Reportes
          </h3>
          <div className="flex items-center gap-2">
            <span className="w-4 h-4 rounded-full bg-red-500 text-white text-[10px] font-bold flex items-center justify-center shrink-0">
              !
            </span>
            <span className="text-xs text-on-surface">
              Reporte pendiente en el punto
            </span>
          </div>
        </section>

        <section className="mb-5">
          <h3 className="text-xs font-semibold text-on-surface-variant uppercase tracking-wider mb-2">
            Estado de recursos
          </h3>
          <div className="flex flex-col gap-1.5">
            {RESOURCE_STATES.map((rs) => (
              <div key={rs.label} className="flex items-center gap-2">
                <span
                  className="w-5 h-5 rounded-md flex items-center justify-center text-[10px] font-bold shrink-0"
                  style={{
                    backgroundColor: `${rs.color}18`,
                    color: rs.color,
                  }}
                >
                  {rs.icon}
                </span>
                <span className="text-xs text-on-surface">{rs.label}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="mb-5">
          <h3 className="text-xs font-semibold text-on-surface-variant uppercase tracking-wider mb-2">
            Botón de ayuda rápida
          </h3>
          <div className="flex flex-col gap-1.5">
            {FAB_OPTIONS.map((opt) => (
              <div key={opt.label} className="flex items-center gap-2">
                <span className="text-sm shrink-0 w-5 text-center">
                  {opt.icon}
                </span>
                <span className="text-xs text-on-surface">{opt.label}</span>
              </div>
            ))}
          </div>
        </section>

        <button
          onClick={onClose}
          className="w-full h-10 rounded-lg bg-primary text-on-primary font-semibold text-sm hover:bg-primary/90 mt-2"
        >
          Entendido
        </button>
      </div>

      <style jsx>{`
				.legend-panel {
					background: var(--color-surface-container-high);
					border: 1px solid var(--color-outline-variant);
					border-radius: 12px;
					padding: 20px;
				}
			`}</style>
    </div>
  );
}
