export enum EntityType {
  Shelter = "shelter",
  Hospital = "hospital",
  Acopio = "acopio",
  Rescue = "rescue",
  Food = "food",
  Water = "water",
  Meds = "meds",
  Personnel = "personnel",
  Vehicle = "vehicle",
}

export interface EmergencyEntity {
  id: string;
  type: EntityType;
  name: string;
  lat: number;
  lng: number;
  phone?: string;
  address?: string;
  description?: string;
  timestamp: string;
  resources?: ResourceItem[];
  injuredCount?: number;
  availableBeds?: number;
  // Vehicle-specific fields
  vehicleModel?: string;
  personName?: string;
  vehicleType?: string;
  actionType?: string;
}

export interface HelpRequest {
  id: string;
  type: EntityType;
  title: string;
  description: string;
  lat: number;
  lng: number;
  timestamp: string;
}

export interface ResourceItem {
  name: string;
  quantity?: string;
  unit?: string;
  status: "needed" | "covered";
  timestamp: string;
  lat?: number;
  lng?: number;
}

export const UNIT_OPTIONS = [
  "ml",
  "und",
  "cj",
  "bto",
  "kg",
  "grs",
  "lts",
] as const;
export type UnitOption = (typeof UNIT_OPTIONS)[number];

export interface SupplySummary {
  label: string;
  count: number;
  icon: string;
}
