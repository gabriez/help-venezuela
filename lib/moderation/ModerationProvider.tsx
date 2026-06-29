"use client";

import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { getCacheItem, setCacheItem } from "@/lib/db/cache";
import {
  enqueueRetry,
  processQueue,
  type RetryEntry,
} from "@/lib/db/retry-queue";
import { supabase } from "@/lib/supabase/browser";
import type { LogEntry, ReportEntry } from "@/types/admin";

// ─── Cache keys ────────────────────────────────────────────────────
const REPORTS_CACHE = "reports";
const LOG_CACHE = "admin_logs";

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
    return getCacheItem<ReportEntry[]>(REPORTS_CACHE) ?? [];
  });
  const [log, setLog] = useState<LogEntry[]>(() => {
    return getCacheItem<LogEntry[]>(LOG_CACHE) ?? [];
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

      // Optimistic local update
      setReports((prev) => {
        const next = [report, ...prev];
        setCacheItem(REPORTS_CACHE, next);
        return next;
      });

      // Persist via API route (like centers do)
      fetch("/api/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(report),
      })
        .then((res) => {
          if (!res.ok) throw new Error(`HTTP ${res.status}`);
        })
        .catch(() => {
          enqueueRetry<ReportEntry>({
            id: report.id,
            type: "create",
            table: "reports",
            payload: report,
          });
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
  if (!ctx)
    throw new Error("useModeration must be used within ModerationProvider");
  return ctx;
}
