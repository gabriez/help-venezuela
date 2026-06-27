"use client";

import { useState, useMemo } from "react";
import { X, Clock, AlertTriangle } from "lucide-react";
import { useApp } from "@/lib/AppContext";
import { ENTITY_CONFIGS } from "@/lib/constants";
import type { HelpRequest } from "@/types";

interface RequestSheetProps {
  request: HelpRequest;
  onClose: () => void;
}

const REPORT_REASONS = [
  "Información falsa",
  "Ya no aplica / resuelto",
  "Ubicación incorrecta",
  "Otro",
];

function timeRemaining(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const remaining = 24 * 60 * 60 * 1000 - diff;
  if (remaining <= 0) return "Expirada";
  const hrs = Math.floor(remaining / 3600000);
  const mins = Math.floor((remaining % 3600000) / 60000);
  if (hrs > 0) return `${hrs}h ${mins}m restantes`;
  return `${mins}m restantes`;
}

export default function RequestSheet({ request, onClose }: RequestSheetProps) {
  const { addReport } = useApp();
  const [showReport, setShowReport] = useState(false);
  const [reportReason, setReportReason] = useState<string | null>(null);
  const [customReason, setCustomReason] = useState("");
  const [reportDone, setReportDone] = useState(false);

  const config = ENTITY_CONFIGS[request.type];

  const remaining = useMemo(
    () => timeRemaining(request.timestamp),
    [request.timestamp],
  );
  const isExpired = remaining === "Expirada";

  const handleReport = () => {
    const reason = reportReason === "Otro" ? customReason : reportReason;
    if (!reason?.trim()) return;
    addReport("request", request.id, request.title, reason.trim());
    setReportDone(true);
  };

  const handleCloseReport = () => {
    setShowReport(false);
    setReportReason(null);
    setCustomReason("");
    setReportDone(false);
    onClose();
  };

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

        {/* Close button */}
        <div className="flex justify-end px-3 pt-1 md:pt-3">
          <button
            onClick={onClose}
            className="inline-flex items-center justify-center w-10 h-10 rounded-md text-on-surface-variant hover:bg-surface-container"
            aria-label="Cerrar"
          >
            <X size={20} />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto px-4 pb-4 space-y-4">
          {/* Header */}
          <div>
            <h2 className="font-heading text-headline-md text-on-surface">
              {request.title}
            </h2>
            <div className="flex items-center gap-2 mt-1.5">
              <span
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold"
                style={{
                  backgroundColor: `${config?.color ?? "#666"}20`,
                  color: config?.color ?? "#666",
                }}
              >
                <span
                  className="w-2 h-2 rounded-full shrink-0"
                  style={{ backgroundColor: config?.color ?? "#666" }}
                />
                {config?.label ?? request.type}
              </span>
              <span
                className={`inline-flex items-center gap-1 text-xs font-semibold ${
                  isExpired ? "text-error" : "text-on-surface-variant"
                }`}
              >
                <Clock size={12} />
                {remaining}
              </span>
            </div>
          </div>

          {/* Description */}
          {request.description && (
            <p className="text-sm text-on-surface leading-relaxed">
              {request.description}
            </p>
          )}

          {/* Timestamp */}
          <div className="text-xs text-on-surface-variant">
            Publicado:{" "}
            {new Date(request.timestamp).toLocaleString("es-VE", {
              day: "2-digit",
              month: "2-digit",
              hour: "2-digit",
              minute: "2-digit",
            })}
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center gap-2 px-4 py-3 border-t border-outline-variant shrink-0">
          <button
            onClick={() => setShowReport(true)}
            className="flex items-center gap-2 h-10 px-4 rounded-lg bg-error/15 text-error text-sm font-semibold hover:bg-error/25"
          >
            <AlertTriangle size={16} />
            Reportar
          </button>
        </div>
      </div>

      {/* Report modal */}
      {showReport && (
        <>
          <div
            className="fixed inset-0 z-[200] bg-black/60"
            onClick={() => setShowReport(false)}
          />

          <div className="fixed inset-0 z-[210] flex items-center justify-center p-4">
            <div className="w-full max-w-sm bg-surface-container-low border border-outline-variant rounded-2xl overflow-hidden">
              {reportDone ? (
                <div className="p-6 text-center space-y-4">
                  <p className="text-on-surface font-semibold">
                    Reporte enviado
                  </p>
                  <p className="text-sm text-on-surface-variant">
                    Un moderador va a revisarlo.
                  </p>
                  <button
                    onClick={handleCloseReport}
                    className="h-12 px-6 rounded-lg bg-primary text-on-primary font-semibold text-sm"
                  >
                    Cerrar
                  </button>
                </div>
              ) : (
                <>
                  <div className="px-5 py-4 border-b border-outline-variant">
                    <h3 className="font-heading text-headline-sm text-on-surface">
                      Reportar solicitud
                    </h3>
                    <p className="text-sm text-on-surface-variant mt-1">
                      ¿Por qué estás reportando esta solicitud?
                    </p>
                  </div>

                  <div className="px-5 py-4 space-y-2">
                    {REPORT_REASONS.map((reason) => (
                      <button
                        key={reason}
                        onClick={() => setReportReason(reason)}
                        className={`w-full text-left px-4 py-3 rounded-lg text-sm font-semibold transition-none ${
                          reportReason === reason
                            ? "bg-error/15 text-error"
                            : "bg-surface-container text-on-surface hover:bg-surface-container-high"
                        }`}
                      >
                        {reason}
                      </button>
                    ))}

                    {reportReason === "Otro" && (
                      <textarea
                        value={customReason}
                        onChange={(e) => setCustomReason(e.target.value)}
                        placeholder="Describí el problema..."
                        rows={2}
                        className="w-full px-3 py-2 rounded-lg bg-surface-container text-on-surface border border-outline-variant placeholder:text-on-surface-variant/50 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary text-sm resize-none"
                      />
                    )}
                  </div>

                  <div className="flex items-center gap-3 px-5 py-4 border-t border-outline-variant">
                    <button
                      onClick={() => setShowReport(false)}
                      className="flex-1 h-12 rounded-lg bg-surface-container text-on-surface-variant font-semibold text-sm hover:bg-surface-container-high"
                    >
                      Cancelar
                    </button>
                    <button
                      onClick={handleReport}
                      disabled={
                        !reportReason ||
                        (reportReason === "Otro" && !customReason.trim())
                      }
                      className="flex-1 h-12 rounded-lg bg-error text-on-error font-semibold text-sm hover:bg-error/90 disabled:opacity-50"
                    >
                      Enviar reporte
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </>
      )}
    </>
  );
}
