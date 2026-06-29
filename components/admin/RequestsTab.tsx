"use client";

import {
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  EyeOff,
  Trash2,
} from "lucide-react";
import { useState } from "react";
import { useApp } from "@/lib/AppContext";
import { ENTITY_CONFIGS } from "@/lib/constants";

export default function RequestsTab() {
  const { requests, removeRequest, addLogEntry } = useApp();
  const [hiddenIds, setHiddenIds] = useState<Set<string>>(new Set());
  const [showHidden, setShowHidden] = useState(false);

  const visible = requests.filter((r) => !hiddenIds.has(r.id));
  const hidden = requests.filter((r) => hiddenIds.has(r.id));

  const handleResolve = (id: string, title: string) => {
    removeRequest(id);
    addLogEntry("Solicitud resuelta", `Se marcó como resuelta "${title}"`);
  };

  const handleHide = (id: string, title: string) => {
    setHiddenIds((prev) => new Set(prev).add(id));
    addLogEntry("Solicitud oculta", `Se ocultó "${title}" del mapa`);
  };

  const handleDelete = (id: string, title: string) => {
    removeRequest(id);
    addLogEntry("Solicitud eliminada", `Se eliminó "${title}" permanentemente`);
  };

  if (requests.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-on-surface-variant">
        <p className="text-sm">No hay solicitudes de ayuda.</p>
      </div>
    );
  }

  return (
    <div className="p-4 space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="font-heading text-headline-sm text-on-surface">
          Solicitudes ({visible.length})
        </h2>
        {hidden.length > 0 && (
          <button
            onClick={() => setShowHidden(!showHidden)}
            className="inline-flex items-center gap-1 text-xs font-semibold text-on-surface-variant hover:text-on-surface"
          >
            {showHidden ? (
              <ChevronDown size={14} />
            ) : (
              <ChevronRight size={14} />
            )}
            Ocultas ({hidden.length})
          </button>
        )}
      </div>

      <div className="space-y-1.5">
        {visible.map((r) => {
          const config = ENTITY_CONFIGS[r.type];
          return (
            <div
              key={r.id}
              className="flex items-center gap-3 px-4 py-3 rounded-xl bg-surface-container"
            >
              <span
                className="w-2.5 h-2.5 rounded-full shrink-0"
                style={{ backgroundColor: config?.color ?? "#666" }}
              />
              <div className="flex-1 min-w-0">
                <span className="block text-sm text-on-surface truncate">
                  {r.title}
                </span>
                <span className="text-xs text-on-surface-variant">
                  {config?.label ?? r.type} ·{" "}
                  {new Date(r.timestamp).toLocaleDateString("es-VE")}
                </span>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <button
                  onClick={() => handleResolve(r.id, r.title)}
                  className="inline-flex items-center justify-center w-9 h-9 rounded-md text-tertiary hover:bg-tertiary/10"
                  aria-label="Marcar como resuelta"
                >
                  <CheckCircle2 size={16} />
                </button>
                <button
                  onClick={() => handleHide(r.id, r.title)}
                  className="inline-flex items-center justify-center w-9 h-9 rounded-md text-on-surface-variant hover:bg-surface-container-high"
                  aria-label="Ocultar"
                >
                  <EyeOff size={16} />
                </button>
                <button
                  onClick={() => handleDelete(r.id, r.title)}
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

      {/* Hidden requests */}
      {showHidden && hidden.length > 0 && (
        <div className="space-y-1.5">
          <h3 className="text-sm font-semibold text-on-surface-variant">
            Ocultas
          </h3>
          {hidden.map((r) => (
            <div
              key={r.id}
              className="flex items-center gap-3 px-4 py-2.5 rounded-xl bg-surface-container-low opacity-60"
            >
              <span className="flex-1 text-sm text-on-surface truncate">
                {r.title}
              </span>
              <button
                onClick={() => {
                  setHiddenIds((prev) => {
                    const next = new Set(prev);
                    next.delete(r.id);
                    return next;
                  });
                }}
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
