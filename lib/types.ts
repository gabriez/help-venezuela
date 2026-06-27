export type EntityType =
  | 'refugio'
  | 'hospital'
  | 'centro_acopio'
  | 'rescate'
  | 'comida'
  | 'agua'
  | 'medicamentos';

export type RequestType = Extract<EntityType, 'rescate' | 'comida' | 'agua' | 'medicamentos'>;

export interface Location {
  lat: number;
  lng: number;
}

export interface EmergencyEntity {
  id: string;
  type: EntityType;
  name: string;
  location: Location;
  phone?: string;
  description?: string;
  resources?: string[];
  activeRequests: number;
}

export interface HelpRequest {
  id: string;
  type: RequestType;
  title: string;
  location: Location;
  description: string;
  timestamp: string;
  status: 'active' | 'resolved';
}

export interface EntityConfig {
  type: EntityType;
  label: string;
  color: string;
}

export interface SupplySummary {
  label: string;
  count: number;
  color: string;
}
