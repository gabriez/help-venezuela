"use client";

import { useApp } from "@/lib/AppContext";

export default function HistoryTab() {
  const { log } = useApp();

  if (log.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-on-surface-variant">
        <p className="text-sm">No hay registro de acciones.</p>
      </div>
    );
  }

  return (
    <div className="p-4">
      <h2 className="font-heading text-headline-sm text-on-surface mb-3">
        Historial de acciones
      </h2>
      <div className="space-y-1">
        {[...log].reverse().map((entry) => (
          <div
            key={entry.id}
            className="flex items-start gap-3 px-4 py-2.5 rounded-xl bg-surface-container text-sm"
          >
            <span className="shrink-0 text-xs text-on-surface-variant font-mono min-w-[68px]">
              {new Date(entry.timestamp).toLocaleString("es-VE", {
                day: "2-digit",
                month: "2-digit",
                hour: "2-digit",
                minute: "2-digit",
              })}
            </span>
            <div className="min-w-0">
              <span className="font-semibold text-on-surface">
                {entry.action}
              </span>
              <span className="text-on-surface-variant ml-2">
                {entry.description}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
