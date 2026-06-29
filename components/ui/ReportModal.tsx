"use client";

import { useState } from "react";
import { useApp } from "@/lib/AppContext";

interface ReportModalProps {
  open: boolean;
  onClose: () => void;
  targetType: "center" | "request";
  targetId: string;
  targetName: string;
  title?: string;
  reasons?: string[];
}

const DEFAULT_REASONS_CENTER = [
  "Información falsa",
  "Ya no existe / no operativo",
  "Ubicación incorrecta",
  "Otro",
];

const DEFAULT_REASONS_REQUEST = [
  "Información falsa",
  "Ya no aplica / resuelto",
  "Ubicación incorrecta",
  "Otro",
];

export default function ReportModal({
  open,
  onClose,
  targetType,
  targetId,
  targetName,
  title,
  reasons,
}: ReportModalProps) {
  const { addReport } = useApp();
  const [reportReason, setReportReason] = useState<string | null>(null);
  const [customReason, setCustomReason] = useState("");
  const [reportDone, setReportDone] = useState(false);

  if (!open) return null;

  const resolvedReasons =
    reasons ??
    (targetType === "center"
      ? DEFAULT_REASONS_CENTER
      : DEFAULT_REASONS_REQUEST);

  const handleSend = () => {
    const reason = reportReason === "Otro" ? customReason : reportReason;
    if (!reason?.trim()) return;
    addReport(targetType, targetId, targetName, reason.trim());
    setReportDone(true);
  };

  const handleClose = () => {
    setReportReason(null);
    setCustomReason("");
    setReportDone(false);
    onClose();
  };

  const dialogTitle =
    title ??
    (targetType === "center" ? "Reportar centro" : "Reportar solicitud");

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 z-[200] bg-black/60"
        onClick={handleClose}
      />

      {/* Modal */}
      <div className="fixed inset-0 z-[210] flex items-center justify-center p-4">
        <div className="w-full max-w-sm bg-surface-container-low border border-outline-variant rounded-2xl overflow-hidden">
          {reportDone ? (
            <div className="p-6 text-center space-y-4">
              <p className="text-on-surface font-semibold">Reporte enviado</p>
              <p className="text-sm text-on-surface-variant">
                Un moderador va a revisarlo.
              </p>
              <button
                onClick={handleClose}
                className="h-12 px-6 rounded-lg bg-primary text-on-primary font-semibold text-sm"
              >
                Cerrar
              </button>
            </div>
          ) : (
            <>
              <div className="px-5 py-4 border-b border-outline-variant">
                <h3 className="font-heading text-headline-sm text-on-surface">
                  {dialogTitle}
                </h3>
                <p className="text-sm text-on-surface-variant mt-1">
                  ¿Por qué estás reportando{" "}
                  {targetType === "center" ? "este centro" : "esta solicitud"}?
                </p>
              </div>

              <div className="px-5 py-4 space-y-2">
                {resolvedReasons.map((reason) => (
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
                  onClick={handleClose}
                  className="flex-1 h-12 rounded-lg bg-surface-container text-on-surface-variant font-semibold text-sm hover:bg-surface-container-high"
                >
                  Cancelar
                </button>
                <button
                  onClick={handleSend}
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
  );
}
