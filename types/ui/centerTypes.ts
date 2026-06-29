import type { EmergencyEntity, EntityType } from "../entity";

export interface CenterFormProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (center: EmergencyEntity) => void;
  /** Si se pasa, el formulario arranca en modo edición con esos valores */
  initialCenter?: EmergencyEntity;
}

export interface FormState {
  name: string;
  type: EntityType | null;
  coords: { lat: number; lng: number } | null;
  address: string;
  phone: string;
  description: string;
  injuredCount: string;
  availableBeds: string;
  // Vehicle-specific
  personName: string;
  vehicleModel: string;
  vehicleType: string;
  actionType: string;
}

export type FormErrors = Partial<Record<keyof FormState, string>>;
