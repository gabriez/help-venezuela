'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import type { EmergencyEntity } from '@/types/entity';
import { supabase } from '@/lib/supabase/browser';
import {
  getCacheItem,
  setCacheItem,
} from '@/lib/db/cache';
import {
  enqueueRetry,
  getPendingCount,
  processQueue,
  type RetryEntry,
} from '@/lib/db/retry-queue';
import { SAMPLE_CENTERS } from '@/lib/constants';

const CACHE_KEY = 'centers';

export function useCenters() {
  const [centers, setCenters] = useState<EmergencyEntity[]>([]);
  const [loading, setLoading] = useState(true);
  const [pendingCount, setPendingCount] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const initialized = useRef(false);

  // Load: cache-first, then Supabase background refresh
  useEffect(() => {
    if (initialized.current) return;
    initialized.current = true;

    // 1. Instant: load from cache or seed with sample data
    const cached = getCacheItem<EmergencyEntity[]>(CACHE_KEY);
    if (cached && cached.length > 0) {
      setCenters(cached);
      setLoading(false);
    } else {
      // Seed with sample data so the map is never empty
      setCenters(SAMPLE_CENTERS);
      setCacheItem(CACHE_KEY, SAMPLE_CENTERS);
      setLoading(false);
    }

    // 2. Background: try Supabase
    fetchCenters();

    // 3. Start retry queue processor
    const interval = setInterval(() => {
      processQueue(retryProcessor);
      setPendingCount(getPendingCount());
    }, 30_000);

    return () => clearInterval(interval);
  }, []);

  const fetchCenters = async () => {
    try {
      const { data, error: dbError } = await supabase
        .from('centers')
        .select('*');

      if (dbError) throw dbError;

      if (data && data.length > 0) {
        const mapped = data.map(mapRowToEntity);
        setCenters(mapped);
        setCacheItem(CACHE_KEY, mapped);
        setError(null);
      }
    } catch (err) {
      // Silently fall back to cache — that's the resilience point
      console.warn('Supabase fetch failed, using local cache:', err);
    }
  };

  const publishCenter = useCallback(
    async (center: EmergencyEntity) => {
      // 1. Optimistic: add to state immediately
      setCenters((prev) => {
        const next = [...prev, center];
        setCacheItem(CACHE_KEY, next);
        return next;
      });

      // 2. Background: try Supabase
      try {
        const { error: dbError } = await supabase.from('centers').insert([
          {
            id: center.id,
            type: center.type,
            name: center.name,
            lat: center.lat,
            lng: center.lng,
            phone: center.phone ?? null,
            address: center.address ?? null,
            description: center.description ?? null,
            timestamp: center.timestamp,
            resources: center.resources ?? null,
            injured_count: center.injuredCount ?? null,
            available_beds: center.availableBeds ?? null,
          },
        ]);

        if (dbError) throw dbError;
      } catch {
        // 3. Enqueue for retry
        enqueueRetry<EmergencyEntity>({
          id: center.id,
          type: 'create',
          table: 'centers',
          payload: center,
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
  };
}

function mapRowToEntity(row: Record<string, unknown>): EmergencyEntity {
  return {
    id: row.id as string,
    type: row.type as EmergencyEntity['type'],
    name: row.name as string,
    lat: row.lat as number,
    lng: row.lng as number,
    phone: (row.phone as string) ?? undefined,
    address: (row.address as string) ?? undefined,
    description: (row.description as string) ?? undefined,
    timestamp: row.timestamp as string,
    resources: (row.resources as EmergencyEntity['resources']) ?? undefined,
    injuredCount: (row.injured_count as number) ?? undefined,
    availableBeds: (row.available_beds as number) ?? undefined,
  };
}

async function retryProcessor(
  entry: RetryEntry,
): Promise<boolean> {
  if (entry.table !== 'centers') return false;

  try {
    if (entry.type === 'create') {
      const payload = entry.payload as EmergencyEntity;
      const { error: dbError } = await supabase.from('centers').insert([
        {
          id: payload.id,
          type: payload.type,
          name: payload.name,
          lat: payload.lat,
          lng: payload.lng,
          phone: payload.phone ?? null,
          address: payload.address ?? null,
          description: payload.description ?? null,
          timestamp: payload.timestamp,
          resources: payload.resources ?? null,
          injured_count: payload.injuredCount ?? null,
          available_beds: payload.availableBeds ?? null,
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
