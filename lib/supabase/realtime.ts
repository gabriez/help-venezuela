/**
 * Realtime subscriptions via Supabase Realtime (WebSocket).
 *
 * These hooks replace the 30-second polling that was used before.
 * They subscribe to postgres_changes events on the `centers` and
 * `help_requests` tables and call the provided callback whenever
 * a row is INSERTed, UPDATEd, or DELETEd.
 *
 * Usage:
 *   useRealtimeCenters((payload) => {
 *     // payload.eventType === 'INSERT' | 'UPDATE' | 'DELETE'
 *     // payload.new  — the new row (INSERT / UPDATE)
 *     // payload.old  — the old row (UPDATE / DELETE)
 *   });
 */

"use client";

import type { RealtimePostgresChangesPayload } from "@supabase/supabase-js";
import { useEffect, useRef } from "react";
import { supabase } from "./browser";

type Tables = "centers" | "help_requests";

/**
 * Subscribe to all postgres_changes on a given table.
 * Returns an unsubscribe function (cleanup is automatic via useEffect).
 */
function useRealtimeTable(
  table: Tables,
  onChange: (
    payload: RealtimePostgresChangesPayload<Record<string, unknown>>,
  ) => void,
): void {
  // Keep a stable ref to avoid re-subscribing on every render
  const callbackRef = useRef(onChange);
  callbackRef.current = onChange;

  useEffect(() => {
    const channel = supabase
      .channel(`${table}-realtime`)
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table },
        (payload) => {
          callbackRef.current(payload);
        },
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [table]);
}

/** Subscribe to all changes on the `centers` table. */
export function useRealtimeCenters(
  onChange: (
    payload: RealtimePostgresChangesPayload<Record<string, unknown>>,
  ) => void,
): void {
  useRealtimeTable("centers", onChange);
}

/** Subscribe to all changes on the `help_requests` table. */
export function useRealtimeRequests(
  onChange: (
    payload: RealtimePostgresChangesPayload<Record<string, unknown>>,
  ) => void,
): void {
  useRealtimeTable("help_requests", onChange);
}
