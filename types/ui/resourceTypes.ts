import type { GeocodeResult } from "@/lib/geocode";
import type { EmergencyEntity, EntityType, HelpRequest } from "../entity";

export interface ResourceFilterProps {
  visibleTypes: Set<EntityType>;
  onToggle: (type: EntityType) => void;
  onClose: () => void;
  centers: EmergencyEntity[];
  requests: HelpRequest[];
  /** Cuando el usuario busca un lugar desde el panel de filtros y lo selecciona */
  onSearchSelect?: (result: GeocodeResult) => void;
  /** Cuando el usuario selecciona un centro desde la lista del panel */
  onCenterSelect?: (center: EmergencyEntity) => void;
}

export interface ResourceModalProps {
  open: boolean;
  resources: ResourceItem[];
  onAdd: (resource: ResourceItem) => void;
  onUpdate: (index: number, resource: ResourceItem) => void;
  /** @deprecated use onUpdate instead */
  onToggle?: (index: number) => void;
  onClose: () => void;
  /** If set, opens modal already editing the resource at this index */
  editOnOpenIndex?: number;
}
