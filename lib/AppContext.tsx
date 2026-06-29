"use client";

import { createContext, type ReactNode, useCallback, useContext } from "react";
import { useCenters } from "@/hooks/useCenters";
import { useHelpRequests } from "@/hooks/useHelpRequests";
import { AuthProvider, useAuth } from "@/lib/auth/AuthProvider";
import {
  ModerationProvider,
  useModeration,
} from "@/lib/moderation/ModerationProvider";
import type { EmergencyEntity, HelpRequest, ResourceItem } from "@/types";
import type { LogEntry, ReportEntry } from "@/types/admin";

// ─── Combined context shape (retrocompatible) ──────────────────────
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

// ─── Bridge: inner component that runs inside all providers ────────
function AppContextBridge({ children }: { children: ReactNode }) {
  const auth = useAuth();
  const mod = useModeration();
  const {
    centers,
    publishCenter,
    removeCenter: removeCenterFromHook,
    updateCenter: updateCenterFromHook,
    updateCenterResources,
  } = useCenters();
  const {
    requests: requestsFromHook,
    publishRequest,
    removeRequest: removeRequestFromHook,
  } = useHelpRequests();
  const requests = requestsFromHook;

  // ── Centers ──────────────────────────────────────────────────────
  const addCenter = useCallback(
    (center: EmergencyEntity) => publishCenter(center),
    [publishCenter],
  );

  const updateCenter = useCallback(
    (id: string, updates: Partial<EmergencyEntity>) =>
      updateCenterFromHook(id, updates),
    [updateCenterFromHook],
  );

  const removeCenter = useCallback(
    (id: string) => removeCenterFromHook(id),
    [removeCenterFromHook],
  );

  // ── Requests ─────────────────────────────────────────────────────
  const addRequest = useCallback(
    (request: HelpRequest) => publishRequest(request),
    [publishRequest],
  );

  const updateRequest = useCallback(
    (_id: string, _updates: Partial<HelpRequest>) => {
      // TODO: RNF-XX — update in Supabase
    },
    [],
  );

  const removeRequest = useCallback(
    (id: string) => removeRequestFromHook(id),
    [removeRequestFromHook],
  );

  // ── Resources ────────────────────────────────────────────────────
  const updateResources = useCallback(
    (centerId: string, resources: ResourceItem[]) =>
      updateCenterResources(centerId, resources),
    [updateCenterResources],
  );

  return (
    <AppContext.Provider
      value={{
        centers,
        requests,
        reports: mod.reports,
        log: mod.log,
        isAuthenticated: auth.isAuthenticated,
        addCenter,
        updateCenter,
        removeCenter,
        addRequest,
        updateRequest,
        removeRequest,
        updateResources,
        addLogEntry: mod.addLogEntry,
        resolveReport: mod.resolveReport,
        dismissReport: mod.dismissReport,
        addReport: mod.addReport,
        login: auth.login,
        logout: auth.logout,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

// ─── Public API ────────────────────────────────────────────────────
export function AppProvider({ children }: { children: ReactNode }) {
  return (
    <AuthProvider>
      <ModerationProvider>
        <AppContextBridge>{children}</AppContextBridge>
      </ModerationProvider>
    </AuthProvider>
  );
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
}
