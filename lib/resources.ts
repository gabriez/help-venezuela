/**
 * Shared helpers for resource management across the app.
 * Centralized to avoid duplication between CenterSheet, ResourceModal, and SupplyList.
 */

import type { ResourceItem } from "@/types";

/** TTL for resource confirmation: 15 minutes */
export const RESOURCE_TTL_MS = 15 * 60 * 1000;

/**
 * Resolve display status considering the 15min TTL.
 * - "covered" → stays covered
 * - "needed" older than TTL → "unconfirmed"
 * - "needed" within TTL → "needed"
 * - "unconfirmed" → stays unconfirmed
 */
export function resolveResourceStatus(
  res: ResourceItem,
): ResourceItem["status"] {
  if (res.status === "covered") return "covered";
  const age = Date.now() - new Date(res.timestamp).getTime();
  if (age > RESOURCE_TTL_MS) return "unconfirmed";
  return res.status;
}

export function resourceTimeAgo(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "ahora";
  if (mins < 60) return `hace ${mins} min`;
  const hrs = Math.floor(mins / 60);
  return `hace ${hrs}h`;
}
