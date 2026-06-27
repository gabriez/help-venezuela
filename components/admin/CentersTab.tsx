"use client";

import { useState } from "react";
import { EyeOff, Trash2, ChevronDown, ChevronRight } from "lucide-react";
import { useApp } from "@/lib/AppContext";
import { ENTITY_CONFIGS } from "@/lib/constants";

export default function CentersTab() {
  const { centers, updateCenter, removeCenter, addLogEntry } = useApp();
  const [hiddenIds, setHiddenIds] = useState<Set<string>>(new Set());
  const [showHidden, setShowHidden] = useState(false);

  const visible = centers.filter((c) => !hiddenIds.has(c.id));
  const hidden = centers.filter((c) => hiddenIds.has(c.id));

  const handleHide = (id: string, name: string) => {
    setHiddenIds((prev) => new Set(prev).add(id));
    addLogEntry("Centro oculto", `Se ocultó "${name}" del mapa`);
  };

  const handleUnhide = (id: string) => {
    setHiddenIds((prev) => {
      const next = new Set(prev);
      next.delete(id);
      return next;
    });
  };

  const handleDelete = (id: string, name: string) => {
    removeCenter(id);
    addLogEntry("Centro eliminado", `Se eliminó "${name}" permanentemente`);
  };

  if (centers.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-on-surface-variant">
        <p className="text-sm">No hay centros registrados.</p>
      </div>
    );
  }

  return (
    <div className="p-4 space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="font-heading text-headline-sm text-on-surface">
          Centros ({visible.length})
        </h2>
        {hidden.length > 0 && (
          <button
            onClick={() => setShowHidden(!showHidden)}
            className="inline-flex items-center gap-1 text-xs font-semibold text-on-surface-variant hover:text-on-surface"
          >
            {showHidden ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
            Ocultos ({hidden.length})
          </button>
        )}
      </div>

      <div className="space-y-1.5">
        {visible.map((c) => {
          const config = ENTITY_CONFIGS[c.type];
          return (
            <div
              key={c.id}
              className="flex items-center gap-3 px-4 py-3 rounded-xl bg-surface-container"
            >
              <span
                className="w-2.5 h-2.5 rounded-full shrink-0"
                style={{ backgroundColor: config?.color ?? "#666" }}
              />
              <div className="flex-1 min-w-0">
                <span className="block text-sm text-on-surface truncate">
                  {c.name}
                </span>
                <span className="text-xs text-on-surface-variant">
                  {config?.label ?? c.type} ·{" "}
                  {new Date(c.timestamp).toLocaleDateString("es-VE")}
                </span>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <button
                  onClick={() => handleHide(c.id, c.name)}
                  className="inline-flex items-center justify-center w-9 h-9 rounded-md text-on-surface-variant hover:bg-surface-container-high"
                  aria-label="Ocultar"
                >
                  <EyeOff size={16} />
                </button>
                <button
                  onClick={() => handleDelete(c.id, c.name)}
                  className="inline-flex items-center justify-center w-9 h-9 rounded-md text-error hover:bg-error/10"
                  aria-label="Eliminar"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Hidden centers */}
      {showHidden && hidden.length > 0 && (
        <div className="space-y-1.5">
          <h3 className="text-sm font-semibold text-on-surface-variant">
            Ocultos
          </h3>
          {hidden.map((c) => (
            <div
              key={c.id}
              className="flex items-center gap-3 px-4 py-2.5 rounded-xl bg-surface-container-low opacity-60"
            >
              <span className="flex-1 text-sm text-on-surface truncate">
                {c.name}
              </span>
              <button
                onClick={() => handleUnhide(c.id)}
                className="text-xs font-semibold text-primary hover:underline"
              >
                Mostrar
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
