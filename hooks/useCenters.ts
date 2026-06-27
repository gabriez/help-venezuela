"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import type { EmergencyEntity, ResourceItem } from "@/types/entity";
import { supabase } from "@/lib/supabase/browser";
import { getCacheItem, setCacheItem } from "@/lib/db/cache";
import {
	enqueueRetry,
	getPendingCount,
	processQueue,
	type RetryEntry,
} from "@/lib/db/retry-queue";
import { SAMPLE_CENTERS } from "@/lib/constants";

const CACHE_KEY = "centers";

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
	};
}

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
		return false;
	} catch {
		return false;
	}
}

export function useCenters() {
	const [centers, setCenters] = useState<EmergencyEntity[]>(() => {
		return getCacheItem<EmergencyEntity[]>(CACHE_KEY) ?? SAMPLE_CENTERS;
	});
	const [loading, setLoading] = useState(true);
	const [pendingCount, setPendingCount] = useState(0);
	const [error, setError] = useState<string | null>(null);
	const initialized = useRef(false);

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
		const interval = setInterval(() => {
			processQueue(retryProcessor);
			setPendingCount(getPendingCount());
		}, 30_000);
		return () => clearInterval(interval);
	}, [fetchCenters]);

	const publishCenter = useCallback(async (center: EmergencyEntity) => {
		setCenters((prev) => {
			const next = [...prev, center];
			setCacheItem(CACHE_KEY, next);
			return next;
		});
		try {
			const { error: dbError } = await supabase.from("centers").insert([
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
		setCenters((prev) => {
			const next = prev.filter((c) => c.id !== id);
			setCacheItem(CACHE_KEY, next);
			return next;
		});

		try {
			const { error: dbError } = await supabase
				.from("centers")
				.delete()
				.eq("id", id);
			if (dbError) throw dbError;
		} catch {
			enqueueRetry({ id, type: "delete", table: "centers", payload: { id } });
			setPendingCount(getPendingCount());
		}
	}, []);

	const updateCenterResources = useCallback(
		async (centerId: string, resources: ResourceItem[]) => {
			setCenters((prev) => {
				const next = prev.map((c) =>
					c.id === centerId ? { ...c, resources } : c,
				);
				setCacheItem(CACHE_KEY, next);
				return next;
			});

			try {
				const { error: dbError } = await supabase
					.from("centers")
					.update({ resources })
					.eq("id", centerId);
				if (dbError) throw dbError;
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
		updateCenterResources,
	};
}

export function useCenters() {
  const [centers, setCenters] = useState<EmergencyEntity[]>(() => {
    // Cache-first: load from localStorage or seed with sample data
    return getCacheItem<EmergencyEntity[]>(CACHE_KEY) ?? SAMPLE_CENTERS;
  });
  const [loading, setLoading] = useState(true);
  const [pendingCount, setPendingCount] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const initialized = useRef(false);

  const fetchCenters = useCallback(async () => {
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
      console.warn('Supabase fetch failed, using cache:', err);
    }
  }, []);

  useEffect(() => {
    if (initialized.current) return;
    initialized.current = true;

    setLoading(false);

    // Background: try Supabase
    fetchCenters();

    // Start retry queue processor
    const interval = setInterval(() => {
      processQueue(retryProcessor);
      setPendingCount(getPendingCount());
    }, 30_000);

    return () => clearInterval(interval);
  }, [fetchCenters]);

  const publishCenter = useCallback(
    async (center: EmergencyEntity) => {
      setCenters((prev) => {
        const next = [...prev, center];
        setCacheItem(CACHE_KEY, next);
        return next;
      });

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
