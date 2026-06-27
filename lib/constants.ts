import { EntityType } from '@/types/entity';
import type { EntityConfig, EmergencyEntity, HelpRequest, SupplySummary } from '@/types';

export const ENTITY_CONFIGS: Record<EntityType, EntityConfig> = {
  [EntityType.Shelter]: { type: EntityType.Shelter, label: 'Refugios', color: '#3b82f6', icon: 'building-2' },
  [EntityType.Hospital]: { type: EntityType.Hospital, label: 'Hospitales / Clínicas', color: '#10b981', icon: 'hospital' },
  [EntityType.Acopio]: { type: EntityType.Acopio, label: 'Centros de Acopio', color: '#f97316', icon: 'package' },
  [EntityType.Rescue]: { type: EntityType.Rescue, label: 'Rescate', color: '#ef4444', icon: 'triangle-alert' },
  [EntityType.Food]: { type: EntityType.Food, label: 'Comida', color: '#eab308', icon: 'utensils-crossed' },
  [EntityType.Water]: { type: EntityType.Water, label: 'Agua', color: '#06b6d4', icon: 'droplet' },
  [EntityType.Meds]: { type: EntityType.Meds, label: 'Medicamentos', color: '#84cc16', icon: 'pill' },
};

export const SUPPLY_SUMMARY: SupplySummary[] = [
  { label: 'Centros de Acopio', count: 2, icon: 'package' },
  { label: 'Alimentación', count: 3, icon: 'utensils-crossed' },
  { label: 'Agua Potable', count: 4, icon: 'droplet' },
];

export const ROUTES = {
  home: "/" as const,
  admin: "/admin" as const,
  adminLogin: "/admin/login" as const,
} as const;

export const SAMPLE_CENTERS: EmergencyEntity[] = [
  {
    id: 'ref-001',
    type: EntityType.Shelter,
    name: 'Refugio San Cristóbal',
    lat: 10.4806,
    lng: -66.9036,
    phone: '+58-212-555-0101',
    description:
      'Refugio habilitado en iglesia local. Capacidad: 80 personas. Cuenta con agua potable y alimentos no perecederos.',
    timestamp: '2026-06-26T00:00:00Z',
    resources: [
      { name: 'Agua potable', status: 'covered', timestamp: '2026-06-26T00:00:00Z' },
      { name: 'Alimentos', status: 'covered', timestamp: '2026-06-26T00:00:00Z' },
      { name: 'Camas', status: 'covered', timestamp: '2026-06-26T00:00:00Z' },
      { name: 'Kit médico', status: 'covered', timestamp: '2026-06-26T00:00:00Z' },
    ],
  },
  {
    id: 'ref-002',
    type: EntityType.Shelter,
    name: 'Refugio La Trinidad',
    lat: 10.4956,
    lng: -66.8536,
    phone: '+58-212-555-0102',
    description:
      'Polideportivo habilitado como refugio temporal. Capacidad: 200 personas.',
    timestamp: '2026-06-26T00:00:00Z',
    resources: [
      { name: 'Agua potable', status: 'covered', timestamp: '2026-06-26T00:00:00Z' },
      { name: 'Alimentos', status: 'covered', timestamp: '2026-06-26T00:00:00Z' },
      { name: 'Camas', status: 'covered', timestamp: '2026-06-26T00:00:00Z' },
      { name: 'Electricidad', status: 'covered', timestamp: '2026-06-26T00:00:00Z' },
    ],
  },
  {
    id: 'hos-001',
    type: EntityType.Hospital,
    name: 'Hospital Universitario de Caracas',
    lat: 10.4961,
    lng: -66.8983,
    phone: '+58-212-555-0201',
    description:
      'Hospital principal. Servicio de emergencias 24h. Disponibilidad limitada de insumos.',
    timestamp: '2026-06-26T00:00:00Z',
    resources: [
      { name: 'Emergencias', status: 'covered', timestamp: '2026-06-26T00:00:00Z' },
      { name: 'Cirugía', status: 'covered', timestamp: '2026-06-26T00:00:00Z' },
      { name: 'Pediatría', status: 'covered', timestamp: '2026-06-26T00:00:00Z' },
      { name: 'Farmacia', status: 'covered', timestamp: '2026-06-26T00:00:00Z' },
    ],
  },
  {
    id: 'hos-002',
    type: EntityType.Hospital,
    name: 'Clínica Popular Valencia',
    lat: 10.1621,
    lng: -68.0057,
    phone: '+58-241-555-0202',
    description:
      'Centro de salud comunitario. Atiende emergencias menores y consultas generales.',
    timestamp: '2026-06-26T00:00:00Z',
    resources: [
      { name: 'Consulta general', status: 'covered', timestamp: '2026-06-26T00:00:00Z' },
      { name: 'Emergencias', status: 'covered', timestamp: '2026-06-26T00:00:00Z' },
      { name: 'Farmacia básica', status: 'covered', timestamp: '2026-06-26T00:00:00Z' },
    ],
  },
  {
    id: 'acopio-001',
    type: EntityType.Acopio,
    name: 'Centro de Acopio Este',
    lat: 10.4856,
    lng: -66.8736,
    phone: '+58-212-555-0301',
    description:
      'Centro de acopio principal del este de Caracas. Recibiendo donaciones.',
    timestamp: '2026-06-26T00:00:00Z',
    resources: [
      { name: 'Alimentos', status: 'covered', timestamp: '2026-06-26T00:00:00Z' },
      { name: 'Ropa', status: 'covered', timestamp: '2026-06-26T00:00:00Z' },
      { name: 'Medicamentos', status: 'covered', timestamp: '2026-06-26T00:00:00Z' },
      { name: 'Agua', status: 'covered', timestamp: '2026-06-26T00:00:00Z' },
    ],
  },
  {
    id: 'acopio-002',
    type: EntityType.Acopio,
    name: 'Centro de Acopio Barquisimeto',
    lat: 10.0673,
    lng: -69.3325,
    phone: '+58-251-555-0302',
    description:
      'Punto de recolección en la gobernación. Necesitan transporte para distribución.',
    timestamp: '2026-06-26T00:00:00Z',
    resources: [
      { name: 'Alimentos', status: 'covered', timestamp: '2026-06-26T00:00:00Z' },
      { name: 'Agua', status: 'covered', timestamp: '2026-06-26T00:00:00Z' },
    ],
  },
];

