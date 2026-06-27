"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { getCacheItem, setCacheItem } from "@/lib/db/cache";
import {
  enqueueRetry,
  getPendingCount,
  processQueue,
  type RetryEntry,
} from "@/lib/db/retry-queue";
import { useRealtimeRequests } from "@/lib/supabase/realtime";
import type { RealtimePostgresChangesPayload } from "@supabase/supabase-js";

import { supabase } from "@/lib/supabase/browser";
import type { HelpRequest } from "@/types/entity";

const CACHE_KEY = "help_requests";
const RETRY_INTERVAL_MS = 15_000;

function mapRowToRequest(row: Record<string, unknown>): HelpRequest {
  return {
    id: row.id as string,
    type: row.type as HelpRequest["type"],
    title: row.name as string,
    lat: row.lat as number,
    lng: row.lng as number,
    description: row.description as string,
    timestamp: row.timestamp as string,
  };
}

// ─── Retry processor ──────────────────────────────────────────────────

async function retryProcessor(entry: RetryEntry): Promise<boolean> {
  if (entry.table !== "help_requests") return false;
  try {
    if (entry.type === "create") {
      const p = entry.payload as HelpRequest;
      const { error: dbError } = await supabase.from("help_requests").insert([
        {
          id: p.id,
          type: p.type,
          name: p.title,
          lat: p.lat,
          lng: p.lng,
          description: p.description,
          timestamp: p.timestamp,
          expired: false,
        },
      ]);
      if (dbError) throw dbError;
      return true;
    }
    return false;
  } catch {
    return false;
  }
}

// ─── Realtime handler ─────────────────────────────────────────────────

function handleRealtimeEvent(
  prev: HelpRequest[],
  payload: RealtimePostgresChangesPayload<Record<string, unknown>>,
): HelpRequest[] {
  switch (payload.eventType) {
    case "INSERT": {
      if (!payload.new) return prev;
      const entity = mapRowToRequest(payload.new);
      if (prev.some((r) => r.id === entity.id)) return prev;
      return [...prev, entity];
    }
    case "UPDATE": {
      if (!payload.new) return prev;
      // If the request was marked as expired, remove it from the active list
      if (payload.new.expired === true) {
        return prev.filter((r) => r.id !== payload.old?.id && r.id !== payload.new?.id);
      }
      const updated = mapRowToRequest(payload.new);
      return prev.map((r) => (r.id === updated.id ? updated : r));
    }
    case "DELETE": {
      if (!payload.old) return prev;
      return prev.filter((r) => r.id !== payload.old!.id);
    }
    default:
      return prev;
  }
}

// ─── Hook ────────────────────────────────────────────────────────────

export function useHelpRequests() {
  const [requests, setRequests] = useState<HelpRequest[]>(() => {
    return getCacheItem<HelpRequest[]>(CACHE_KEY) ?? [];
  });
  const [loading, setLoading] = useState(true);
  const [pendingCount, setPendingCount] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const initialized = useRef(false);

  // ── Initial fetch ──────────────────────────────────────────────────
  const fetchRequests = useCallback(async () => {
    try {
      const { data, error: dbError } = await supabase
        .from("help_requests")
        .select("*")
        .eq("expired", false);
      if (dbError) throw dbError;
      if (data && data.length > 0) {
        const mapped = data.map(mapRowToRequest);
        setRequests(mapped);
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
    fetchRequests();
  }, [fetchRequests]);

  // ── Realtime — replaces polling ────────────────────────────────────
  useRealtimeRequests(
    useCallback(
      (payload) => {
        setRequests((prev) => {
          const next = handleRealtimeEvent(prev, payload);
          setCacheItem(CACHE_KEY, next);
          return next;
        });
      },
      [],
    ),
  );

  // ── Retry queue processor ──────────────────────────────────────────
  useEffect(() => {
    const interval = setInterval(() => {
      processQueue(retryProcessor);
      setPendingCount(getPendingCount());
    }, RETRY_INTERVAL_MS);

    return () => clearInterval(interval);
  }, []);

  // ── Mutations via API routes ───────────────────────────────────────

  const publishRequest = useCallback(async (request: HelpRequest) => {
    // Optimistic insert
    setRequests((prev) => {
      const next = [...prev, request];
      setCacheItem(CACHE_KEY, next);
      return next;
    });

    try {
      const res = await fetch("/api/requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: request.id,
          type: request.type,
          name: request.title,
          lat: request.lat,
          lng: request.lng,
          description: request.description,
          timestamp: request.timestamp,
        }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
    } catch {
      enqueueRetry<HelpRequest>({
        id: request.id,
        type: "create",
        table: "help_requests",
        payload: request,
      });
      setPendingCount(getPendingCount());
    }
  }, []);

  const removeRequest = useCallback(async (id: string) => {
    // Optimistic delete
    setRequests((prev) => {
      const next = prev.filter((r) => r.id !== id);
      setCacheItem(CACHE_KEY, next);
      return next;
    });

    try {
      const res = await fetch(`/api/requests?id=${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
    } catch {
      enqueueRetry({
        id,
        type: "delete",
        table: "help_requests",
        payload: { id },
      });
      setPendingCount(getPendingCount());
    }
  }, []);

  return {
    requests,
    loading,
    pendingCount,
    error,
    publishRequest,
    removeRequest,
  };
}
