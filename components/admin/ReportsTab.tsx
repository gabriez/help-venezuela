"use client";

import { useApp } from "@/lib/AppContext";

export default function ReportsTab() {
  const { reports, resolveReport, dismissReport, removeCenter, removeRequest } =
    useApp();

  const pending = reports.filter((r) => r.status === "pending");
  const resolved = reports.filter((r) => r.status !== "pending");

  if (reports.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-on-surface-variant">
        <p className="text-sm">No hay reportes aún.</p>
      </div>
    );
  }

  const handleResolve = (reportId: string) => {
    const r = reports.find((rep) => rep.id === reportId);
    if (r?.targetType === "center") removeCenter(r.targetId);
    if (r?.targetType === "request") removeRequest(r.targetId);
    resolveReport(reportId);
  };

  return (
    <div className="p-4 space-y-6">
      {/* Pending */}
      <div>
        <h2 className="font-heading text-headline-sm text-on-surface mb-3">
          Pendientes ({pending.length})
        </h2>
        <div className="space-y-2">
          {pending.length === 0 && (
            <p className="text-sm text-on-surface-variant">
              No hay reportes pendientes.
            </p>
          )}
          {pending.map((r) => (
            <div
              key={r.id}
              className="flex items-start justify-between gap-3 px-4 py-3 rounded-xl bg-surface-container"
            >
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <span className="inline-flex items-center h-5 px-2 rounded text-[11px] font-bold uppercase tracking-wider bg-error/15 text-error">
                    {r.targetType === "center" ? "Centro" : "Solicitud"}
                  </span>
                  <span className="text-sm font-semibold text-on-surface truncate">
                    {r.targetName}
                  </span>
                </div>
                <p className="text-xs text-on-surface-variant mt-1">
                  {r.reason}
                </p>
                <p className="text-[11px] text-on-surface-variant/60 mt-1">
                  {new Date(r.reportedAt).toLocaleString("es-VE", {
                    day: "2-digit",
                    month: "2-digit",
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </p>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  onClick={() => handleResolve(r.id)}
                  className="h-9 px-3 rounded-lg bg-error/15 text-error text-xs font-semibold hover:bg-error/25"
                >
                  Eliminar
                </button>
                <button
                  onClick={() => dismissReport(r.id)}
                  className="h-9 px-3 rounded-lg bg-surface-container-high text-on-surface-variant text-xs font-semibold hover:bg-surface-container-highest"
                >
                  Ignorar
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Resolved / Dismissed */}
      {resolved.length > 0 && (
        <div>
          <h3 className="font-heading text-headline-sm text-on-surface mb-3">
            Resueltos ({resolved.length})
          </h3>
          <div className="space-y-1.5">
            {resolved.map((r) => (
              <div
                key={r.id}
                className="flex items-center gap-3 px-4 py-2.5 rounded-xl bg-surface-container-low text-sm"
              >
                <span className="text-xs font-semibold uppercase text-on-surface-variant/50 min-w-[72px]">
                  {r.status === "resolved" ? "✅ Resuelto" : "— Ignorado"}
                </span>
                <span className="text-on-surface truncate">{r.targetName}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
