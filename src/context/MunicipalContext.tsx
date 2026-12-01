import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  UserRole,
  AppTab,
  AssetCategory,
  AssetCondition,
  MunicipalAsset,
  CitizenComplaint,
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
  resetAllData: () => void;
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

export const MunicipalProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const pilotCity = "Raigarh Municipal Corporation (Chhattisgarh)";

  // Core state loaded from SQLite API
  const [wards, setWards] = useState<WardInfo[]>(INITIAL_WARDS);
  const landUsePolygons = INITIAL_LAND_USE_POLYGONS;
  const [assets, setAssets] = useState<MunicipalAsset[]>(INITIAL_ASSETS);
  const [complaints, setComplaints] = useState<CitizenComplaint[]>(INITIAL_COMPLAINTS);
  const [workOrders, setWorkOrders] = useState<WorkOrder[]>(INITIAL_WORK_ORDERS);
  const [societies, setSocieties] = useState<HousingSociety[]>(HOUSING_SOCIETIES);
  const [importBatches, setImportBatches] = useState<ImportBatch[]>(DEFAULT_IMPORT_BATCHES);
  const [systemSettings, setSystemSettings] = useState<SystemSettings>(DEFAULT_SETTINGS);

  // Settings & preferences
  const [language, setLanguageState] = useState<Language>('en');
  const [bufferRadius, setBufferRadius] = useState<300 | 500 | 1000>(500);
  const [dateRange, setDateRange] = useState<DateRangeFilter>('30D');

  // Role state
  const [role, setRoleState] = useState<UserRole>('ADMIN_COMMISSIONER');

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

  // Sync state from SQLite API
  const refreshState = async () => {
    try {
      const res = await fetch('/api/state');
      if (res.ok) {
        const data = await res.json();
        if (data.wards) setWards(data.wards);
        if (data.assets) setAssets(data.assets);
        if (data.complaints) setComplaints(data.complaints);
        if (data.workOrders) setWorkOrders(data.workOrders);
        if (data.societies) setSocieties(data.societies);
        if (data.importBatches) setImportBatches(data.importBatches);
        if (data.settings) {
          setSystemSettings(data.settings);
          if (data.settings.language) setLanguageState(data.settings.language);
          if (data.settings.defaultBufferRadiusMeters) setBufferRadius(data.settings.defaultBufferRadiusMeters);
          if (data.settings.defaultChoropleth === 'DEFECT_DENSITY') setChoroplethMode('critical_assets');
          else if (data.settings.defaultChoropleth === 'GRIEVANCE_VOLUME') setChoroplethMode('complaints');
        }
      }
    } catch (err) {
      console.warn('API sync warning (using in-memory fallback):', err);
    }
  };

  useEffect(() => {
    refreshState();
  }, []);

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

  // Real-time SSE listener with 5s polling fallback
  useEffect(() => {
    let pollTimer: ReturnType<typeof setInterval> | null = null;
    let es: EventSource | null = null;

    const startPolling = () => {
      if (!pollTimer) {
        pollTimer = setInterval(refreshState, 5000);
      }
    };

    try {
      es = new EventSource('/api/events');

      es.addEventListener('complaint.created', (e: MessageEvent) => {
        try {
          const data = JSON.parse(e.data);
          if (data.complaint) {
            upsertComplaint(data.complaint);
            markRecentComplaint(data.complaint.id);
            const isCritical = data.complaint.urgency === 'high' || data.asset?.condition === 'critical';
            const targetTab = data.workOrder?.approvalStatus === 'PENDING_APPROVAL' ? 'approvals' : 'complaints';
            setNotifications(prev => [
              {
                id: `notif-${data.complaint.id}`,
                title: `New Grievance ${data.complaint.ticketNumber}`,
                description: `${data.complaint.title} in ${data.complaint.wardName}`,
                timestamp: 'Just now',
                severity: isCritical ? 'critical' : 'warning',
                read: false,
                wardId: data.complaint.wardId,
                targetTab,
                targetCoordinates: data.complaint.coordinates
              },
              ...prev
            ]);
            addToast({
              type: isCritical ? 'warning' : 'info',
              title: `New grievance ${data.complaint.ticketNumber} in ${data.complaint.wardName}`,
              message: data.workOrder
                ? `Auto-linked work order ${data.workOrder.workOrderNumber} created.`
                : data.complaint.title
            });
          }
          if (data.asset) upsertAsset(data.asset);
          if (data.workOrder) {
            upsertWorkOrder(data.workOrder);
            markRecentWorkOrder(data.workOrder.id);
          }
        } catch {
          refreshState();
        }
      });

      es.addEventListener('complaint.updated', (e: MessageEvent) => {
        try {
          const data = JSON.parse(e.data);
          if (data.complaint) upsertComplaint(data.complaint);
          if (data.asset) upsertAsset(data.asset);
          if (data.workOrder) upsertWorkOrder(data.workOrder);
        } catch {
          refreshState();
        }
      });

      es.addEventListener('workorder.created', (e: MessageEvent) => {
        try {
          const data = JSON.parse(e.data);
          if (data.workOrder) {
            upsertWorkOrder(data.workOrder);
            markRecentWorkOrder(data.workOrder.id);
          }
        } catch {
          refreshState();
        }
      });

      es.addEventListener('workorder.updated', (e: MessageEvent) => {
        try {
          const data = JSON.parse(e.data);
          if (data.workOrder) upsertWorkOrder(data.workOrder);
          if (Array.isArray(data.workOrders)) data.workOrders.forEach(upsertWorkOrder);
          if (data.asset) upsertAsset(data.asset);
          if (Array.isArray(data.assets)) data.assets.forEach(upsertAsset);
          if (Array.isArray(data.complaints)) data.complaints.forEach(upsertComplaint);
        } catch {
          refreshState();
        }
      });

      es.addEventListener('asset.updated', () => refreshState());
      es.addEventListener('state.reset', () => refreshState());

      es.onerror = () => {
        startPolling();
      };
    } catch {
      startPolling();
    }

    return () => {
      if (es) es.close();
      if (pollTimer) clearInterval(pollTimer);
    };
  }, []);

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

    if (status === 'resolved' && targetWO.assetId) {
      setAssets(prev => prev.map(a => a.id === targetWO.assetId ? { ...a, condition: 'good', isHighPriorityGap: false } : a));
      setComplaints(prev => prev.map(c => c.assetId === targetWO.assetId ? { ...c, status: 'Resolved' } : c));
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
    setWorkOrders(prev => prev.map(wo => wo.id === workOrderId ? { ...wo, approvalStatus } : wo));
    const endpoint = approvalStatus === 'APPROVED' ? 'approve' : 'reject';

    await fetch(`/api/work-orders/${workOrderId}/${endpoint}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ notes, reason: notes })
    }).catch(console.error);
  };

  const addComplaint = async (
    complaintData: Omit<CitizenComplaint, 'id' | 'ticketNumber' | 'submittedAt' | 'upvotes' | 'status'>
  ): Promise<CitizenComplaint> => {
    try {
      const res = await fetch('/api/complaints', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(complaintData)
      });
      if (res.ok) {
        const data = await res.json();
        const created: CitizenComplaint = data.complaint || data;
        upsertComplaint(created);
        if (data.asset) upsertAsset(data.asset);
        if (data.workOrder) {
          upsertWorkOrder(data.workOrder);
          markRecentWorkOrder(data.workOrder.id);
        }
        markRecentComplaint(created.id);
        addToast({
          type: 'success',
          title: 'Grievance Registered',
          message: `Ticket #${created.ticketNumber} logged in municipal database.`
        });
        return created;
      }
    } catch {
      // Fallback for static/offline preview
    }

    const seq = Math.floor(Math.random() * 900 + 100);
    const fallbackComplaint: CitizenComplaint = {
      ...complaintData,
      id: `CMP-${Date.now()}`,
      ticketNumber: `GRV-2026-${seq}`,
      status: 'Submitted',
      submittedAt: new Date().toISOString(),
      upvotes: 1,
      slaDeadline: new Date(Date.now() + 48 * 3600000).toISOString()
    };
    upsertComplaint(fallbackComplaint);
    markRecentComplaint(fallbackComplaint.id);
    addToast({
      type: 'success',
      title: 'Grievance Registered',
      message: `Ticket #${fallbackComplaint.ticketNumber} logged.`
    });
    return fallbackComplaint;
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
    const applyLocalReset = () => {
      setWards(INITIAL_WARDS);
      setAssets(INITIAL_ASSETS);
      setComplaints(INITIAL_COMPLAINTS);
      setWorkOrders(INITIAL_WORK_ORDERS);
      setSocieties(HOUSING_SOCIETIES);
      setImportBatches(DEFAULT_IMPORT_BATCHES);
      setSystemSettings(DEFAULT_SETTINGS);
      setBufferRadius(500);
      setLanguageState('en');
      setSelectedAsset(null);
      setSelectedComplaint(null);
      setSelectedSociety(null);
      setIsDrawerOpen(false);
    };

    try {
      const res = await fetch('/api/admin/reset-demo', { method: 'POST' });
      if (res.ok) {
        await refreshState();
        setSelectedAsset(null);
        setSelectedComplaint(null);
        setSelectedSociety(null);
        setIsDrawerOpen(false);
      } else {
        applyLocalReset();
      }
    } catch {
      applyLocalReset();
    }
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
        resetAllData,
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
