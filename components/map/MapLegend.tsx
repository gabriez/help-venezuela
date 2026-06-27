"use client";

import { ChevronDown, ChevronUp } from "lucide-react";
import { useState } from "react";
import { ENTITY_CONFIGS } from "@/lib/constants";
import { EntityType } from "@/types";

/** Tipos que se muestran como centros en el mapa */
const CENTER_TYPES: EntityType[] = [
  EntityType.Shelter,
  EntityType.Hospital,
  EntityType.Acopio,
  EntityType.Vehicle,
];

/** Tipos que se muestran como solicitudes en el mapa */
const REQUEST_TYPES: EntityType[] = [
  EntityType.Rescue,
  EntityType.Food,
  EntityType.Water,
  EntityType.Meds,
  EntityType.Personnel,
];

/**
 * Mapa de SVG inline de cada EntityType (mismos paths que en MapView).
 */
const ENTITY_SVG_ICONS: Record<EntityType, string> = {
  [EntityType.Shelter]: `<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 12h4"/><path d="M10 8h4"/><path d="M14 21v-3a2 2 0 0 0-4 0v3"/><path d="M6 10H4a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-2"/><path d="M6 21V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v16"/></svg>`,
  [EntityType.Hospital]: `<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 7v4"/><path d="M14 21v-3a2 2 0 0 0-4 0v3"/><path d="M14 9h-4"/><path d="M18 11h2a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-9a2 2 0 0 1 2-2h2"/><path d="M18 21V5a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v16"/></svg>`,
  [EntityType.Acopio]: `<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 21.73a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73z"/><path d="M12 22V12"/><polyline points="3.29 7 12 12 20.71 7"/><path d="m7.5 4.27 9 5.15"/></svg>`,
  [EntityType.Rescue]: `<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4"/><path d="M12 17h.01"/></svg>`,
  [EntityType.Food]: `<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m16 2-2.3 2.3a3 3 0 0 0 0 4.2l1.8 1.8a3 3 0 0 0 4.2 0L22 8"/><path d="M15 15 3.3 3.3a4.2 4.2 0 0 0 0 6l7.3 7.3c.7.7 2 .7 2.8 0L15 15Zm0 0 7 7"/><path d="m2.1 21.8 6.4-6.3"/><path d="m19 5-7 7"/></svg>`,
  [EntityType.Water]: `<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22a7 7 0 0 0 7-7c0-2-1-3.9-3-5.5s-3.5-4-4-6.5c-.5 2.5-2 4.9-4 6.5C6 11.1 5 13 5 15a7 7 0 0 0 7 7z"/></svg>`,
  [EntityType.Meds]: `<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m10.5 20.5 10-10a4.95 4.95 0 1 0-7-7l-10 10a4.95 4.95 0 1 0 7 7Z"/><path d="m8.5 8.5 7 7"/></svg>`,
  [EntityType.Personnel]: `<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>`,
  [EntityType.Vehicle]: `<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2"/><path d="M15 18H9"/><path d="M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.624l-3.48-4.35A1 1 0 0 0 17.52 8H14"/><circle cx="17" cy="18" r="2"/><circle cx="7" cy="18" r="2"/></svg>`,
};

function LegendItem({ type }: { type: EntityType }) {
  const config = ENTITY_CONFIGS[type];
  return (
    <div className="flex items-center gap-2">
      <span
        className="inline-flex items-center justify-center w-5 h-5 rounded-full shrink-0"
        style={{ backgroundColor: config.color }}
        dangerouslySetInnerHTML={{ __html: ENTITY_SVG_ICONS[type] }}
      />
      <span className="text-xs text-on-surface font-medium leading-tight">
        {config.label}
      </span>
    </div>
  );
}

export default function MapLegend() {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <div
      className={`
				absolute bottom-4 left-4 z-[100]
				bg-surface/90 backdrop-blur-md
				border border-outline-variant
				rounded-xl shadow-lg
				${collapsed ? "w-auto" : "w-[180px]"}
				transition-all duration-200
			`}
    >
      {/* Header */}
      <button
        onClick={() => setCollapsed((c) => !c)}
        className="flex items-center cursor-pointer justify-between w-full gap-2 px-3 py-2.5 text-xs font-semibold text-on-surface uppercase tracking-wider"
      >
        <span>Leyenda</span>
        {collapsed ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
      </button>

      {!collapsed && (
        <div className="px-3 pb-3 space-y-3">
          {/* Centros */}
          <div>
            <p className="text-[10px] font-semibold text-on-surface-variant uppercase tracking-wider mb-1.5">
              Centros
            </p>
            <div className="space-y-1.5">
              {CENTER_TYPES.map((t) => (
                <LegendItem key={t} type={t} />
              ))}
            </div>
          </div>

          {/* Solicitudes */}
          <div>
            <p className="text-[10px] font-semibold text-on-surface-variant uppercase tracking-wider mb-1.5">
              Solicitudes
            </p>
            <div className="space-y-1.5">
              {REQUEST_TYPES.map((t) => (
                <LegendItem key={t} type={t} />
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
