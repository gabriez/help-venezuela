"use client";

import type { RealtimePostgresChangesPayload } from "@supabase/supabase-js";
import { useCallback, useEffect, useRef, useState } from "react";
import { getCacheItem, setCacheItem } from "@/lib/db/cache";
import {
  enqueueRetry,
  getPendingCount,
  processQueue,
  type RetryEntry,
} from "@/lib/db/retry-queue";
import { supabase } from "@/lib/supabase/browser";
import { useRealtimeCenters } from "@/lib/supabase/realtime";
import type { EmergencyEntity, ResourceItem } from "@/types/entity";

const CACHE_KEY = "centers";
const RETRY_INTERVAL_MS = 15_000; // retry queue every 15s instead of 30s polling

function mapRowToEntity(row: Record<string, unknown>): EmergencyEntity {
  return {
    id: row.id as string,
    type: row.type as EmergencyEntity["type"],
    name: row.name as string,
    lat: row.lat as number,
    lng: row.lng as number,
    phone: (row.phone as string) ?? undefined,
    address: (row.address as string) ?? undefined,
    description: (row.description as string) ?? undefined,
    timestamp: row.timestamp as string,
    resources: (row.resources as EmergencyEntity["resources"]) ?? undefined,
    injuredCount: (row.injured_count as number) ?? undefined,
    availableBeds: (row.available_beds as number) ?? undefined,
    personName: (row.person_name as string) ?? undefined,
    vehicleModel: (row.vehicle_model as string) ?? undefined,
    vehicleType: (row.vehicle_type as string) ?? undefined,
    actionType: (row.action_type as string) ?? undefined,
  };
}

// ─── Retry processor: re-tries failed mutations via Supabase directly ──
// (bypasses the API rate-limiter, which is intentional — retries are
//  our own recovery mechanism, not user-initiated traffic)

async function retryProcessor(entry: RetryEntry): Promise<boolean> {
  if (entry.table !== "centers") return false;
  try {
    if (entry.type === "create") {
      const p = entry.payload as EmergencyEntity;
      const { error: dbError } = await supabase.from("centers").insert([
        {
          id: p.id,
          type: p.type,
          name: p.name,
          lat: p.lat,
          lng: p.lng,
          phone: p.phone ?? null,
          address: p.address ?? null,
          description: p.description ?? null,
          timestamp: p.timestamp,
          resources: p.resources ?? null,
          injured_count: p.injuredCount ?? null,
          available_beds: p.availableBeds ?? null,
          person_name: p.personName ?? null,
          vehicle_model: p.vehicleModel ?? null,
          vehicle_type: p.vehicleType ?? null,
          action_type: p.actionType ?? null,
        },
      ]);
      if (dbError) throw dbError;
      return true;
    }
    if (entry.type === "update") {
      const p = entry.payload as { id: string; resources: unknown };
      const { error: dbError } = await supabase
        .from("centers")
        .update({ resources: p.resources })
        .eq("id", p.id);
      if (dbError) throw dbError;
      return true;
    }
    if (entry.type === "update-full") {
      const p = entry.payload as Record<string, unknown>;
      const dbUpdates: Record<string, unknown> = {};
      const { id } = p;
      if (p.name !== undefined) dbUpdates.name = p.name;
      if (p.type !== undefined) dbUpdates.type = p.type;
      if (p.phone !== undefined) dbUpdates.phone = p.phone;
      if (p.address !== undefined) dbUpdates.address = p.address;
      if (p.description !== undefined) dbUpdates.description = p.description;
      if (p.lat !== undefined) dbUpdates.lat = p.lat;
      if (p.lng !== undefined) dbUpdates.lng = p.lng;
      if (p.resources !== undefined) dbUpdates.resources = p.resources;
      if (p.timestamp !== undefined) dbUpdates.timestamp = p.timestamp;
      if (p.injuredCount !== undefined)
        dbUpdates.injured_count = p.injuredCount;
      if (p.availableBeds !== undefined)
        dbUpdates.available_beds = p.availableBeds;
      if (p.personName !== undefined) dbUpdates.person_name = p.personName;
      if (p.vehicleModel !== undefined)
        dbUpdates.vehicle_model = p.vehicleModel;
      if (p.vehicleType !== undefined) dbUpdates.vehicle_type = p.vehicleType;
      if (p.actionType !== undefined) dbUpdates.action_type = p.actionType;
      const { error: dbError } = await supabase
        .from("centers")
        .update(dbUpdates)
        .eq("id", id);
      if (dbError) throw dbError;
      return true;
    }
    return false;
  } catch {
    return false;
  }
}

// ─── Realtime handler — applies INSERT / UPDATE / DELETE to state ─────

