import type { EntityConfig, EmergencyEntity, HelpRequest, SupplySummary } from './types';

export const ENTITY_CONFIGS: Record<string, EntityConfig> = {
  refugio: { type: 'refugio', label: 'Refugios', color: '#3b82f6' },
  hospital: { type: 'hospital', label: 'Hospitales / Clínicas', color: '#10b981' },
  centro_acopio: { type: 'centro_acopio', label: 'Centros de Acopio', color: '#f97316' },
  rescate: { type: 'rescate', label: 'Rescate', color: '#ef4444' },
  comida: { type: 'comida', label: 'Comida', color: '#eab308' },
  agua: { type: 'agua', label: 'Agua', color: '#06b6d4' },
  medicamentos: { type: 'medicamentos', label: 'Medicamentos', color: '#84cc16' },
};

export const SUPPLY_SUMMARY: SupplySummary[] = [
  { label: 'Centros de Acopio', count: 2, color: '#f97316' },
  { label: 'Alimentación', count: 3, color: '#eab308' },
  { label: 'Agua Potable', count: 4, color: '#06b6d4' },
];

export const SAMPLE_CENTERS: EmergencyEntity[] = [
  {
    id: 'ref-001',
    type: 'refugio',
    name: 'Refugio San Cristóbal',
    location: { lat: 10.4806, lng: -66.9036 },
    phone: '+58-212-555-0101',
    description:
      'Refugio habilitado en iglesia local. Capacidad: 80 personas. Cuenta con agua potable y alimentos no perecederos.',
    resources: ['Agua potable', 'Alimentos', 'Camas', 'Kit médico'],
    activeRequests: 3,
  },
  {
    id: 'ref-002',
    type: 'refugio',
    name: 'Refugio La Trinidad',
    location: { lat: 10.4956, lng: -66.8536 },
    phone: '+58-212-555-0102',
    description:
      'Polideportivo habilitado como refugio temporal. Capacidad: 200 personas.',
    resources: ['Agua potable', 'Alimentos', 'Camas', 'Electricidad'],
    activeRequests: 5,
  },
  {
    id: 'hos-001',
    type: 'hospital',
    name: 'Hospital Universitario de Caracas',
    location: { lat: 10.4961, lng: -66.8983 },
    phone: '+58-212-555-0201',
    description:
      'Hospital principal. Servicio de emergencias 24h. Disponibilidad limitada de insumos.',
    resources: ['Emergencias', 'Cirugía', 'Pediatría', 'Farmacia'],
    activeRequests: 8,
  },
  {
    id: 'hos-002',
    type: 'hospital',
    name: 'Clínica Popular Valencia',
    location: { lat: 10.1621, lng: -68.0057 },
    phone: '+58-241-555-0202',
    description:
      'Centro de salud comunitario. Atiende emergencias menores y consultas generales.',
    resources: ['Consulta general', 'Emergencias', 'Farmacia básica'],
    activeRequests: 3,
  },
  {
    id: 'acopio-001',
    type: 'centro_acopio',
    name: 'Centro de Acopio Este',
    location: { lat: 10.4856, lng: -66.8736 },
    phone: '+58-212-555-0301',
    description:
      'Centro de acopio principal del este de Caracas. Recibiendo donaciones.',
    resources: ['Alimentos', 'Ropa', 'Medicamentos', 'Agua'],
    activeRequests: 2,
  },
  {
    id: 'acopio-002',
    type: 'centro_acopio',
    name: 'Centro de Acopio Barquisimeto',
    location: { lat: 10.0673, lng: -69.3325 },
    phone: '+58-251-555-0302',
    description:
      'Punto de recolección en la gobernación. Necesitan transporte para distribución.',
    resources: ['Alimentos', 'Agua'],
    activeRequests: 1,
  },
];

export const SAMPLE_REQUESTS: HelpRequest[] = [
  {
    id: 'req-001',
    type: 'rescate',
    title: 'Familia atrapada en edificio colapsado',
    location: { lat: 10.4906, lng: -66.8936 },
    description:
      '5 personas atrapadas en tercer piso. 2 niños, 1 adulto mayor. Requieren rescate inmediato.',
    timestamp: '2026-06-26T14:30:00Z',
    status: 'active',
  },
  {
    id: 'req-003',
    type: 'rescate',
    title: 'Adulto mayor necesita evacuación',
    location: { lat: 10.6452, lng: -71.6647 },
    description:
      'Adulto mayor de 82 años en silla de ruedas. Tercer piso sin ascensor. Necesita evacuación.',
    timestamp: '2026-06-26T12:00:00Z',
    status: 'active',
  },
  {
    id: 'req-004',
    type: 'comida',
    title: 'Familias sin acceso a alimentos',
    location: { lat: 10.4606, lng: -66.9236 },
    description:
      '15 familias en el sector no han recibido asistencia alimentaria en 3 días.',
    timestamp: '2026-06-26T10:00:00Z',
    status: 'active',
  },
  {
    id: 'req-005',
    type: 'agua',
    title: 'Sin suministro de agua potable',
    location: { lat: 10.5106, lng: -66.8836 },
    description:
      'Tubería principal rota. 200 familias sin acceso a agua potable desde hace 2 días.',
    timestamp: '2026-06-26T08:00:00Z',
    status: 'active',
  },
  {
    id: 'req-006',
    type: 'medicamentos',
    title: 'Necesitan insulina urgente',
    location: { lat: 10.4656, lng: -66.8736 },
    description:
      'Paciente diabético requiere insulina. Suministro agotado desde hace 24h.',
    timestamp: '2026-06-26T16:00:00Z',
    status: 'active',
  },
  {
    id: 'req-007',
    type: 'medicamentos',
    title: 'Faltan antibióticos en comunidad',
    location: { lat: 10.1701, lng: -68.0157 },
    description:
      'Brote de infecciones respiratorias. Centro de salud local sin antibióticos.',
    timestamp: '2026-06-26T09:00:00Z',
    status: 'active',
  },
  {
    id: 'req-008',
    type: 'comida',
    title: 'Sector 4 de Maracaibo sin alimentos',
    location: { lat: 10.6382, lng: -71.6447 },
    description:
      'Comercios cerrados por emergencia. 50 familias sin acceso a alimentos preparados.',
    timestamp: '2026-06-26T11:00:00Z',
    status: 'active',
  },
  {
    id: 'req-009',
    type: 'agua',
    title: 'Estación de agua dañada',
    location: { lat: 10.0703, lng: -69.3425 },
    description:
      'Estación de bombeo averiada. 500 familias sin servicio de agua.',
    timestamp: '2026-06-26T07:00:00Z',
    status: 'active',
  },
];
