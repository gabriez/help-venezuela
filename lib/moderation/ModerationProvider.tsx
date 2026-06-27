"use client";

import {
  createContext,
  useContext,
  useState,
  useCallback,
  type ReactNode,
} from "react";
import type { ReportEntry, LogEntry } from "@/types/admin";

// ─── Mock data ─────────────────────────────────────────────────────
const MOCK_REPORTS: ReportEntry[] = [
  {
    id: "rpt-001",
    targetType: "center",
    targetId: "ctr-001",
    targetName: "Refugio San José",
    reason: "Dirección incorrecta, el refugio ya no está operativo",
    reportedAt: "2026-06-26T18:30:00Z",
    status: "pending",
  },
  {
    id: "rpt-002",
    targetType: "request",
    targetId: "req-001",
    targetName: "Familia atrapada en edificio colapsado",
    reason: "Esta solicitud ya fue resuelta por otro equipo",
    reportedAt: "2026-06-26T20:15:00Z",
    status: "pending",
  },
  {
    id: "rpt-003",
    targetType: "center",
    targetId: "ctr-003",
    targetName: "Hospital Militar",
    reason: "Número de teléfono desactualizado",
    reportedAt: "2026-06-27T08:00:00Z",
    status: "pending",
  },
];

const MOCK_LOG: LogEntry[] = [
  {
    id: "log-001",
    timestamp: "2026-06-27T10:00:00Z",
    user: "admin",
    action: "Inicio de sesión",
    description: "admin inició sesión en el panel de moderación",
  },
];

// ─── Context ───────────────────────────────────────────────────────
interface ModerationContextValue {
  reports: ReportEntry[];
  log: LogEntry[];
  addLogEntry: (action: string, description: string) => void;
  resolveReport: (reportId: string) => void;
  dismissReport: (reportId: string) => void;
  addReport: (
    targetType: "center" | "request",
    targetId: string,
    targetName: string,
    reason: string,
  ) => void;
}

const ModerationContext = createContext<ModerationContextValue | null>(null);

export function ModerationProvider({ children }: { children: ReactNode }) {
  const [reports, setReports] = useState<ReportEntry[]>(MOCK_REPORTS);
  const [log, setLog] = useState<LogEntry[]>(MOCK_LOG);

  // ── Log ──────────────────────────────────────────────────────────
  const addLogEntry = useCallback((action: string, description: string) => {
    setLog((prev) => [
      ...prev,
      {
        id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        timestamp: new Date().toISOString(),
        user: "admin",
        action,
        description,
      },
    ]);
  }, []);

  // ── Reports ──────────────────────────────────────────────────────
  const resolveReport = useCallback(
    (reportId: string) => {
      const report = reports.find((r) => r.id === reportId);
      setReports((prev) =>
        prev.map((r) =>
          r.id === reportId ? { ...r, status: "resolved" as const } : r,
        ),
      );
      if (report) {
        addLogEntry(
          "Reporte resuelto",
          `Se resolvió el reporte de "${report.targetName}"`,
        );
      }
    },
    [reports, addLogEntry],
  );

  const dismissReport = useCallback(
    (reportId: string) => {
      const report = reports.find((r) => r.id === reportId);
      setReports((prev) =>
        prev.map((r) =>
          r.id === reportId ? { ...r, status: "dismissed" as const } : r,
        ),
      );
      if (report) {
        addLogEntry(
          "Reporte descartado",
          `Se descartó el reporte de "${report.targetName}"`,
        );
      }
    },
    [reports, addLogEntry],
  );

  const addReport = useCallback(
    (
      targetType: "center" | "request",
      targetId: string,
      targetName: string,
      reason: string,
    ) => {
      const report: ReportEntry = {
        id: `rpt-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        targetType,
        targetId,
        targetName,
        reason,
        reportedAt: new Date().toISOString(),
        status: "pending",
      };
      setReports((prev) => [...prev, report]);
      addLogEntry(
        "Nuevo reporte",
        `Se reportó "${targetName}" como: ${reason}`,
      );
    },
    [addLogEntry],
  );

  return (
    <ModerationContext.Provider
      value={{
        reports,
        log,
        addLogEntry,
        resolveReport,
        dismissReport,
        addReport,
      }}
    >
      {children}
    </ModerationContext.Provider>
  );
}

export function useModeration(): ModerationContextValue {
  const ctx = useContext(ModerationContext);
  if (!ctx) throw new Error("useModeration must be used within ModerationProvider");
  return ctx;
}
