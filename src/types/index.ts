export type UserRole =
  | 'ADMIN_COMMISSIONER'
  | 'TOWN_PLANNER'
  | 'FIELD_ENGINEER'
  | 'CITIZEN_DESK'
  | 'citizen'
  | 'commissioner'
  | 'town_planner'
  | 'field_engineer'
  | 'citizen_helpdesk';

export type AppTab =
  | 'map'
  | 'registry'
  | 'work_orders'
  | 'complaints'
  | 'field_survey'
  | 'analytics'
  | 'approvals'
  | 'settings'
  | 'import_history';

export type DateRangeFilter = '7D' | '30D' | 'QUARTER';

export type Language = 'en' | 'hi';

export type AssetCategory = 'road' | 'drain' | 'streetlight' | 'park';

export type AssetCondition = 'good' | 'fair' | 'critical';

export type LandUseZone = 'Residential' | 'Commercial' | 'Industrial' | 'Public Green' | 'Unplanned';

export type WorkOrderStatus = 'pending_approval' | 'assigned' | 'in_progress' | 'resolved';

export type PriorityLevel = 'critical' | 'high' | 'medium' | 'low';

export type BasemapStyle =
  | 'civic_light'
  | 'google_streets'
  | 'google_satellite'
  | 'google_terrain'
  | 'google_traffic'
  | 'satellite'
  | 'high_contrast'
  | 'digital_twin'
  | 'blueprint';

export type ChoroplethMode = 'none' | 'critical_assets' | 'complaints';

export interface ToastMessage {
  id: string;
  type: 'success' | 'info' | 'warning' | 'error';
  title: string;
  message: string;
  timestamp: string;
}

export interface NotificationAlert {
  id: string;
  title: string;
  description: string;
  wardId?: number;
  severity: 'critical' | 'warning' | 'info';
  timestamp: string;
  read: boolean;
  targetCoordinates?: [number, number];
  targetAssetId?: string;
  targetTab?: AppTab;
}

export interface WardInfo {
  id: number;
  name: string;
  code: string;
  councillor: string;
  population: number;
  areaSqKm: number;
  populationDensity: number; // persons/sq km
  healthScore: number; // 0 - 100%
  color: string;
  boundary: [number, number][]; // GeoJSON-like LatLng polygon coordinates
  baselineAvgResolutionDays: number; // e.g. 14.5 days pre-pilot baseline
  monthlyBudgetInr: number; // e.g. 3500000 ₹
}

export interface LandUsePolygon {
  id: string;
  name: string;
  zone: LandUseZone;
  wardId: number;
  color: string;
  opacity: number;
  coordinates: [number, number][];
}

export interface MunicipalAsset {
  id: string;
  assetCode?: string;
  name: string;
  category: AssetCategory;
  wardId: number;
  wardName: string;
  coordinates: [number, number]; // [lat, lng]
  landUseZone: LandUseZone;
  condition: AssetCondition;
  lastSurveyDate: string;
  inspectorName: string;
  estimatedRepairCost: number; // in INR ₹
  specifications: Record<string, string | number>;
  isHighPriorityGap: boolean;
  priorityScore: number; // 1-100
  priorityReason?: string;
  linkedWorkOrderId?: string;
  citizenComplaintCount: number;
  photoUrl?: string;
  notes?: string;
  provenance?: 'FIELD_VERIFIED' | 'LEGACY_CSV';
  verifiedBy?: string;
  verifiedDate?: string;
  importBatchId?: string;
}

export interface CitizenComplaint {
  id: string;
  ticketNumber: string;
  title: string;
  description: string;
  category: AssetCategory;
  wardId: number;
  wardName: string;
  assetId?: string;
  citizenName: string;
  phone: string;
  coordinates: [number, number];
  urgency: 'high' | 'medium' | 'low';
  status: 'Submitted' | 'Under Review' | 'Work Order Created' | 'Resolved';
  submittedAt: string;
  upvotes: number;
  photoUrl?: string;
  citizenId?: string;
  slaDeadline?: string;
  resolvedAt?: string;
  statusHistory?: {
    fromStatus?: string;
    toStatus: string;
    note?: string;
    changedBy: string;
    createdAt: string;
  }[];
}

export interface CitizenUser {
  id: string;
  fullName: string;
  phone: string;
  wardId: number;
  wardName: string;
  registeredAt: string;
}

export interface ProgressLog {
  timestamp: string;
  status: WorkOrderStatus;
  note: string;
  updatedBy: string;
  role: string;
}

export interface WorkOrder {
  id: string;
  workOrderNumber: string;
  title: string;
  description: string;
  assetId: string;
  assetName: string;
  category: AssetCategory;
  wardId: number;
  wardName: string;
  status: WorkOrderStatus;
  priority: 'critical' | 'high' | 'medium' | 'low';
  estimatedBudget: number; // in INR
  estimatedCost?: number;
  budget?: number;
  actualSpent?: number;
  actualCost?: number;
  assignedContractor: string;
  engineerInCharge: string;
  createdAt: string;
  dueDate: string;
  resolvedAt?: string;
  approvalStatus?: 'PENDING_APPROVAL' | 'APPROVED' | 'REJECTED';
  complaintId?: string;
  progressLogs: ProgressLog[];
}

