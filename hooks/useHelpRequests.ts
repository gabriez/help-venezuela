"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import type { HelpRequest } from "@/types/entity";
import { supabase } from "@/lib/supabase/browser";
import { getCacheItem, setCacheItem } from "@/lib/db/cache";
import {
  enqueueRetry,
  getPendingCount,
  processQueue,
  type RetryEntry,
} from "@/lib/db/retry-queue";
import { SAMPLE_REQUESTS } from "@/lib/constants";

const CACHE_KEY = "help_requests";

export function useHelpRequests() {
  const [requests, setRequests] = useState<HelpRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [pendingCount, setPendingCount] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const initialized = useRef(false);

  const fetchRequests = async () => {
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
      console.warn("Supabase fetch failed, using local cache:", err);
    }
  };

  const publishRequest = useCallback(async (request: HelpRequest) => {
    // 1. Optimistic
    setRequests((prev) => {
      const next = [...prev, request];
      setCacheItem(CACHE_KEY, next);
      return next;
    });

    // 2. Background Supabase
    try {
      const { error: dbError } = await supabase.from("help_requests").insert([
        {
          id: request.id,
          type: request.type,
          name: request.title,
          lat: request.lat,
          lng: request.lng,
          description: request.description,
          timestamp: request.timestamp,
          expired: false,
        },
      ]);
      if (dbError) throw dbError;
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

  useEffect(() => {
    if (initialized.current) return;
    initialized.current = true;

    // 1. Cache-first or seed
    const cached = getCacheItem<HelpRequest[]>(CACHE_KEY);
    if (cached && cached.length > 0) {
      setRequests(cached);
      setLoading(false);
    } else {
      setRequests(SAMPLE_REQUESTS);
      setCacheItem(CACHE_KEY, SAMPLE_REQUESTS);
      setLoading(false);
    }

    // 2. Background Supabase fetch
    fetchRequests();

    // 3. Retry queue processor
    const interval = setInterval(() => {
      processQueue(retryProcessor);
      setPendingCount(getPendingCount());
    }, 30_000);

    return () => clearInterval(interval);
  }, []);

  return {
    requests,
    loading,
    pendingCount,
    error,
    publishRequest,
  };
}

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

async function retryProcessor(entry: RetryEntry): Promise<boolean> {
  if (entry.table !== "help_requests") return false;

  try {
    if (entry.type === "create") {
      const payload = entry.payload as HelpRequest;
      const { error: dbError } = await supabase.from("help_requests").insert([
        {
          id: payload.id,
          type: payload.type,
          name: payload.title,
          lat: payload.lat,
          lng: payload.lng,
          description: payload.description,
          timestamp: payload.timestamp,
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
