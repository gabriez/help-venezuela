"use client";

import { AlertTriangle, Clock, X } from "lucide-react";
import { useMemo, useState } from "react";
import ReportModal from "@/components/ui/ReportModal";
import { ENTITY_CONFIGS } from "@/lib/constants";
import type { HelpRequest } from "@/types";

interface RequestSheetProps {
  request: HelpRequest;
  onClose: () => void;
}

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
  const [showReport, setShowReport] = useState(false);

  const config = ENTITY_CONFIGS[request.type];

  const remaining = useMemo(
    () => timeRemaining(request.timestamp),
    [request.timestamp],
  );
  const isExpired = remaining === "Expirada";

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
      <ReportModal
        open={showReport}
        onClose={() => setShowReport(false)}
        targetType="request"
        targetId={request.id}
        targetName={request.title}
      />
    </>
  );
}
