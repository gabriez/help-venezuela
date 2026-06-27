"use client";

import { useState, useMemo, useCallback, useEffect } from "react";
import type { EmergencyEntity, HelpRequest, ResourceItem } from "@/types";
import { EntityType } from "@/types";
import { useApp } from "@/lib/AppContext";

const ALL_TYPES: readonly EntityType[] = [
	EntityType.Shelter,
	EntityType.Hospital,
	EntityType.Acopio,
	EntityType.Rescue,
	EntityType.Food,
	EntityType.Water,
	EntityType.Meds,
];

export function useHomePage() {
	const {
		centers,
		requests,
		reports,
		addCenter,
		addRequest,
		addReport,
		updateResources,
	} = useApp();

	// ── Filters ──────────────────────────────────────────────────
	const [visibleTypes, setVisibleTypes] = useState<Set<EntityType>>(
		new Set(ALL_TYPES),
	);

	const toggleType = useCallback((type: EntityType) => {
		setVisibleTypes((prev) => {
			const next = new Set(prev);
			if (next.has(type)) next.delete(type);
			else next.add(type);
			return next;
		});
	}, []);

	// ── Panels ───────────────────────────────────────────────────
	const [sidebarOpen, setSidebarOpen] = useState(false);
	const [selectedCenterId, setSelectedCenterId] = useState<string | null>(null);
	const selectedCenter = useMemo(
		() =>
			selectedCenterId
				? (centers.find((c) => c.id === selectedCenterId) ?? null)
				: null,
		[centers, selectedCenterId],
	);
	const [selectedRequestId, setSelectedRequestId] = useState<string | null>(
		null,
	);
	const selectedRequest = useMemo(
		() =>
			selectedRequestId
				? (requests.find((r) => r.id === selectedRequestId) ?? null)
				: null,
		[requests, selectedRequestId],
	);
	const [formOpen, setFormOpen] = useState(false);
	const [helpRequestFormOpen, setHelpRequestFormOpen] = useState(false);
	const [supplyListOpen, setSupplyListOpen] = useState(false);

	// ── Handlers ─────────────────────────────────────────────────
	const handleSubmitCenter = useCallback(
		(center: EmergencyEntity) => {
			addCenter(center);
			setFormOpen(false);
		},
		[addCenter],
	);

	const handleUpdateResources = useCallback(
		(centerId: string, resources: ResourceItem[]) => {
			updateResources(centerId, resources);
		},
		[updateResources],
	);

	const handleSubmitRequest = useCallback(
		(request: HelpRequest) => {
			addRequest(request);
			setHelpRequestFormOpen(false);
		},
		[addRequest],
	);

	const handleMarkerSelect = useCallback(
		(center: EmergencyEntity) => setSelectedCenterId(center.id),
		[],
	);

	const handleRequestSelect = useCallback(
		(request: HelpRequest) => setSelectedRequestId(request.id),
		[],
	);

	// ── SupplyList center select (opens sheet + focuses map) ──
	const [focusCenterId, setFocusCenterId] = useState<string | null>(null);
	const focusCoords = useMemo(
		() =>
			focusCenterId
				? (() => {
						const c = centers.find((c) => c.id === focusCenterId);
						return c ? { lat: c.lat, lng: c.lng } : null;
					})()
				: null,
		[centers, focusCenterId],
	);

	const handleSupplyListCenterSelect = useCallback(
		(center: EmergencyEntity) => {
			setSelectedCenterId(center.id);
			setFocusCenterId(center.id);
		},
		[],
	);

	// ── Computed ─────────────────────────────────────────────────
	const [now, setNow] = useState(Date.now);

	useEffect(() => {
		const id = setInterval(() => setNow(Date.now()), 60000);
		return () => clearInterval(id);
	}, []);

	const centerCount = useMemo(
		() => centers.filter((c) => visibleTypes.has(c.type)).length,
		[centers, visibleTypes],
	);

	const activeRequests = useMemo(
		() =>
			requests.filter((r) => {
				const age = now - new Date(r.timestamp).getTime();
				return age < 24 * 60 * 60 * 1000 && visibleTypes.has(r.type);
			}),
		[requests, visibleTypes, now],
	);

	return {
		centers,
		requests: activeRequests,
		reports,
		visibleTypes,
		toggleType,
		sidebarOpen,
		setSidebarOpen,
		selectedCenter,
		selectedRequest,
		handleMarkerSelect,
		handleRequestSelect,
		closeSheet: () => {
			setSelectedCenterId(null);
			setFocusCenterId(null);
		},
		closeRequestSheet: () => setSelectedRequestId(null),
		formOpen,
		setFormOpen,
		helpRequestFormOpen,
		setHelpRequestFormOpen,
		supplyListOpen,
		setSupplyListOpen,
		handleSubmitCenter,
		handleUpdateResources,
		handleSubmitRequest,
		addReport,
		focusCoords,
		handleSupplyListCenterSelect,
		centerCount,
		requestCount: activeRequests.length,
	};
}
