import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  UserRole,
  AppTab,
  AssetCategory,
  AssetCondition,
  MunicipalAsset,
  CitizenComplaint,
  CitizenUser,
  WorkOrder,
  WorkOrderStatus,
  WardInfo,
  LandUsePolygon,
  FilterState,
  MapLayerVisibility,
  BasemapStyle,
  ChoroplethMode,
  ToastMessage,
  NotificationAlert,
  HousingSociety,
  ImportBatch,
  SystemSettings,
  Language,
  DateRangeFilter
} from '../types';
import {
  INITIAL_WARDS,
  INITIAL_LAND_USE_POLYGONS,
  INITIAL_ASSETS,
  INITIAL_COMPLAINTS,
  INITIAL_WORK_ORDERS,
  INITIAL_NOTIFICATIONS,
  RAIGARH_CENTER
} from '../data/mockMunicipalData';
import { HOUSING_SOCIETIES } from '../data/mockSocietiesData';

interface MunicipalContextType {
  role: UserRole;
  setRole: (role: UserRole) => void;
  activeTab: AppTab;
  setActiveTab: (tab: AppTab) => void;
  isNavCollapsed: boolean;
  toggleNavCollapse: () => void;
  isCommandPaletteOpen: boolean;
  setIsCommandPaletteOpen: (open: boolean) => void;
  isImportModalOpen: boolean;
  setIsImportModalOpen: (open: boolean) => void;
  toasts: ToastMessage[];
  addToast: (toast: Omit<ToastMessage, 'id' | 'timestamp'>) => void;
  dismissToast: (id: string) => void;
  notifications: NotificationAlert[];
  unreadNotificationCount: number;
  markNotificationRead: (id: string) => void;
  clearAllNotifications: () => void;
  pilotCity: string;
  wards: WardInfo[];
  landUsePolygons: LandUsePolygon[];
  assets: MunicipalAsset[];
  complaints: CitizenComplaint[];
  workOrders: WorkOrder[];
  selectedAsset: MunicipalAsset | null;
  setSelectedAsset: (asset: MunicipalAsset | null) => void;
  selectedComplaint: CitizenComplaint | null;
  setSelectedComplaint: (complaint: CitizenComplaint | null) => void;
  societies: HousingSociety[];
  selectedSociety: HousingSociety | null;
  setSelectedSociety: (society: HousingSociety | null) => void;
  flyToSociety: (society: HousingSociety) => void;
  isDrawerOpen: boolean;
  setIsDrawerOpen: (open: boolean) => void;
  isFieldSurveyModalOpen: boolean;
  surveyModalType: 'field_survey' | 'complaint';
  prefilledCoords: [number, number] | null;
  openSurveyModal: (type?: 'field_survey' | 'complaint', coords?: [number, number]) => void;
  closeSurveyModal: () => void;
  filters: FilterState;
  setFilters: React.Dispatch<React.SetStateAction<FilterState>>;
  resetFilters: () => void;
  layers: MapLayerVisibility;
  toggleLayer: (layer: keyof MapLayerVisibility) => void;
  basemapStyle: BasemapStyle;
  setBasemapStyle: (style: BasemapStyle) => void;
  choroplethMode: ChoroplethMode;
  setChoroplethMode: (mode: ChoroplethMode) => void;
  flyToLocation: [number, number] | null;
  setFlyToLocation: (loc: [number, number] | null) => void;
  flyToAsset: (asset: MunicipalAsset) => void;
  flyToWard: (ward: WardInfo) => void;
  // Spatial utilities
  findWardForCoordinates: (lat: number, lng: number) => WardInfo | null;
  findNearestAsset: (lat: number, lng: number, maxDistanceMeters?: number) => { asset: MunicipalAsset; distanceMeters: number } | null;
  // CRUD & Operations
  addAsset: (asset: Omit<MunicipalAsset, 'id' | 'isHighPriorityGap' | 'priorityScore' | 'citizenComplaintCount'>) => MunicipalAsset;
  importAssets: (newAssets: MunicipalAsset[], fileName?: string) => Promise<void>;
  bulkVerifyAssets: (assetIds: string[], surveyorName: string) => void;
  updateAssetCondition: (assetId: string, condition: AssetCondition, notes?: string) => void;
  flagAssetCondition: (assetId: string, reason: string, urgency?: 'high' | 'medium' | 'low') => Promise<{ success: boolean; error?: string }>;
  createWorkOrderFromAsset: (assetId: string, details: { title: string; description: string; priority: 'high' | 'medium' | 'low'; budget: number; contractor: string; dueDate: string }) => WorkOrder;
  updateWorkOrderStatus: (workOrderId: string, status: WorkOrderStatus, note?: string, actualSpent?: number) => void;
  bulkUpdateWorkOrders: (ids: string[], action: string, value: any) => Promise<void>;
  updateWorkOrderApproval: (workOrderId: string, approvalStatus: 'APPROVED' | 'REJECTED', notes?: string) => Promise<void>;
  addComplaint: (complaint: Omit<CitizenComplaint, 'id' | 'ticketNumber' | 'submittedAt' | 'upvotes' | 'status'>) => Promise<CitizenComplaint>;
  recentlyAddedComplaintIds: string[];
  recentlyAddedWorkOrderIds: string[];
  upvoteComplaint: (id: string) => void;
  linkComplaintToAsset: (complaintId: string, assetId: string) => void;
  updateComplaintStatus: (complaintId: string, status: CitizenComplaint['status'], reviewNote?: string) => void;
  submitFieldSurveyForComplaint: (complaintId: string, details?: { estimatedCost?: number; fieldNotes?: string }) => WorkOrder | null;
  convertComplaintToWorkOrder: (complaintId: string) => WorkOrder | null;
  resetAllData: () => void;
  // Dummy Citizen Session
  currentCitizen: CitizenUser | null;
  isCitizenAuthModalOpen: boolean;
  onCitizenAuthSuccess: (() => void) | null;
  openCitizenAuthModal: (onSuccess?: () => void) => void;
  closeCitizenAuthModal: () => void;
  signInCitizen: (data: { fullName: string; phone: string; wardId: number; wardName?: string }) => void;
  signOutCitizen: () => void;
  // Batches, Settings, i18n & Buffers
  importBatches: ImportBatch[];
  rollbackBatch: (batchId: string) => Promise<{ success: boolean; error?: string }>;
  systemSettings: SystemSettings;
  updateSystemSettings: (settings: Partial<SystemSettings>) => Promise<void>;
  updateWardConfig: (wardId: number, data: Partial<WardInfo>) => Promise<void>;
  resetPilotDemoData: () => Promise<void>;
  language: Language;
  setLanguage: (lang: Language) => void;
  bufferRadius: 300 | 500 | 1000;
  setBufferRadius: (radius: 300 | 500 | 1000) => void;
  dateRange: DateRangeFilter;
  setDateRange: (range: DateRangeFilter) => void;
  refreshState: () => Promise<void>;
}

