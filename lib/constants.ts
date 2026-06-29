import type { EntityConfig } from "@/types";
import { EntityType } from "@/types/entity";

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
  [EntityType.Personnel]: {
    type: EntityType.Personnel,
    label: "Personal de Ayuda",
    color: "#a855f7",
    icon: "users",
  },
  [EntityType.Vehicle]: {
    type: EntityType.Vehicle,
    label: "Vehículo de Apoyo",
    color: "#f59e0b",
    icon: "truck",
  },
};

export const ROUTES = {
  home: "/" as const,
  admin: "/admin" as const,
  adminLogin: "/admin/login" as const,
} as const;
