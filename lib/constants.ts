import { EntityType } from "@/types/entity";
import type { EntityConfig, SupplySummary } from "@/types";

export const ENTITY_CONFIGS: Record<EntityType, EntityConfig> = {
	[EntityType.Shelter]: {
		type: EntityType.Shelter,
		label: "Refugios",
		color: "#3b82f6",
		icon: "building-2",
	},
	[EntityType.Hospital]: {
		type: EntityType.Hospital,
		label: "Hospitales / Clínicas",
		color: "#10b981",
		icon: "hospital",
	},
	[EntityType.Acopio]: {
		type: EntityType.Acopio,
		label: "Centros de Acopio",
		color: "#f97316",
		icon: "package",
	},
	[EntityType.Rescue]: {
		type: EntityType.Rescue,
		label: "Rescate",
		color: "#ef4444",
		icon: "triangle-alert",
	},
	[EntityType.Food]: {
		type: EntityType.Food,
		label: "Comida",
		color: "#eab308",
		icon: "utensils-crossed",
	},
	[EntityType.Water]: {
		type: EntityType.Water,
		label: "Agua",
		color: "#06b6d4",
		icon: "droplet",
	},
	[EntityType.Meds]: {
		type: EntityType.Meds,
		label: "Medicamentos",
		color: "#84cc16",
		icon: "pill",
	},
};

export const SUPPLY_SUMMARY: SupplySummary[] = [
	{ label: "Centros de Acopio", count: 2, icon: "package" },
	{ label: "Alimentación", count: 3, icon: "utensils-crossed" },
	{ label: "Agua Potable", count: 4, icon: "droplet" },
];

export const ROUTES = {
	home: "/" as const,
	admin: "/admin" as const,
	adminLogin: "/admin/login" as const,
} as const;