const INITIAL_FILTERS: FilterState = {
  wardId: 'all',
  category: 'all',
  condition: 'all',
  onlyGaps: false,
  searchQuery: ''
};

const INITIAL_LAYERS: MapLayerVisibility = {
  wardBoundaries: true,
  landUseZoning: true,
  housingSocieties: true,
  assets: true,
  complaints: true,
  serviceGapBuffers: true,
  roads: true,
  drains: true,
  streetlights: true,
  parks: true,
  realisticBuildings: true,
  animatedTrees: true,
  trafficSimulation: true,
  waterDynamics: true,
  nightLighting: false
};

const DEFAULT_IMPORT_BATCHES: ImportBatch[] = [
  {
    id: 'BATCH-SEED-2026',
    fileName: 'raigarh_ward_01_04_baseline_gis.csv',
    uploadedBy: 'Commissioner Office (Pilot Launch)',
    timestamp: '2026-11-15T09:30:00.000Z',
    recordCount: INITIAL_ASSETS.length,
    status: 'ACTIVE',
    notes: 'Initial comprehensive spatial survey baseline for pilot wards in Raigarh.'
  }
];

const DEFAULT_SETTINGS: SystemSettings = {
  defaultChoropleth: 'DEFECT_DENSITY',
  defaultBufferRadiusMeters: 500,
  approvalCostThresholdInr: 25000,
  criticalComplaintsThreshold: 3,
  language: 'en',
  slaHours: {
    road: 48,
    drain: 24,
    streetlight: 12,
    park: 72
  }
};

const MunicipalContext = createContext<MunicipalContextType | undefined>(undefined);

// Spatial helpers
function isPointInPolygon(point: [number, number], polygon: [number, number][]): boolean {
  const [x, y] = point;
  let inside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const xi = polygon[i][0], yi = polygon[i][1];
    const xj = polygon[j][0], yj = polygon[j][1];
    const intersect = ((yi > y) !== (yj > y)) && (x < ((xj - xi) * (y - yi)) / (yj - yi) + xi);
    if (intersect) inside = !inside;
  }
  return inside;
}

