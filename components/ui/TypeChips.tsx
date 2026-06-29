"use client";

import type { LucideIcon } from "lucide-react";
import {
  Building2,
  Droplets,
  Hospital,
  Package,
  Pill,
  Siren,
  Truck,
  Users,
  Utensils,
} from "lucide-react";
import { ENTITY_CONFIGS } from "@/lib/constants";
import { EntityType } from "@/types";

interface TypeChipsProps {
  value: EntityType | null;
  onChange: (type: EntityType) => void;
  options?: EntityType[];
}

const ICON_MAP: Record<EntityType, LucideIcon> = {
  [EntityType.Shelter]: Building2,
  [EntityType.Hospital]: Hospital,
  [EntityType.Acopio]: Package,
  [EntityType.Rescue]: Siren,
  [EntityType.Food]: Utensils,
  [EntityType.Water]: Droplets,
  [EntityType.Meds]: Pill,
  [EntityType.Personnel]: Users,
  [EntityType.Vehicle]: Truck,
};

export default function TypeChips({
  value,
  onChange,
  options = [EntityType.Shelter, EntityType.Hospital, EntityType.Acopio],
}: TypeChipsProps) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((type) => {
        const config = ENTITY_CONFIGS[type];
        const IconComponent = ICON_MAP[type];
        const selected = value === type;

        return (
          <button
            key={type}
            type="button"
            onClick={() => onChange(type)}
            className={`
              flex items-center gap-2 h-12 px-4 rounded-lg border-2
              text-sm font-semibold transition-none
              ${
                selected
                  ? "border-current bg-current/10"
                  : "border-outline-variant text-on-surface-variant hover:bg-surface-container-high"
              }
            `}
            style={{
              borderColor: selected ? config.color : undefined,
              color: selected ? config.color : undefined,
            }}
          >
            <IconComponent size={18} />
            {config.label}
          </button>
        );
      })}
    </div>
  );
}