function handleRealtimeEvent(
  prev: EmergencyEntity[],
  payload: RealtimePostgresChangesPayload<Record<string, unknown>>,
): EmergencyEntity[] {
  switch (payload.eventType) {
    case "INSERT": {
      if (!payload.new) return prev;
      const entity = mapRowToEntity(payload.new);
      // Avoid duplicates (in case optimistic insert + Realtime race)
      if (prev.some((c) => c.id === entity.id)) return prev;
      return [...prev, entity];
    }
    case "UPDATE": {
      if (!payload.new) return prev;
      const updated = mapRowToEntity(payload.new);
      return prev.map((c) => (c.id === updated.id ? updated : c));
    }
    case "DELETE": {
      if (!payload.old) return prev;
      return prev.filter((c) => c.id !== payload.old!.id);
    }
    default:
      return prev;
  }
}

// ─── Hook ────────────────────────────────────────────────────────────

export function useCenters() {
  const [centers, setCenters] = useState<EmergencyEntity[]>(() => {
    return getCacheItem<EmergencyEntity[]>(CACHE_KEY) ?? [];
  });
  const [loading, setLoading] = useState(true);
  const [pendingCount, setPendingCount] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const initialized = useRef(false);

  // ── Initial fetch ──────────────────────────────────────────────────
  const fetchCenters = useCallback(async () => {
    try {
      const { data, error: dbError } = await supabase
        .from("centers")
        .select("*");
      if (dbError) throw dbError;
      if (data && data.length > 0) {
        const mapped = data.map(mapRowToEntity);
        setCenters(mapped);
        setCacheItem(CACHE_KEY, mapped);
        setError(null);
      }
    } catch (err) {
      console.warn("Supabase fetch failed, using cache:", err);
    }
  }, []);

  useEffect(() => {
    if (initialized.current) return;
    initialized.current = true;
    setLoading(false);
    fetchCenters();
  }, [fetchCenters]);

  // ── Realtime — replaces polling ────────────────────────────────────
  useRealtimeCenters(
    useCallback((payload) => {
      setCenters((prev) => {
        const next = handleRealtimeEvent(prev, payload);
        setCacheItem(CACHE_KEY, next);
        return next;
      });
    }, []),
  );

  // ── Retry queue processor (no more polling for data refresh) ───────
  useEffect(() => {
    const interval = setInterval(() => {
      processQueue(retryProcessor);
      setPendingCount(getPendingCount());
    }, RETRY_INTERVAL_MS);

    return () => clearInterval(interval);
  }, []);

  // ── Mutations via API routes (go through proxy → rate-limited) ────

  const publishCenter = useCallback(async (center: EmergencyEntity) => {
    // Optimistic insert
    setCenters((prev) => {
      const next = [...prev, center];
      setCacheItem(CACHE_KEY, next);
      return next;
    });

    try {
      const res = await fetch("/api/centers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(center),
      });
      if (!res.ok) {
        // 429 = rate-limited; still enqueue so the retry queue picks it up
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error ?? `HTTP ${res.status}`);
      }
    } catch {
      enqueueRetry<EmergencyEntity>({
        id: center.id,
        type: "create",
        table: "centers",
        payload: center,
      });
      setPendingCount(getPendingCount());
    }
  }, []);

  const removeCenter = useCallback(async (id: string) => {
    // Optimistic delete
    setCenters((prev) => {
      const next = prev.filter((c) => c.id !== id);
      setCacheItem(CACHE_KEY, next);
      return next;
    });

    try {
      const res = await fetch(`/api/centers?id=${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
    } catch {
      enqueueRetry({ id, type: "delete", table: "centers", payload: { id } });
      setPendingCount(getPendingCount());
    }
  }, []);

  /**
   * updateCenter: actualiza campos generales de un centro (nombre, dirección,
   * teléfono, descripción, camas, etc). No toca resources — eso va por
   * updateCenterResources.
   *
   * Flujo:
   * 1. Optimistic update en estado local + caché
   * 2. PUT a /api/centers con solo los campos que cambiaron
   * 3. Si falla, encola en retry-queue
   */
  const updateCenter = useCallback(
    async (id: string, updates: Partial<EmergencyEntity>) => {
      setCenters((prev) => {
        const next = prev.map((c) => (c.id === id ? { ...c, ...updates } : c));
        setCacheItem(CACHE_KEY, next);
        return next;
      });

      try {
        const res = await fetch("/api/centers", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id, ...updates }),
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
      } catch {
        enqueueRetry({
          id,
          type: "update-full",
          table: "centers",
          payload: { id, ...updates },
        });
        setPendingCount(getPendingCount());
      }
    },
    [],
  );

  const updateCenterResources = useCallback(
    async (centerId: string, resources: ResourceItem[]) => {
      // Optimistic update
      setCenters((prev) => {
        const next = prev.map((c) =>
          c.id === centerId ? { ...c, resources } : c,
        );
        setCacheItem(CACHE_KEY, next);
        return next;
      });

      try {
        const res = await fetch("/api/centers", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id: centerId, resources }),
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
      } catch {
        enqueueRetry({
          id: centerId,
          type: "update",
          table: "centers",
          payload: { id: centerId, resources },
        });
        setPendingCount(getPendingCount());
      }
    },
    [],
  );

  return {
    centers,
    loading,
    pendingCount,
    error,
    publishCenter,
    removeCenter,
    updateCenter,
    updateCenterResources,
  };
}
