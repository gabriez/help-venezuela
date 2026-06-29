import type { EntityType } from "./entity";

export interface EntityConfig {
  type: EntityType;
  label: string;
  color: string;
  icon: string;
}

export type FilterState = Set<EntityType>;
