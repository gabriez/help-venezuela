"use client";

import {
  createContext,
  useContext,
  useState,
  useCallback,
  type ReactNode,
} from "react";
import type { EmergencyEntity, HelpRequest, ResourceItem } from "@/types";
import type { ReportEntry, LogEntry } from "@/types/admin";
import { useCenters } from "@/hooks/useCenters";
import { useHelpRequests } from "@/hooks/useHelpRequests";

// ─── Mock reports ───────────────────────────────────────────────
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

// ─── Auth ───────────────────────────────────────────────────────
const AUTH_CREDENTIALS = { username: "admin", password: "admin123" };
const STORAGE_KEY = "hv-auth";

function getStoredAuth(): boolean {
  if (typeof window === "undefined") return false;
  return sessionStorage.getItem(STORAGE_KEY) === "true";
}

// ─── Context ────────────────────────────────────────────────────
export interface AppState {
  centers: EmergencyEntity[];
  requests: HelpRequest[];
  reports: ReportEntry[];
  log: LogEntry[];
  isAuthenticated: boolean;
}

export interface AppContextValue extends AppState {
  addCenter: (center: EmergencyEntity) => void;
  updateCenter: (id: string, updates: Partial<EmergencyEntity>) => void;
  removeCenter: (id: string) => void;
  addRequest: (request: HelpRequest) => void;
  updateRequest: (id: string, updates: Partial<HelpRequest>) => void;
  removeRequest: (id: string) => void;
  updateResources: (centerId: string, resources: ResourceItem[]) => void;
  addLogEntry: (action: string, description: string) => void;
  resolveReport: (reportId: string) => void;
  dismissReport: (reportId: string) => void;
  addReport: (
    targetType: "center" | "request",
    targetId: string,
    targetName: string,
    reason: string,
  ) => void;
  login: (username: string, password: string) => boolean;
  logout: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  // ── RNF-02: hooks with cache + Supabase ─────────────────────
  const { centers, publishCenter } = useCenters();
  const { requests: requestsFromHook, publishRequest } = useHelpRequests();

  const [reports, setReports] = useState<ReportEntry[]>(MOCK_REPORTS);
  const [log, setLog] = useState<LogEntry[]>(MOCK_LOG);
  const [isAuthenticated, setIsAuthenticated] = useState(getStoredAuth);

  // requests from the hook are already filtered by expired
  const requests = requestsFromHook;

  // ── Auth ──────────────────────────────────────────────────────
  const login = useCallback((username: string, password: string): boolean => {
    if (
      username === AUTH_CREDENTIALS.username &&
      password === AUTH_CREDENTIALS.password
    ) {
      setIsAuthenticated(true);
      sessionStorage.setItem(STORAGE_KEY, "true");
      setLog((prev) => [
        ...prev,
        {
          id: `log-${Date.now()}`,
          timestamp: new Date().toISOString(),
          user: username,
          action: "Inicio de sesión",
          description: `${username} inició sesión en el panel de moderación`,
        },
      ]);
      return true;
    }
    return false;
  }, []);

  const logout = useCallback(() => {
    setIsAuthenticated(false);
    sessionStorage.removeItem(STORAGE_KEY);
  }, []);

  // ── Centers ───────────────────────────────────────────────────
  const addCenter = useCallback(
    (center: EmergencyEntity) => {
      publishCenter(center);
    },
    [publishCenter],
  );

  const updateCenter = useCallback(
    (_id: string, _updates: Partial<EmergencyEntity>) => {
      // TODO: RNF-XX — update in Supabase
    },
    [],
  );

  const removeCenter = useCallback((_id: string) => {
    // TODO: RNF-XX — delete from Supabase
  }, []);

  // ── Requests ──────────────────────────────────────────────────
  const addRequest = useCallback(
    (request: HelpRequest) => {
      publishRequest(request);
    },
    [publishRequest],
  );

  const updateRequest = useCallback(
    (_id: string, _updates: Partial<HelpRequest>) => {
      // TODO: RNF-XX — update in Supabase
    },
    [],
  );

  const removeRequest = useCallback((_id: string) => {
    // TODO: RNF-XX — delete from Supabase
  }, []);

  // ── Resources ─────────────────────────────────────────────────
  const updateResources = useCallback(
    (_centerId: string, _resources: ResourceItem[]) => {
      // TODO: RNF-XX — sync resources to Supabase
    },
    [],
  );

  // ── Log ───────────────────────────────────────────────────────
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

  // ── Reports ───────────────────────────────────────────────────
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
    <AppContext.Provider
      value={{
        centers,
        requests,
        reports,
        log,
        isAuthenticated,
        addCenter,
        updateCenter,
        removeCenter,
        addRequest,
        updateRequest,
        removeRequest,
        updateResources,
        addLogEntry,
        resolveReport,
        dismissReport,
        addReport,
        login,
        logout,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
}