export const SAMPLE_REQUESTS: HelpRequest[] = [
  {
    id: 'req-001',
    type: EntityType.Rescue,
    title: 'Familia atrapada en edificio colapsado',
    lat: 10.4906,
    lng: -66.8936,
    description:
      '5 personas atrapadas en tercer piso. 2 niños, 1 adulto mayor. Requieren rescate inmediato.',
    timestamp: '2026-06-26T14:30:00Z',
  },
  {
    id: 'req-003',
    type: EntityType.Rescue,
    title: 'Adulto mayor necesita evacuación',
    lat: 10.6452,
    lng: -71.6647,
    description:
      'Adulto mayor de 82 años en silla de ruedas. Tercer piso sin ascensor. Necesita evacuación.',
    timestamp: '2026-06-26T12:00:00Z',
  },
  {
    id: 'req-004',
    type: EntityType.Food,
    title: 'Familias sin acceso a alimentos',
    lat: 10.4606,
    lng: -66.9236,
    description:
      '15 familias en el sector no han recibido asistencia alimentaria en 3 días.',
    timestamp: '2026-06-26T10:00:00Z',
  },
  {
    id: 'req-005',
    type: EntityType.Water,
    title: 'Sin suministro de agua potable',
    lat: 10.5106,
    lng: -66.8836,
    description:
      'Tubería principal rota. 200 familias sin acceso a agua potable desde hace 2 días.',
    timestamp: '2026-06-26T08:00:00Z',
  },
  {
    id: 'req-006',
    type: EntityType.Meds,
    title: 'Necesitan insulina urgente',
    lat: 10.4656,
    lng: -66.8736,
    description:
      'Paciente diabético requiere insulina. Suministro agotado desde hace 24h.',
    timestamp: '2026-06-26T16:00:00Z',
  },
  {
    id: 'req-007',
    type: EntityType.Meds,
    title: 'Faltan antibióticos en comunidad',
    lat: 10.1701,
    lng: -68.0157,
    description:
      'Brote de infecciones respiratorias. Centro de salud local sin antibióticos.',
    timestamp: '2026-06-26T09:00:00Z',
  },
  {
    id: 'req-008',
    type: EntityType.Food,
    title: 'Sector 4 de Maracaibo sin alimentos',
    lat: 10.6382,
    lng: -71.6447,
    description:
      'Comercios cerrados por emergencia. 50 familias sin acceso a alimentos preparados.',
    timestamp: '2026-06-26T11:00:00Z',
  },
  {
    id: 'req-009',
    type: EntityType.Water,
    title: 'Estación de agua dañada',
    lat: 10.0703,
    lng: -69.3425,
    description:
      'Estación de bombeo averiada. 500 familias sin servicio de agua.',
    timestamp: '2026-06-26T07:00:00Z',
  },
];