export interface ImportBatch {
  id: string;
  fileName: string;
  uploadedBy: string;
  timestamp: string;
  recordCount: number;
  status: 'ACTIVE' | 'ROLLED_BACK';
  notes?: string;
}

export interface AssetCategoryInfo {
  id: AssetCategory;
  name: string;
  defaultSlaHours: number;
  approvalCostThreshold: number;
  icon: string;
}

export interface SystemSettings {
  defaultChoropleth: 'DEFECT_DENSITY' | 'GRIEVANCE_VOLUME' | 'critical_assets' | 'complaints' | 'none';
  defaultBufferRadiusMeters: 300 | 500 | 1000;
  approvalCostThresholdInr: number;
  criticalComplaintsThreshold: number;
  language: Language;
  slaHours?: {
    road: number;
    drain: number;
    streetlight: number;
    park: number;
  };
}

export interface FilterState {
  wardId: number | 'all';
  category: AssetCategory | 'all';
  condition: AssetCondition | 'all';
  onlyGaps: boolean;
  searchQuery: string;
}

export interface MapLayerVisibility {
  wardBoundaries: boolean;
  landUseZoning: boolean;
  housingSocieties: boolean;
  assets: boolean;
  complaints: boolean;
  serviceGapBuffers: boolean;
  roads: boolean;
  drains: boolean;
  streetlights: boolean;
  parks: boolean;
  realisticBuildings: boolean;
  animatedTrees: boolean;
  trafficSimulation: boolean;
  waterDynamics: boolean;
  nightLighting: boolean;
}

export interface RealisticBuilding {
  id: string;
  name: string;
  type: 'government' | 'hospital' | 'commercial' | 'transit' | 'industrial' | 'civic';
  wardId: number;
  coordinates: [number, number];
  floors: number;
  heightMeters: number;
  occupancy: string;
  footprint: [number, number][];
  architecturalStyle: string;
  statusText: string;
  solarCapacityKw?: number;
}

export interface RealisticTreeCluster {
  id: string;
  name: string;
  species: string;
  treeCount: number;
  canopyDiameterMeters: number;
  coordinates: [number, number];
  carbonOffsetKgYear: number;
  avgAgeYears: number;
  wardId: number;
}

export interface RealisticTransitRoute {
  id: string;
  corridorName: string;
  wardId: number;
  coordinates: [number, number][];
  speedKmph: number;
  trafficStatus: 'free_flow' | 'moderate' | 'congested';
}

export interface RealisticWaterBody {
  id: string;
  name: string;
  coordinates: [number, number][];
  type: 'river' | 'canal';
  depthMeters: number;
  flowRateCusecs: number;
  waterQualityIndex: number;
}

export interface RealisticCadastralParcel {
  id: string;
  khasraNo: string;
  wardId: number;
  wardName: string;
  coordinates: [number, number]; // center marker
  boundary: [number, number][]; // ground boundary
  extrudedRoof: [number, number][]; // 3D isometric roof boundary (offset north-east)
  areaSqM: number;
  heightMeters: number;
  fsi: number;
  zoning: string;
  ownerType: string;
  taxStatus: string;
  annualTaxInr: number;
  elevationMsl: number; // meters above sea level
  landUseColor: string;
}

export interface CadastralElevationIsobar {
  id: string;
  elevationM: number;
  center: [number, number];
  radiusMeters: number;
  strokeColor: string;
  label: string;
}

export interface RealisticStateHighway {
  id: string;
  name: string;
  code: string; // "NH-49", "SH-2", etc.
  type: 'national' | 'state' | 'bypass';
  coordinates: [number, number][];
  shieldPosition: [number, number];
  color: string;
  description: string;
  speedLimitKmph: number;
  width?: number;
}

export interface RealisticStateMilestone {
  id: string;
  state: string; // "Chhattisgarh"
  title: string;
  km: number;
  highwayCode: string;
  coordinates: [number, number];
  type: 'state_border' | 'national_highway' | 'state_pwd';
  nextCity?: string;
  distanceToNextKm?: number;
  authority?: string;
}

export interface SocietyGate {
  id: string;
  name: string;
  coordinates: [number, number];
  type: 'main' | 'emergency' | 'service';
  security24x7: boolean;
}

export interface SocietyInternalAsset {
  id: string;
  name: string;
  category: 'water' | 'power' | 'park' | 'security' | 'drain' | 'road';
  coordinates: [number, number];
  status: 'operational' | 'maintenance_required';
  conditionNotes?: string;
}

export interface HousingSociety {
  id: string;
  name: string;
  shortName: string;
  registrationNo: string;
  wardId: number;
  wardName: string;
  coordinates: [number, number]; // Centroid [lat, lng]
  boundary: [number, number][]; // GeoJSON-like Polygon
  totalPlots: number;
  totalFlats: number;
  estimatedResidents: number;
  establishedYear: number;
  rwaPresident: string;
  rwaContactPhone: string;
  infrastructureHealthScore: number; // 0 - 100%
  color: string;
  gates: SocietyGate[];
  internalAssets: SocietyInternalAsset[];
  description: string;
  googleMapsPlaceQuery?: string;
}