function getDistanceMeters(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371e3;
  const φ1 = (lat1 * Math.PI) / 180;
  const φ2 = (lat2 * Math.PI) / 180;
  const Δφ = ((lat2 - lat1) * Math.PI) / 180;
  const Δλ = ((lon2 - lon1) * Math.PI) / 180;

  const a = Math.sin(Δφ / 2) * Math.sin(Δφ / 2) + Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

const MVP_STORAGE_KEY = 'urban360_mvp_v1';

function loadMvpState() {
  try {
    const raw = localStorage.getItem(MVP_STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // ignore
  }
  return null;
}

export const MunicipalProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const pilotCity = "Raigarh Municipal Corporation (Chhattisgarh)";
  const saved = React.useMemo(() => loadMvpState(), []);

  // Core state hydrated from localStorage or mockMunicipalData
  const [wards, setWards] = useState<WardInfo[]>(saved?.wards || INITIAL_WARDS);
  const landUsePolygons = INITIAL_LAND_USE_POLYGONS;
  const [assets, setAssets] = useState<MunicipalAsset[]>(saved?.assets || INITIAL_ASSETS);
  const [complaints, setComplaints] = useState<CitizenComplaint[]>(saved?.complaints || INITIAL_COMPLAINTS);
  const [workOrders, setWorkOrders] = useState<WorkOrder[]>(saved?.workOrders || INITIAL_WORK_ORDERS);
  const [societies, setSocieties] = useState<HousingSociety[]>(saved?.societies || HOUSING_SOCIETIES);
  const [importBatches, setImportBatches] = useState<ImportBatch[]>(saved?.importBatches || DEFAULT_IMPORT_BATCHES);
  const [systemSettings, setSystemSettings] = useState<SystemSettings>(saved?.systemSettings || DEFAULT_SETTINGS);
  const [currentCitizen, setCurrentCitizen] = useState<CitizenUser | null>(saved?.currentCitizen || null);
  const [isCitizenAuthModalOpen, setIsCitizenAuthModalOpen] = useState(false);
  const [onCitizenAuthSuccess, setOnCitizenAuthSuccess] = useState<(() => void) | null>(null);

  // Settings & preferences
  const [language, setLanguageState] = useState<Language>(saved?.systemSettings?.language || 'en');
  const [bufferRadius, setBufferRadius] = useState<300 | 500 | 1000>(saved?.systemSettings?.defaultBufferRadiusMeters || 500);
  const [dateRange, setDateRange] = useState<DateRangeFilter>('30D');

  // Role state
  const [role, setRoleState] = useState<UserRole>(saved?.role || 'ADMIN_COMMISSIONER');

  // Persist entire MVP state to localStorage on change
  useEffect(() => {
    try {
      localStorage.setItem(
        MVP_STORAGE_KEY,
        JSON.stringify({
          wards,
          assets,
          complaints,
          workOrders,
          societies,
          importBatches,
          systemSettings,
          currentCitizen,
          role
        })
      );
    } catch {
      // ignore storage quota errors
    }
  }, [wards, assets, complaints, workOrders, societies, importBatches, systemSettings, currentCitizen, role]);

  const setRole = (newRole: UserRole) => {
    setRoleState(newRole);
    // Notify backend session
    fetch('/api/auth/demo-switch', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ role: newRole })
    }).catch(console.error);

    addToast({
      type: 'info',
      title: 'Role Switched',
      message: `Operational view adapted to ${newRole.replace('_', ' ').toUpperCase()}`
    });
  };

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    updateSystemSettings({ language: lang });
  };

  // Navigation tab
  const [activeTab, setActiveTabState] = useState<AppTab>('map');
  const setActiveTab = (tab: AppTab) => setActiveTabState(tab);

  // Nav collapse state
  const [isNavCollapsed, setIsNavCollapsed] = useState<boolean>(false);
  const toggleNavCollapse = () => setIsNavCollapsed(prev => !prev);

  // Modals & UI
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState(false);
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);

  // Toasts
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const addToast = (toast: Omit<ToastMessage, 'id' | 'timestamp'>) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
    const newToast: ToastMessage = {
      ...toast,
      id,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
    };
    setToasts(prev => [newToast, ...prev].slice(0, 5));
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 4500);
  };

  const dismissToast = (id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  };

  // Notifications
  const [notifications, setNotifications] = useState<NotificationAlert[]>(INITIAL_NOTIFICATIONS);
  const markNotificationRead = (id: string) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
  };

  const clearAllNotifications = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
    addToast({
      type: 'info',
      title: 'Notifications Cleared',
      message: 'All notifications marked as read.'
    });
  };

  const unreadNotificationCount = notifications.filter(n => !n.read).length;

  // Map state & drawer
  const [selectedAsset, setSelectedAsset] = useState<MunicipalAsset | null>(null);
  const [selectedComplaint, setSelectedComplaint] = useState<CitizenComplaint | null>(null);
  const [selectedSociety, setSelectedSociety] = useState<HousingSociety | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isFieldSurveyModalOpen, setIsFieldSurveyModalOpen] = useState(false);
  const [surveyModalType, setSurveyModalType] = useState<'field_survey' | 'complaint'>('field_survey');
  const [prefilledCoords, setPrefilledCoords] = useState<[number, number] | null>(null);

  const [filters, setFilters] = useState<FilterState>(INITIAL_FILTERS);
  const resetFilters = () => setFilters(INITIAL_FILTERS);

  const [layers, setLayers] = useState<MapLayerVisibility>(INITIAL_LAYERS);
  const toggleLayer = (layer: keyof MapLayerVisibility) => {
    setLayers(prev => ({ ...prev, [layer]: !prev[layer] }));
  };

  const [basemapStyle, setBasemapStyle] = useState<BasemapStyle>('civic_light');
  const [choroplethMode, setChoroplethMode] = useState<ChoroplethMode>('none');
  const [flyToLocation, setFlyToLocation] = useState<[number, number] | null>(null);

  // Frontend-only MVP: no /api/state or EventSource network calls
  const refreshState = async () => {};

  const [recentlyAddedComplaintIds, setRecentlyAddedComplaintIds] = useState<string[]>([]);
  const [recentlyAddedWorkOrderIds, setRecentlyAddedWorkOrderIds] = useState<string[]>([]);

  const markRecentComplaint = (id: string) => {
    setRecentlyAddedComplaintIds(prev => (prev.includes(id) ? prev : [...prev, id]));
    setTimeout(() => {
      setRecentlyAddedComplaintIds(prev => prev.filter(x => x !== id));
    }, 5000);
  };

  const markRecentWorkOrder = (id: string) => {
    setRecentlyAddedWorkOrderIds(prev => (prev.includes(id) ? prev : [...prev, id]));
    setTimeout(() => {
      setRecentlyAddedWorkOrderIds(prev => prev.filter(x => x !== id));
    }, 5000);
  };

  const upsertComplaint = (c?: CitizenComplaint | null) => {
    if (!c) return;
    setComplaints(prev => {
      const idx = prev.findIndex(x => x.id === c.id);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = c;
        return next;
      }
      return [c, ...prev];
    });
  };

  const upsertWorkOrder = (wo?: WorkOrder | null) => {
    if (!wo) return;
    setWorkOrders(prev => {
      const idx = prev.findIndex(x => x.id === wo.id);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = wo;
        return next;
      }
      return [wo, ...prev];
    });
  };

  const upsertAsset = (a?: MunicipalAsset | null) => {
    if (!a) return;
    setAssets(prev => {
      const idx = prev.findIndex(x => x.id === a.id);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = a;
        return next;
      }
      return [a, ...prev];
    });
  };

  // Frontend-only MVP: local state is already persisted in localStorage
  useEffect(() => {}, []);

  // Map camera flights
  const flyToSociety = (soc: HousingSociety) => {
    setSelectedSociety(soc);
    setSelectedAsset(null);
    setSelectedComplaint(null);
    setIsDrawerOpen(true);
    setActiveTab('map');
    setBasemapStyle('google_satellite');
    setLayers(prev => ({ ...prev, housingSocieties: true }));
    setFlyToLocation(soc.coordinates);
    addToast({
      type: 'success',
      title: 'Google Maps Society View',
      message: `Navigated to ${soc.name} in Google Satellite Hybrid mode.`
    });
  };

  const flyToAsset = (asset: MunicipalAsset) => {
    setSelectedAsset(asset);
    setSelectedComplaint(null);
    setSelectedSociety(null);
    setIsDrawerOpen(true);
    setActiveTab('map');
    setFlyToLocation(asset.coordinates);
    addToast({
      type: 'info',
      title: 'Spatial Focus',
      message: `Centered map on ${asset.assetCode || asset.name}`
    });
  };

  const flyToWard = (ward: WardInfo) => {
    const lats = ward.boundary.map(p => p[0]);
    const lngs = ward.boundary.map(p => p[1]);
    const centerLat = (Math.min(...lats) + Math.max(...lats)) / 2;
    const centerLng = (Math.min(...lngs) + Math.max(...lngs)) / 2;
    setActiveTab('map');
    setFlyToLocation([centerLat, centerLng]);
    addToast({
      type: 'info',
      title: 'Ward Zoom',
      message: `Focused on ${ward.name} (${ward.population.toLocaleString('en-IN')} citizens)`
    });
  };

  // Spatial Utilities
  const findWardForCoordinates = (lat: number, lng: number): WardInfo | null => {
    for (const ward of wards) {
      if (isPointInPolygon([lat, lng], ward.boundary)) {
        return ward;
      }
    }
    return wards[0] || null;
  };

  const findNearestAsset = (lat: number, lng: number, maxDistanceMeters: number = 350): { asset: MunicipalAsset; distanceMeters: number } | null => {
    let nearest: MunicipalAsset | null = null;
    let minDistance = Infinity;

    for (const asset of assets) {
      const d = getDistanceMeters(lat, lng, asset.coordinates[0], asset.coordinates[1]);
      if (d < minDistance) {
        minDistance = d;
        nearest = asset;
      }
    }

    if (nearest && minDistance <= maxDistanceMeters) {
      return { asset: nearest, distanceMeters: Math.round(minDistance) };
    }
    return null;
  };

  const openSurveyModal = (type: 'field_survey' | 'complaint' = 'field_survey', coords?: [number, number]) => {
    setSurveyModalType(type);
    setPrefilledCoords(coords || RAIGARH_CENTER);
    setIsFieldSurveyModalOpen(true);
  };

  const closeSurveyModal = () => {
    setIsFieldSurveyModalOpen(false);
    setPrefilledCoords(null);
  };

  // CRUD Operations with SQLite API
  const addAsset = (assetData: Omit<MunicipalAsset, 'id' | 'isHighPriorityGap' | 'priorityScore' | 'citizenComplaintCount'>): MunicipalAsset => {
    const prefix = assetData.category.substring(0, 3).toUpperCase();
    const wardNum = String(assetData.wardId).padStart(2, '0');
    const seq = Math.floor(Math.random() * 800 + 100);
    const assetCode = `${prefix}-W${wardNum}-${seq}`;

    const newAsset: MunicipalAsset = {
      ...assetData,
      id: `AST-${prefix}-${Date.now().toString().slice(-4)}`,
      assetCode,
      isHighPriorityGap: assetData.condition === 'critical',
      priorityScore: assetData.condition === 'critical' ? 90 : 25,
      citizenComplaintCount: 0,
      provenance: 'FIELD_VERIFIED',
      verifiedBy: assetData.inspectorName || 'Field Surveyor',
      verifiedDate: new Date().toISOString().slice(0, 10),
      importBatchId: 'BATCH-MANUAL'
    };

    setAssets(prev => [newAsset, ...prev]);
    setSelectedAsset(newAsset);
    setIsDrawerOpen(true);

    fetch('/api/assets', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newAsset)
    }).catch(console.error);

    addToast({
      type: 'success',
      title: 'Asset Registered',
      message: `${newAsset.assetCode} added to Municipal Spatial Database.`
    });

    return newAsset;
  };

  const importAssets = async (newAssets: MunicipalAsset[], fileName: string = 'imported_records.csv') => {
    const applyLocalImport = () => {
      const batchId = `BATCH-${Date.now()}`;
      const tagged = newAssets.map(a => ({ ...a, importBatchId: batchId }));
      setAssets(prev => [...tagged, ...prev]);
      setImportBatches(prev => [
        {
          id: batchId,
          fileName,
          uploadedBy: 'Municipal GIS Operator',
          timestamp: new Date().toISOString(),
          recordCount: tagged.length,
          status: 'ACTIVE'
        },
        ...prev
      ]);
      addToast({
        type: 'success',
        title: 'Batch Records Imported',
        message: `Successfully indexed ${newAssets.length} municipal assets.`
      });
    };

    try {
      const res = await fetch('/api/import-batches', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fileName, assets: newAssets })
      });
      if (res.ok) {
        await refreshState();
        addToast({
          type: 'success',
          title: 'Batch Records Imported',
          message: `Successfully indexed ${newAssets.length} municipal assets into database.`
        });
      } else {
        applyLocalImport();
      }
    } catch {
      applyLocalImport();
    }
  };

  const rollbackBatch = async (batchId: string) => {
    const applyLocalRollback = () => {
      setAssets(prev => prev.filter(a => a.importBatchId !== batchId));
      setImportBatches(prev => prev.map(b => b.id === batchId ? { ...b, status: 'ROLLED_BACK' } : b));
    };

    try {
      const res = await fetch(`/api/import-batches/${batchId}/rollback`, { method: 'POST' });
      if (res.ok) {
        await refreshState();
        return { success: true };
      }
      if (res.status === 404 || res.status === 405) {
        applyLocalRollback();
        return { success: true };
      }
      const data = await res.json().catch(() => ({}));
      return { success: false, error: data.error || 'Rollback failed' };
    } catch {
      applyLocalRollback();
      return { success: true };
    }
  };

  const bulkVerifyAssets = (assetIds: string[], surveyorName: string) => {
    const today = new Date().toISOString().slice(0, 10);
    setAssets(prev => prev.map(a => assetIds.includes(a.id) ? { ...a, provenance: 'FIELD_VERIFIED', verifiedBy: surveyorName, verifiedDate: today } : a));

    fetch('/api/assets/bulk-verify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ assetIds, surveyorName })
    }).catch(console.error);

    addToast({
      type: 'success',
      title: 'Bulk Verification Completed',
      message: `${assetIds.length} assets certified by ${surveyorName}.`
    });
  };

  const updateAssetCondition = (assetId: string, condition: AssetCondition, notes?: string) => {
    setAssets(prev => prev.map(a => a.id === assetId ? { ...a, condition, notes: notes || a.notes } : a));
    if (selectedAsset?.id === assetId) {
      setSelectedAsset(prev => prev ? { ...prev, condition, notes: notes || prev.notes } : null);
    }

    fetch(`/api/assets/${assetId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ condition, notes })
    }).catch(console.error);

    addToast({
      type: 'info',
      title: 'Condition Updated',
      message: `Asset condition set to ${condition.toUpperCase()}`
    });
  };

  const flagAssetCondition = async (
    assetId: string,
    reason: string,
    urgency: 'high' | 'medium' | 'low' = 'medium'
  ): Promise<{ success: boolean; error?: string }> => {
    if (!reason.trim()) {
      return { success: false, error: 'Please provide a reason for flagging this asset.' };
    }
    try {
      const res = await fetch(`/api/assets/${assetId}/flag`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reason: reason.trim(), urgency })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        return { success: false, error: data.error || `Request failed (${res.status})` };
      }
      if (data.asset) upsertAsset(data.asset);
      addToast({
        type: 'success',
        title: 'Asset Flagged',
        message: 'Thank you! Your condition report has been logged in the Asset Registry.'
      });
      return { success: true };
    } catch {
      // Offline/static fallback
      setAssets(prev =>
        prev.map(a =>
          a.id === assetId
            ? {
                ...a,
                citizenComplaintCount: (a.citizenComplaintCount || 0) + 1,
                condition: urgency === 'high' ? 'critical' : a.condition
              }
            : a
        )
      );
      addToast({
        type: 'success',
        title: 'Asset Flagged',
        message: 'Your condition report has been logged.'
      });
      return { success: true };
    }
  };

  const createWorkOrderFromAsset = (
    assetId: string,
    details: { title: string; description: string; priority: 'high' | 'medium' | 'low'; budget: number; contractor: string; dueDate: string }
  ): WorkOrder => {
    const targetAsset = assets.find(a => a.id === assetId);
    const wardId = targetAsset?.wardId || 1;
    const wardName = targetAsset?.wardName || "Ward 1: Kotwali";
    const category = targetAsset?.category || "road";

    const seq = Math.floor(Math.random() * 800 + 100);
    const newWorkOrder: WorkOrder = {
      id: `WO-${Date.now()}`,
      workOrderNumber: `WO-2026-${seq}`,
      title: details.title,
      description: details.description,
      assetId,
      assetName: targetAsset?.name || "Municipal Infrastructure Asset",
      category,
      wardId,
      wardName,
      status: 'assigned',
      priority: details.priority,
      estimatedBudget: details.budget,
      assignedContractor: details.contractor,
      engineerInCharge: "Er. Rakesh Verma (Ward Field Engineer)",
      createdAt: new Date().toISOString(),
      dueDate: details.dueDate,
      approvalStatus: details.budget > systemSettings.approvalCostThresholdInr ? 'PENDING_APPROVAL' : 'APPROVED',
      progressLogs: [
        {
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          status: 'assigned',
          note: `Work order dispatched from GIS dossier (${targetAsset?.assetCode || assetId}).`,
          updatedBy: "Municipal Dispatcher",
          role: "Dispatcher"
        }
      ]
    };

    setWorkOrders(prev => [newWorkOrder, ...prev]);

    fetch('/api/work-orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newWorkOrder)
    }).catch(console.error);

    addToast({
      type: 'success',
      title: 'Work Order Dispatched',
      message: `${newWorkOrder.workOrderNumber} logged (₹${details.budget.toLocaleString('en-IN')})`
    });

    return newWorkOrder;
  };

  const updateWorkOrderStatus = (workOrderId: string, status: WorkOrderStatus, note?: string, actualSpent?: number) => {
    const targetWO = workOrders.find(wo => wo.id === workOrderId);
    if (!targetWO) return;

    setWorkOrders(prev => prev.map(wo => wo.id === workOrderId ? {
      ...wo,
      status,
      actualCost: actualSpent !== undefined ? actualSpent : wo.actualCost,
      resolvedAt: status === 'resolved' ? new Date().toISOString() : wo.resolvedAt
    } : wo));

    if (status === 'resolved') {
      if (targetWO.assetId) {
        setAssets(prev => prev.map(a => a.id === targetWO.assetId ? { ...a, condition: 'good', isHighPriorityGap: false } : a));
      }
      const nowIso = new Date().toISOString();
      setComplaints(prev => prev.map(c =>
        (targetWO.complaintId && c.id === targetWO.complaintId) || (targetWO.assetId && c.assetId === targetWO.assetId)
          ? { ...c, status: 'Resolved', resolvedAt: nowIso }
          : c
      ));
    }

    fetch(`/api/work-orders/${workOrderId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status, note, actualSpent })
    }).catch(console.error);

    addToast({
      type: status === 'resolved' ? 'success' : 'info',
      title: status === 'resolved' ? 'Work Order Resolved' : 'Status Updated',
      message: `${targetWO.workOrderNumber} updated to ${status.replace('_', ' ').toUpperCase()}`
    });
  };

  const bulkUpdateWorkOrders = async (ids: string[], action: string, value: any) => {
    setWorkOrders(prev => prev.map(wo => {
      if (!ids.includes(wo.id)) return wo;
      if (action === 'assign_contractor') return { ...wo, assignedContractor: value };
      if (action === 'set_priority') return { ...wo, priority: value };
      if (action === 'update_due_date') return { ...wo, dueDate: value };
      return wo;
    }));

    await fetch('/api/work-orders/bulk', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ids, action, value })
    }).catch(console.error);

    addToast({
      type: 'success',
      title: 'Bulk Action Applied',
      message: `Updated ${ids.length} work orders successfully.`
    });
  };

  const updateWorkOrderApproval = async (workOrderId: string, approvalStatus: 'APPROVED' | 'REJECTED', notes?: string) => {
    const targetWO = workOrders.find(w => w.id === workOrderId);
    const nowIso = new Date().toISOString();

    setWorkOrders(prev => prev.map(wo => {
      if (wo.id !== workOrderId) return wo;
      return {
        ...wo,
        approvalStatus,
        progressLogs: [
          ...(wo.progressLogs || []),
          {
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            status: wo.status,
            note:
              approvalStatus === 'APPROVED'
                ? `Approved by Municipal Commissioner. ${notes || 'Dispatched to Work Orders.'}`
                : `Revision requested by Commissioner. ${notes || ''}`,
            updatedBy: 'Municipal Commissioner',
            role: 'ADMIN_COMMISSIONER'
          }
        ]
      };
    }));

    if (approvalStatus === 'APPROVED' && targetWO) {
      if (targetWO.complaintId) {
        updateComplaintStatus(
          targetWO.complaintId,
          'Work Order Created',
          `Approved by Commissioner (${targetWO.workOrderNumber})`
        );
      }
      if (targetWO.assetId) {
        setAssets(prev => prev.map(a =>
          a.id === targetWO.assetId ? { ...a, linkedWorkOrderId: targetWO.id } : a
        ));
      }
      markRecentWorkOrder(targetWO.id);
    }
  };

  const addComplaint = async (
    complaintData: Omit<CitizenComplaint, 'id' | 'ticketNumber' | 'submittedAt' | 'upvotes' | 'status'>
  ): Promise<CitizenComplaint> => {
    const seq = Math.floor(1000 + Math.random() * 9000);
    const slaHours =
      complaintData.category === 'drain'
        ? 24
        : complaintData.category === 'streetlight'
        ? 12
        : complaintData.category === 'park'
        ? 72
        : 48;

    let linkedAssetId = complaintData.assetId;
    if (!linkedAssetId) {
      const nearest = findNearestAsset(complaintData.coordinates[0], complaintData.coordinates[1], 350);
      if (nearest) linkedAssetId = nearest.asset.id;
    }

    const nowIso = new Date().toISOString();
    const createdId = `CMP-${Date.now()}`;
    const ticketNumber = `RMC-GRV-2026-${seq}`;

    const created: CitizenComplaint = {
      ...complaintData,
      id: createdId,
      ticketNumber,
      assetId: linkedAssetId,
      status: 'Submitted',
      submittedAt: nowIso,
      upvotes: 1,
      slaDeadline: new Date(Date.now() + slaHours * 3600000).toISOString(),
      statusHistory: [
        {
          toStatus: 'Submitted',
          note: 'Grievance registered via Citizen Service Desk. Queued for Field Survey.',
          changedBy: complaintData.citizenName,
          createdAt: nowIso
        }
      ]
    };

    upsertComplaint(created);
    markRecentComplaint(created.id);

    if (linkedAssetId) {
      setAssets(prev =>
        prev.map(a =>
          a.id === linkedAssetId
            ? {
                ...a,
                citizenComplaintCount: (a.citizenComplaintCount || 0) + 1,
                condition: complaintData.urgency === 'high' ? 'critical' : a.condition,
                isHighPriorityGap: complaintData.urgency === 'high' ? true : a.isHighPriorityGap
              }
            : a
        )
      );
    }

    addToast({
      type: 'success',
      title: 'Grievance Registered',
      message: `Ticket #${created.ticketNumber} logged.`
    });
    return created;
  };

  const updateComplaintStatus = (
    complaintId: string,
    status: CitizenComplaint['status'],
    reviewNote?: string
  ) => {
    const nowIso = new Date().toISOString();
    setComplaints(prev =>
      prev.map(c => {
        if (c.id !== complaintId) return c;
        const history = c.statusHistory || [];
        return {
          ...c,
          status,
          resolvedAt: status === 'Resolved' ? nowIso : c.resolvedAt,
          statusHistory: [
            ...history,
            {
              fromStatus: c.status,
              toStatus: status,
              note: reviewNote || `Status updated to ${status}`,
              changedBy: role,
              createdAt: nowIso
            }
          ]
        };
      })
    );
    if (selectedComplaint?.id === complaintId) {
      setSelectedComplaint(prev => (prev ? { ...prev, status } : null));
    }
    addToast({
      type: 'info',
      title: 'Grievance Status Updated',
      message: `Complaint marked as ${status}.`
    });
  };

  const submitFieldSurveyForComplaint = (
    complaintId: string,
    details?: { estimatedCost?: number; fieldNotes?: string }
  ): WorkOrder | null => {
    const target = complaints.find(c => c.id === complaintId);
    if (!target) return null;

    const linkedAsset = target.assetId ? assets.find(a => a.id === target.assetId) : undefined;
    const seq = Math.floor(100 + Math.random() * 899);
    const estBudget =
      details?.estimatedCost && details.estimatedCost > 0
        ? details.estimatedCost
        : linkedAsset?.estimatedRepairCost && linkedAsset.estimatedRepairCost > 0
        ? linkedAsset.estimatedRepairCost
        : 45000;
    const nowIso = new Date().toISOString();

    const pendingWO: WorkOrder = {
      id: `WO-${Date.now()}`,
      workOrderNumber: `RMC-WO-${seq}`,
      title: `${target.title} (${target.ticketNumber})`,
      description: details?.fieldNotes ? `${target.description} — Field Audit: ${details.fieldNotes}` : target.description,
      assetId: linkedAsset?.id || `AST-W0${target.wardId}-GEN`,
      assetName: linkedAsset?.name || `${target.wardName} Civic Asset`,
      category: target.category,
      wardId: target.wardId,
      wardName: target.wardName,
      status: 'assigned',
      priority: target.urgency === 'high' ? 'high' : target.urgency === 'low' ? 'low' : 'medium',
      estimatedBudget: estBudget,
      assignedContractor: 'Raigarh ULB Rapid Response Maintenance Gang',
      engineerInCharge: 'Er. Rakesh Verma (Ward Field Engineer)',
      createdAt: nowIso,
      dueDate: target.slaDeadline || new Date(Date.now() + 48 * 3600000).toISOString(),
      approvalStatus: 'PENDING_APPROVAL',
      complaintId: target.id,
      progressLogs: [
        {
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          status: 'assigned',
          note: `Field survey completed. Sent to Commissioner Approvals (${target.ticketNumber}).`,
          updatedBy: 'Ward Field Engineer',
          role
        }
      ]
    };

    upsertWorkOrder(pendingWO);
    markRecentWorkOrder(pendingWO.id);
    updateComplaintStatus(
      target.id,
      'Under Review',
      `Field survey completed; ${pendingWO.workOrderNumber} sent to Commissioner Approvals.`
    );

    addToast({
      type: 'success',
      title: 'Field Survey Completed',
      message: `${pendingWO.workOrderNumber} sent to Commissioner Approvals.`
    });
    return pendingWO;
  };

  const convertComplaintToWorkOrder = (complaintId: string): WorkOrder | null => {
    const target = complaints.find(c => c.id === complaintId);
    if (!target) return null;

    const linkedAsset = target.assetId ? assets.find(a => a.id === target.assetId) : undefined;
    const seq = Math.floor(100 + Math.random() * 899);
    const estBudget = linkedAsset?.estimatedRepairCost && linkedAsset.estimatedRepairCost > 0
      ? linkedAsset.estimatedRepairCost
      : 35000;
    const nowIso = new Date().toISOString();

    const newWO: WorkOrder = {
      id: `WO-${Date.now()}`,
      workOrderNumber: `RMC-WO-${seq}`,
      title: `${target.title} (${target.ticketNumber})`,
      description: target.description,
      assetId: linkedAsset?.id || `AST-W0${target.wardId}-GEN`,
      assetName: linkedAsset?.name || `${target.wardName} Civic Asset`,
      category: target.category,
      wardId: target.wardId,
      wardName: target.wardName,
      status: 'assigned',
      priority: target.urgency === 'high' ? 'high' : target.urgency === 'low' ? 'low' : 'medium',
      estimatedBudget: estBudget,
      assignedContractor: 'Raigarh ULB Rapid Response Maintenance Gang',
      engineerInCharge: 'Er. Rakesh Verma (Ward Field Engineer)',
      createdAt: nowIso,
      dueDate: target.slaDeadline || new Date(Date.now() + 48 * 3600000).toISOString(),
      approvalStatus: estBudget > systemSettings.approvalCostThresholdInr ? 'PENDING_APPROVAL' : 'APPROVED',
      complaintId: target.id,
      progressLogs: [
        {
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          status: 'assigned',
          note: `Converted from citizen grievance ${target.ticketNumber}.`,
          updatedBy: 'Municipal Command Center',
          role
        }
      ]
    };

    upsertWorkOrder(newWO);
    markRecentWorkOrder(newWO.id);
    updateComplaintStatus(target.id, 'Work Order Created', `Linked to ${newWO.workOrderNumber}`);

    addToast({
      type: 'success',
      title: 'Work Order Dispatched',
      message: `${newWO.workOrderNumber} created from ${target.ticketNumber}.`
    });
    setActiveTab('work_orders');
    return newWO;
  };

  const openCitizenAuthModal = (onSuccess?: () => void) => {
    setOnCitizenAuthSuccess(() => onSuccess || null);
    setIsCitizenAuthModalOpen(true);
  };

  const closeCitizenAuthModal = () => {
    setIsCitizenAuthModalOpen(false);
    setOnCitizenAuthSuccess(null);
  };

  const signInCitizen = (data: { fullName: string; phone: string; wardId: number; wardName?: string }) => {
    const wardObj = wards.find(w => w.id === data.wardId);
    const user: CitizenUser = {
      id: `cit-${data.phone}`,
      fullName: data.fullName,
      phone: data.phone,
      wardId: data.wardId,
      wardName: data.wardName || wardObj?.name || `Ward ${data.wardId}`,
      registeredAt: new Date().toISOString()
    };
    setCurrentCitizen(user);
    addToast({
      type: 'success',
      title: 'Signed In as Citizen',
      message: `Welcome, ${user.fullName} (${user.wardName})`
    });
  };

  const signOutCitizen = () => {
    setCurrentCitizen(null);
    addToast({ type: 'info', title: 'Signed Out', message: 'Citizen session cleared.' });
  };

  const upvoteComplaint = (id: string) => {
    setComplaints(prev => prev.map(c => c.id === id ? { ...c, upvotes: c.upvotes + 1 } : c));
    fetch(`/api/complaints/${id}/upvote`, { method: 'POST' }).catch(console.error);
  };

  const linkComplaintToAsset = (complaintId: string, assetId: string) => {
    setComplaints(prev => prev.map(c => c.id === complaintId ? { ...c, assetId, status: 'Under Review' } : c));
    setAssets(prev => prev.map(a => a.id === assetId ? { ...a, citizenComplaintCount: a.citizenComplaintCount + 1 } : a));

    fetch(`/api/complaints/${complaintId}/link`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ assetId })
    }).catch(console.error);

    addToast({
      type: 'success',
      title: 'Spatially Linked',
      message: 'Complaint linked to asset in SQLite database.'
    });
  };

  const updateSystemSettings = async (updates: Partial<SystemSettings>) => {
    setSystemSettings(prev => ({ ...prev, ...updates }));
    await fetch('/api/settings', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updates)
    }).catch(console.error);
  };

  const updateWardConfig = async (wardId: number, data: Partial<WardInfo>) => {
    setWards(prev => prev.map(w => w.id === wardId ? { ...w, ...data } : w));
    await fetch(`/api/settings/wards/${wardId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    }).catch(console.error);
  };

  const resetPilotDemoData = async () => {
    try {
      localStorage.removeItem(MVP_STORAGE_KEY);
    } catch {
      // ignore
    }
    setWards(INITIAL_WARDS);
    setAssets(INITIAL_ASSETS);
    setComplaints(INITIAL_COMPLAINTS);
    setWorkOrders(INITIAL_WORK_ORDERS);
    setSocieties(HOUSING_SOCIETIES);
    setImportBatches(DEFAULT_IMPORT_BATCHES);
    setSystemSettings(DEFAULT_SETTINGS);
    setCurrentCitizen(null);
    setBufferRadius(500);
    setLanguageState('en');
    setSelectedAsset(null);
    setSelectedComplaint(null);
    setSelectedSociety(null);
    setIsDrawerOpen(false);
    addToast({
      type: 'info',
      title: 'Demo Data Reset',
      message: 'Restored all 5 wards, assets, complaints, work orders, and societies.'
    });
  };

  const resetAllData = () => {
    resetPilotDemoData();
  };

  return (
    <MunicipalContext.Provider
      value={{
        role,
        setRole,
        activeTab,
        setActiveTab,
        isNavCollapsed,
        toggleNavCollapse,
        isCommandPaletteOpen,
        setIsCommandPaletteOpen,
        isImportModalOpen,
        setIsImportModalOpen,
        toasts,
        addToast,
        dismissToast,
        notifications,
        unreadNotificationCount,
        markNotificationRead,
        clearAllNotifications,
        pilotCity,
        wards,
        landUsePolygons,
        assets,
        complaints,
        workOrders,
        selectedAsset,
        setSelectedAsset,
        selectedComplaint,
        setSelectedComplaint,
        societies,
        selectedSociety,
        setSelectedSociety,
        flyToSociety,
        isDrawerOpen,
        setIsDrawerOpen,
        isFieldSurveyModalOpen,
        surveyModalType,
        prefilledCoords,
        openSurveyModal,
        closeSurveyModal,
        filters,
        setFilters,
        resetFilters,
        layers,
        toggleLayer,
        basemapStyle,
        setBasemapStyle,
        choroplethMode,
        setChoroplethMode,
        flyToLocation,
        setFlyToLocation,
        flyToAsset,
        flyToWard,
        findWardForCoordinates,
        findNearestAsset,
        addAsset,
        importAssets,
        bulkVerifyAssets,
        updateAssetCondition,
        flagAssetCondition,
        createWorkOrderFromAsset,
        updateWorkOrderStatus,
        bulkUpdateWorkOrders,
        updateWorkOrderApproval,
        addComplaint,
        recentlyAddedComplaintIds,
        recentlyAddedWorkOrderIds,
        upvoteComplaint,
        linkComplaintToAsset,
        updateComplaintStatus,
        submitFieldSurveyForComplaint,
        convertComplaintToWorkOrder,
        resetAllData,
        currentCitizen,
        isCitizenAuthModalOpen,
        onCitizenAuthSuccess,
        openCitizenAuthModal,
        closeCitizenAuthModal,
        signInCitizen,
        signOutCitizen,
        importBatches,
        rollbackBatch,
        systemSettings,
        updateSystemSettings,
        updateWardConfig,
        resetPilotDemoData,
        language,
        setLanguage,
        bufferRadius,
        setBufferRadius,
        dateRange,
        setDateRange,
        refreshState
      }}
    >
      {children}
    </MunicipalContext.Provider>
  );
};

export const useMunicipal = () => {
  const context = useContext(MunicipalContext);
  if (!context) {
    throw new Error('useMunicipal must be used within a MunicipalProvider');
  }
  return context;
};
