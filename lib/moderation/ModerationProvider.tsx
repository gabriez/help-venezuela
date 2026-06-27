"use client";

import {
  createContext,
  useContext,
  useState,
  useCallback,
  useEffect,
  useRef,
  type ReactNode,
} from "react";
import type { ReportEntry, LogEntry } from "@/types/admin";
import { supabase } from "@/lib/supabase/browser";
import { getCacheItem, setCacheItem } from "@/lib/db/cache";
import {
  enqueueRetry,
  processQueue,
  type RetryEntry,
} from "@/lib/db/retry-queue";

// ─── Cache keys ────────────────────────────────────────────────────
const REPORTS_CACHE = "reports";
const LOG_CACHE = "admin_logs";

// ─── Mock data (seed) ──────────────────────────────────────────────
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

// ─── Supabase mapping ──────────────────────────────────────────────
function mapRowToReport(row: Record<string, unknown>): ReportEntry {
  return {
    id: row.id as string,
    targetType: row.target_type as "center" | "request",
    targetId: row.target_id as string,
    targetName: row.target_name as string,
    reason: row.reason as string,
    reportedAt: row.reported_at as string,
    status: row.status as "pending" | "resolved" | "dismissed",
  };
}

function mapRowToLog(row: Record<string, unknown>): LogEntry {
  return {
    id: row.id as string,
    timestamp: row.timestamp as string,
    user: row.user as string,
    action: row.action as string,
    description: row.description as string,
  };
}

async function retryProcessor(entry: RetryEntry): Promise<boolean> {
  try {
    if (entry.type === "create") {
      if (entry.table === "reports") {
        const p = entry.payload as ReportEntry;
        const { error } = await supabase.from("reports").insert([
          {
            id: p.id,
            target_type: p.targetType,
            target_id: p.targetId,
            target_name: p.targetName,
            reason: p.reason,
            reported_at: p.reportedAt,
            status: p.status,
          },
        ]);
        if (error) throw error;
        return true;
      }
      if (entry.table === "admin_logs") {
        const p = entry.payload as LogEntry;
        const { error } = await supabase.from("admin_logs").insert([
          {
            id: p.id,
            timestamp: p.timestamp,
            user: p.user,
            action: p.action,
            description: p.description,
          },
        ]);
        if (error) throw error;
        return true;
      }
    }
    if (entry.type === "update" && entry.table === "reports") {
      const p = entry.payload as { id: string; status: string };
      const { error } = await supabase
        .from("reports")
        .update({ status: p.status })
        .eq("id", p.id);
      if (error) throw error;
      return true;
    }
    return false;
  } catch {
    return false;
  }
}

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
  const [reports, setReports] = useState<ReportEntry[]>(() => {
    return getCacheItem<ReportEntry[]>(REPORTS_CACHE) ?? MOCK_REPORTS;
  });
  const [log, setLog] = useState<LogEntry[]>(() => {
    return getCacheItem<LogEntry[]>(LOG_CACHE) ?? MOCK_LOG;
  });
  const initialized = useRef(false);

  // ── Initial fetch from Supabase ──────────────────────────────────
  useEffect(() => {
    if (initialized.current) return;
    initialized.current = true;

    const fetchData = async () => {
      // Fetch reports
      const { data: reportRows, error: rErr } = await supabase
        .from("reports")
        .select("*")
        .order("reported_at", { ascending: false });
      if (!rErr && reportRows && reportRows.length > 0) {
        const mapped = reportRows.map(mapRowToReport);
        setReports(mapped);
        setCacheItem(REPORTS_CACHE, mapped);
      }

      // Fetch logs
      const { data: logRows, error: lErr } = await supabase
        .from("admin_logs")
        .select("*")
        .order("timestamp", { ascending: false });
      if (!lErr && logRows && logRows.length > 0) {
        const mapped = logRows.map(mapRowToLog);
        setLog(mapped);
        setCacheItem(LOG_CACHE, mapped);
      }
    };

    fetchData();

    // Retry queue processor
    const interval = setInterval(() => {
      processQueue(retryProcessor);
    }, 30_000);

    return () => clearInterval(interval);
  }, []);

  // ── Log ──────────────────────────────────────────────────────────
  const addLogEntry = useCallback((action: string, description: string) => {
    const entry: LogEntry = {
      id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`,
      timestamp: new Date().toISOString(),
      user: "admin",
      action,
      description,
    };

    setLog((prev) => {
      const next = [entry, ...prev];
      setCacheItem(LOG_CACHE, next);
      return next;
    });

    // Background Supabase insert
    supabase
      .from("admin_logs")
      .insert([
        {
          id: entry.id,
          timestamp: entry.timestamp,
          user: entry.user,
          action: entry.action,
          description: entry.description,
        },
      ])
      .then(({ error }) => {
        if (error) {
          enqueueRetry<LogEntry>({
            id: entry.id,
            type: "create",
            table: "admin_logs",
            payload: entry,
          });
        }
      });
  }, []);

  // ── Reports ──────────────────────────────────────────────────────
  const resolveReport = useCallback(
    (reportId: string) => {
      const report = reports.find((r) => r.id === reportId);
      setReports((prev) => {
        const next = prev.map((r) =>
          r.id === reportId ? { ...r, status: "resolved" as const } : r,
        );
        setCacheItem(REPORTS_CACHE, next);
        return next;
      });

      // Background Supabase update
      supabase
        .from("reports")
        .update({ status: "resolved" })
        .eq("id", reportId)
        .then(({ error }) => {
          if (error) {
            enqueueRetry({
              id: reportId,
              type: "update",
              table: "reports",
              payload: { id: reportId, status: "resolved" },
            });
          }
        });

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
      setReports((prev) => {
        const next = prev.map((r) =>
          r.id === reportId ? { ...r, status: "dismissed" as const } : r,
        );
        setCacheItem(REPORTS_CACHE, next);
        return next;
      });

      // Background Supabase update
      supabase
        .from("reports")
        .update({ status: "dismissed" })
        .eq("id", reportId)
        .then(({ error }) => {
          if (error) {
            enqueueRetry({
              id: reportId,
              type: "update",
              table: "reports",
              payload: { id: reportId, status: "dismissed" },
            });
          }
        });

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
        id: `rpt-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`,
        targetType,
        targetId,
        targetName,
        reason,
        reportedAt: new Date().toISOString(),
        status: "pending",
      };

      setReports((prev) => {
        const next = [report, ...prev];
        setCacheItem(REPORTS_CACHE, next);
        return next;
      });

      // Background Supabase insert
      supabase
        .from("reports")
        .insert([
          {
            id: report.id,
            target_type: report.targetType,
            target_id: report.targetId,
            target_name: report.targetName,
            reason: report.reason,
            reported_at: report.reportedAt,
            status: report.status,
          },
        ])
        .then(({ error }) => {
          if (error) {
            enqueueRetry<ReportEntry>({
              id: report.id,
              type: "create",
              table: "reports",
              payload: report,
            });
          }
        });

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
