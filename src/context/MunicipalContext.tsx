import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  UserRole,
  AppTab,
  AssetCategory,
  AssetCondition,
  MunicipalAsset,
  CitizenComplaint,
  CitizenUser,
  CitizenAccount,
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
  HousingSociety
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
  importAssets: (newAssets: MunicipalAsset[]) => void;
  bulkVerifyAssets: (assetIds: string[], surveyorName: string) => void;
  updateAssetCondition: (assetId: string, condition: AssetCondition, notes?: string) => void;
  createWorkOrderFromAsset: (assetId: string, details: { title: string; description: string; priority: 'high' | 'medium' | 'low'; budget: number; contractor: string; dueDate: string }) => WorkOrder;
  updateWorkOrderStatus: (workOrderId: string, status: WorkOrderStatus, note?: string, actualSpent?: number) => void;
  addComplaint: (complaint: Omit<CitizenComplaint, 'id' | 'ticketNumber' | 'submittedAt' | 'upvotes' | 'status'>) => CitizenComplaint;
  upvoteComplaint: (id: string) => void;
  linkComplaintToAsset: (complaintId: string, assetId: string) => void;
  resetAllData: () => void;
  // Citizen Authentication
  currentCitizen: CitizenUser | null;
  isCitizenAuthModalOpen: boolean;
  citizenAuthMode: 'signin' | 'signup';
  citizenAuthPrompt: string;
  openCitizenAuthModal: (mode?: 'signin' | 'signup', prompt?: string) => void;
  closeCitizenAuthModal: () => void;
  signInCitizen: (phone: string, password: string) => { success: boolean; message?: string };
  signUpCitizen: (data: { fullName: string; phone: string; password: string; wardId: number; address?: string }) => { success: boolean; message?: string };
  signOutCitizen: () => void;
}

const STORAGE_KEYS = {
  ASSETS: 'urban360_assets_v2',
  COMPLAINTS: 'urban360_complaints_v2',
  WORK_ORDERS: 'urban360_work_orders_v2',
  ROLE: 'urban360_role_v2',
  ACTIVE_TAB: 'urban360_active_tab_v2',
  CITIZEN_ACCOUNTS: 'urban360_citizen_accounts_v2',
  CURRENT_CITIZEN: 'urban360_current_citizen_v2',
  NOTIFICATIONS: 'urban360_notifications_v2',
  BASEMAP: 'urban360_basemap_v2'
};

const DEFAULT_CITIZEN_ACCOUNTS: CitizenAccount[] = [
  {
    id: "CIT-001",
    fullName: "Rajesh Sharma",
    phone: "9876543210",
    password: "password123",
    wardId: 1,
    wardName: "Ward 1: Kotwali & Subhash Chowk",
    address: "House 24, Near Ganj Mandi, Kotwali",
    registeredAt: "2026-01-10 10:00"
  },
  {
    id: "CIT-002",
    fullName: "Vikas Dewangan",
    phone: "9827144521",
    password: "password123",
    wardId: 2,
    wardName: "Ward 2: Sanjay Complex & Kirodimal Colony",
    address: "Block B-12, Kirodimal Colony",
    registeredAt: "2026-01-18 14:30"
  }
];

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
  serviceGapBuffers: false,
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

// Ray casting point-in-polygon helper
function isPointInPolygon(point: [number, number], polygon: [number, number][]): boolean {
  const [lat, lng] = point;
  let inside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const [xi, yi] = polygon[i];
    const [xj, yj] = polygon[j];
    const intersect = ((yi > lng) !== (yj > lng)) &&
      (lat < ((xj - xi) * (lng - yi)) / (yj - yi) + xi);
    if (intersect) inside = !inside;
  }
  return inside;
}

// Haversine distance in meters
function getDistanceMeters(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371000;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
            Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
            Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

const MunicipalContext = createContext<MunicipalContextType | undefined>(undefined);

export const MunicipalProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const pilotCity = "Raigarh Municipal Corporation (Chhattisgarh)";
  const wards = INITIAL_WARDS;
  const landUsePolygons = INITIAL_LAND_USE_POLYGONS;

  // Role state
  const [role, setRoleState] = useState<UserRole>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.ROLE);
    return (saved as UserRole) || 'commissioner';
  });

  const setRole = (newRole: UserRole) => {
    setRoleState(newRole);
    localStorage.setItem(STORAGE_KEYS.ROLE, newRole);
    addToast({
      type: 'info',
      title: 'Role Switched',
      message: `Active operational view set to ${newRole.replace('_', ' ').toUpperCase()}`
    });
  };

  // Navigation tab
  const [activeTab, setActiveTabState] = useState<AppTab>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.ACTIVE_TAB);
    return (saved as AppTab) || 'map';
  });

  const setActiveTab = (tab: AppTab) => {
    setActiveTabState(tab);
    localStorage.setItem(STORAGE_KEYS.ACTIVE_TAB, tab);
  };

  // Nav collapse state
  const [isNavCollapsed, setIsNavCollapsed] = useState<boolean>(false);
  const toggleNavCollapse = () => setIsNavCollapsed(prev => !prev);

  // Command palette & import modals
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
    // Auto dismiss after 4.5 seconds
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 4500);
  };

  const dismissToast = (id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  };

  // Notifications
  const [notifications, setNotifications] = useState<NotificationAlert[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.NOTIFICATIONS);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error('Failed to parse notifications', e);
      }
    }
    return INITIAL_NOTIFICATIONS;
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.NOTIFICATIONS, JSON.stringify(notifications));
  }, [notifications]);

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

  // Assets state
  const [assets, setAssets] = useState<MunicipalAsset[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.ASSETS);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error('Failed to parse assets', e);
      }
    }
    return INITIAL_ASSETS;
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.ASSETS, JSON.stringify(assets));
  }, [assets]);

  // Complaints state
  const [complaints, setComplaints] = useState<CitizenComplaint[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.COMPLAINTS);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error('Failed to parse complaints', e);
      }
    }
    return INITIAL_COMPLAINTS;
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.COMPLAINTS, JSON.stringify(complaints));
  }, [complaints]);

  // Work Orders state
  const [workOrders, setWorkOrders] = useState<WorkOrder[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.WORK_ORDERS);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error('Failed to parse work orders', e);
      }
    }
    return INITIAL_WORK_ORDERS;
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.WORK_ORDERS, JSON.stringify(workOrders));
  }, [workOrders]);

  // Citizen Accounts & Auth state
  const [citizenAccounts, setCitizenAccounts] = useState<CitizenAccount[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.CITIZEN_ACCOUNTS);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error('Failed to parse citizen accounts', e);
      }
    }
    return DEFAULT_CITIZEN_ACCOUNTS;
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.CITIZEN_ACCOUNTS, JSON.stringify(citizenAccounts));
  }, [citizenAccounts]);

  const [currentCitizen, setCurrentCitizen] = useState<CitizenUser | null>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.CURRENT_CITIZEN);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error('Failed to parse current citizen', e);
      }
    }
    return DEFAULT_CITIZEN_ACCOUNTS[0]; // Pre-authenticated sample citizen
  });

  useEffect(() => {
    if (currentCitizen) {
      localStorage.setItem(STORAGE_KEYS.CURRENT_CITIZEN, JSON.stringify(currentCitizen));
    } else {
      localStorage.removeItem(STORAGE_KEYS.CURRENT_CITIZEN);
    }
  }, [currentCitizen]);

  const [isCitizenAuthModalOpen, setIsCitizenAuthModalOpen] = useState(false);
  const [citizenAuthMode, setCitizenAuthMode] = useState<'signin' | 'signup'>('signin');
  const [citizenAuthPrompt, setCitizenAuthPrompt] = useState('');

  const openCitizenAuthModal = (mode: 'signin' | 'signup' = 'signin', prompt: string = '') => {
    setCitizenAuthMode(mode);
    setCitizenAuthPrompt(prompt);
    setIsCitizenAuthModalOpen(true);
  };

  const closeCitizenAuthModal = () => {
    setIsCitizenAuthModalOpen(false);
    setCitizenAuthPrompt('');
  };

  const signInCitizen = (phone: string, password: string) => {
    const cleanPhone = phone.replace(/\D/g, '');
    const account = citizenAccounts.find(acc => acc.phone === cleanPhone && acc.password === password);
    if (account) {
      const user: CitizenUser = {
        id: account.id,
        fullName: account.fullName,
        phone: account.phone,
        wardId: account.wardId,
        wardName: account.wardName,
        address: account.address,
        registeredAt: account.registeredAt
      };
      setCurrentCitizen(user);
      closeCitizenAuthModal();
      addToast({
        type: 'success',
        title: 'Signed In',
        message: `Welcome back, ${user.fullName} (${user.wardName})`
      });
      return { success: true };
    }
    return { success: false, message: 'Invalid mobile number or password. Try 9876543210 / password123.' };
  };

  const signUpCitizen = (data: { fullName: string; phone: string; password: string; wardId: number; address?: string }) => {
    const cleanPhone = data.phone.replace(/\D/g, '');
    if (cleanPhone.length !== 10) {
      return { success: false, message: 'Please enter a valid 10-digit mobile number.' };
    }
    if (data.password.length < 6) {
      return { success: false, message: 'Password must be at least 6 characters long.' };
    }
    const existing = citizenAccounts.find(acc => acc.phone === cleanPhone);
    if (existing) {
      return { success: false, message: 'An account with this mobile number already exists. Please sign in.' };
    }
    const ward = wards.find(w => w.id === data.wardId) || wards[0];
    const newAccount: CitizenAccount = {
      id: `CIT-${Date.now().toString().slice(-4)}`,
      fullName: data.fullName.trim(),
      phone: cleanPhone,
      password: data.password,
      wardId: ward.id,
      wardName: ward.name,
      address: data.address?.trim() || `Resident of ${ward.name}`,
      registeredAt: new Date().toISOString().replace('T', ' ').slice(0, 16)
    };
    setCitizenAccounts(prev => [newAccount, ...prev]);
    const user: CitizenUser = {
      id: newAccount.id,
      fullName: newAccount.fullName,
      phone: newAccount.phone,
      wardId: newAccount.wardId,
      wardName: newAccount.wardName,
      address: newAccount.address,
      registeredAt: newAccount.registeredAt
    };
    setCurrentCitizen(user);
    closeCitizenAuthModal();
    addToast({
      type: 'success',
      title: 'Registration Successful',
      message: `Citizen profile created for ${user.fullName}. You can now file grievances.`
    });
    return { success: true };
  };

  const signOutCitizen = () => {
    setCurrentCitizen(null);
    addToast({
      type: 'info',
      title: 'Signed Out',
      message: 'Citizen session ended.'
    });
  };

  // Map state & drawer
  const [selectedAsset, setSelectedAsset] = useState<MunicipalAsset | null>(null);
  const [selectedComplaint, setSelectedComplaint] = useState<CitizenComplaint | null>(null);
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

  const [basemapStyle, setBasemapStyleState] = useState<BasemapStyle>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.BASEMAP);
    return (saved as BasemapStyle) || 'civic_light';
  });

  const setBasemapStyle = (style: BasemapStyle) => {
    setBasemapStyleState(style);
    localStorage.setItem(STORAGE_KEYS.BASEMAP, style);
  };

  const [choroplethMode, setChoroplethMode] = useState<ChoroplethMode>('none');
  const [flyToLocation, setFlyToLocation] = useState<[number, number] | null>(null);

  // Housing Societies & RWA State
  const societies = HOUSING_SOCIETIES;
  const [selectedSociety, setSelectedSociety] = useState<HousingSociety | null>(null);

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
    // Find polygon centroid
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
    // Fallback to nearest ward center if slightly outside polygon
    return wards[0];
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
    if (coords) {
      setPrefilledCoords(coords);
    } else {
      setPrefilledCoords(RAIGARH_CENTER);
    }
    setIsFieldSurveyModalOpen(true);
  };

  const closeSurveyModal = () => {
    setIsFieldSurveyModalOpen(false);
    setPrefilledCoords(null);
  };

  // CRUD Operations
  const addAsset = (assetData: Omit<MunicipalAsset, 'id' | 'isHighPriorityGap' | 'priorityScore' | 'citizenComplaintCount'>): MunicipalAsset => {
    const isCritical = assetData.condition === 'critical';
    const isDrainOrRoad = assetData.category === 'drain' || assetData.category === 'road';
    const isHighPriorityGap = isCritical && isDrainOrRoad;
    const priorityScore = isCritical ? (isDrainOrRoad ? 92 : 75) : (assetData.condition === 'fair' ? 45 : 15);

    const prefix = assetData.category.substring(0, 3).toUpperCase();
    const wardNum = String(assetData.wardId).padStart(2, '0');
    const seq = Math.floor(Math.random() * 800 + 100);
    const assetCode = `${prefix}-W${wardNum}-${seq}`;

    const newAsset: MunicipalAsset = {
      ...assetData,
      id: `AST-${prefix}-${Date.now().toString().slice(-4)}`,
      assetCode,
      isHighPriorityGap,
      priorityScore,
      citizenComplaintCount: 0,
      provenance: 'FIELD_VERIFIED',
      verifiedBy: assetData.inspectorName || 'Field Surveyor',
      verifiedDate: new Date().toISOString().slice(0, 10)
    };

    setAssets(prev => [newAsset, ...prev]);
    setSelectedAsset(newAsset);
    setIsDrawerOpen(true);

    addToast({
      type: 'success',
      title: 'Asset Registered',
      message: `${newAsset.assetCode} added to Municipal Spatial Registry.`
    });

    return newAsset;
  };

  const importAssets = (newAssets: MunicipalAsset[]) => {
    setAssets(prev => {
      const existingIds = new Set(prev.map(a => a.id));
      const filteredNew = newAssets.filter(a => !existingIds.has(a.id));
      return [...filteredNew, ...prev];
    });

    addToast({
      type: 'success',
      title: 'Batch Records Imported',
      message: `Successfully indexed ${newAssets.length} municipal assets into active memory.`
    });
  };

  const bulkVerifyAssets = (assetIds: string[], surveyorName: string) => {
    const today = new Date().toISOString().slice(0, 10);
    setAssets(prev => prev.map(asset => {
      if (assetIds.includes(asset.id)) {
        return {
          ...asset,
          provenance: 'FIELD_VERIFIED',
          verifiedBy: surveyorName,
          verifiedDate: today,
          lastSurveyDate: today
        };
      }
      return asset;
    }));

    addToast({
      type: 'success',
      title: 'Bulk Verification Completed',
      message: `${assetIds.length} assets verified by ${surveyorName}.`
    });
  };

  const updateAssetCondition = (assetId: string, condition: AssetCondition, notes?: string) => {
    setAssets(prev => prev.map(asset => {
      if (asset.id === assetId) {
        const isCritical = condition === 'critical';
        const isDrainOrRoad = asset.category === 'drain' || asset.category === 'road';
        const isHighPriorityGap = isCritical && isDrainOrRoad;
        const priorityScore = isCritical ? 90 : (condition === 'fair' ? 45 : 15);

        return {
          ...asset,
          condition,
          isHighPriorityGap,
          priorityScore,
          notes: notes || asset.notes,
          lastSurveyDate: new Date().toISOString().split('T')[0]
        };
      }
      return asset;
    }));

    setSelectedAsset(prev => {
      if (prev && prev.id === assetId) {
        return { ...prev, condition, notes: notes || prev.notes };
      }
      return prev;
    });

    addToast({
      type: 'info',
      title: 'Condition Updated',
      message: `Asset status set to ${condition.toUpperCase()}`
    });
  };

  const createWorkOrderFromAsset = (
    assetId: string,
    details: { title: string; description: string; priority: 'high' | 'medium' | 'low'; budget: number; contractor: string; dueDate: string }
  ): WorkOrder => {
    const targetAsset = assets.find(a => a.id === assetId);
    const wardId = targetAsset?.wardId || 1;
    const wardName = targetAsset?.wardName || "Ward 1: Kotwali";
    const category = targetAsset?.category || "road";
    const assetName = targetAsset?.name || "Municipal Infrastructure Asset";

    const seq = Math.floor(Math.random() * 800 + 100);
    const newWorkOrder: WorkOrder = {
      id: `WO-${Date.now()}`,
      workOrderNumber: `WO-2026-${seq}`,
      title: details.title,
      description: details.description,
      assetId,
      assetName,
      category,
      wardId,
      wardName,
      status: 'pending_approval',
      priority: details.priority,
      estimatedBudget: details.budget,
      assignedContractor: details.contractor,
      engineerInCharge: "Er. Ramesh Verma (Executive Engineer)",
      createdAt: new Date().toISOString().split('T')[0],
      dueDate: details.dueDate,
      progressLogs: [
        {
          timestamp: new Date().toISOString().replace('T', ' ').slice(0, 16),
          status: 'pending_approval',
          note: `Work order logged from GIS asset dossier (${targetAsset?.assetCode || assetId}).`,
          updatedBy: "Executive Engineer",
          role: "Commissioner / Town Planner"
        }
      ]
    };

    setWorkOrders(prev => [newWorkOrder, ...prev]);

    // Update asset linkedWorkOrderId
    setAssets(prev => prev.map(a => a.id === assetId ? { ...a, linkedWorkOrderId: newWorkOrder.id } : a));

    // If any complaints match this asset, update status to 'Work Order Created'
    setComplaints(prev => prev.map(c => {
      if (c.assetId === assetId && c.status !== 'Resolved') {
        return { ...c, status: 'Work Order Created' };
      }
      return c;
    }));

    addToast({
      type: 'success',
      title: 'Work Order Dispatched',
      message: `${newWorkOrder.workOrderNumber} generated for ${assetName} (₹${details.budget.toLocaleString('en-IN')})`
    });

    return newWorkOrder;
  };

  const updateWorkOrderStatus = (workOrderId: string, status: WorkOrderStatus, note?: string, actualSpent?: number) => {
    const targetWO = workOrders.find(wo => wo.id === workOrderId);
    if (!targetWO) return;

    const logEntry = {
      timestamp: new Date().toISOString().replace('T', ' ').slice(0, 16),
      status,
      note: note || `Status transitioned to ${status.replace('_', ' ')}.`,
      updatedBy: role === 'field_engineer' ? "Er. Suresh Patel (AE)" : "Municipal Commissioner",
      role: role.replace('_', ' ')
    };

    setWorkOrders(prev => prev.map(wo => {
      if (wo.id === workOrderId) {
        return {
          ...wo,
          status,
          actualSpent: actualSpent !== undefined ? actualSpent : wo.actualSpent,
          resolvedAt: status === 'resolved' ? new Date().toISOString().split('T')[0] : wo.resolvedAt,
          progressLogs: [...wo.progressLogs, logEntry]
        };
      }
      return wo;
    }));

    // If resolved, mark the linked asset as GOOD and resolve linked complaints
    if (status === 'resolved' && targetWO.assetId) {
      setAssets(prev => prev.map(a => {
        if (a.id === targetWO.assetId) {
          return {
            ...a,
            condition: 'good' as AssetCondition,
            isHighPriorityGap: false,
            priorityScore: 12,
            lastSurveyDate: new Date().toISOString().split('T')[0],
            notes: `Resolved via Work Order ${targetWO.workOrderNumber}. Maintenance verified.`
          };
        }
        return a;
      }));

      // Resolve linked complaints
      setComplaints(prev => prev.map(c => {
        if (c.assetId === targetWO.assetId) {
          return { ...c, status: 'Resolved' };
        }
        return c;
      }));

      addToast({
        type: 'success',
        title: 'Work Order Resolved',
        message: `${targetWO.workOrderNumber} verified. Asset updated to GOOD condition on live GIS map.`
      });
    } else {
      addToast({
        type: 'info',
        title: 'Work Order Updated',
        message: `${targetWO.workOrderNumber} status changed to ${status.replace('_', ' ').toUpperCase()}`
      });
    }
  };

  const addComplaint = (complaintData: Omit<CitizenComplaint, 'id' | 'ticketNumber' | 'submittedAt' | 'upvotes' | 'status'>): CitizenComplaint => {
    const seq = Math.floor(Math.random() * 900 + 100);
    const newComplaint: CitizenComplaint = {
      ...complaintData,
      id: `CMP-${Date.now()}`,
      ticketNumber: `GRV-2026-${seq}`,
      status: 'Submitted',
      submittedAt: new Date().toISOString().replace('T', ' ').slice(0, 16),
      upvotes: 1
    };

    setComplaints(prev => [newComplaint, ...prev]);

    // If linked to an asset, increase its complaint count
    if (complaintData.assetId) {
      setAssets(prev => prev.map(a => {
        if (a.id === complaintData.assetId) {
          const count = a.citizenComplaintCount + 1;
          const priorityScore = Math.min(100, a.priorityScore + 15);
          return {
            ...a,
            citizenComplaintCount: count,
            priorityScore,
            isHighPriorityGap: a.condition === 'critical' || count >= 3
          };
        }
        return a;
      }));
    }

    addToast({
      type: 'success',
      title: 'Grievance Registered',
      message: `Ticket #${newComplaint.ticketNumber} logged successfully.`
    });

    return newComplaint;
  };

  const upvoteComplaint = (id: string) => {
    setComplaints(prev => prev.map(c => {
      if (c.id === id) {
        return { ...c, upvotes: c.upvotes + 1 };
      }
      return c;
    }));

    addToast({
      type: 'info',
      title: 'Citizen Support Recorded',
      message: 'Thank you for endorsing this civic complaint.'
    });
  };

  const linkComplaintToAsset = (complaintId: string, assetId: string) => {
    const targetAsset = assets.find(a => a.id === assetId);
    setComplaints(prev => prev.map(c => {
      if (c.id === complaintId) {
        return {
          ...c,
          assetId,
          status: 'Under Review'
        };
      }
      return c;
    }));

    if (targetAsset) {
      setAssets(prev => prev.map(a => {
        if (a.id === assetId) {
          return {
            ...a,
            citizenComplaintCount: a.citizenComplaintCount + 1,
            priorityScore: Math.min(100, a.priorityScore + 10)
          };
        }
        return a;
      }));

      addToast({
        type: 'success',
        title: 'Spatially Linked',
        message: `Complaint linked to municipal asset ${targetAsset.assetCode || targetAsset.name}.`
      });
    }
  };

  const resetAllData = () => {
    localStorage.removeItem(STORAGE_KEYS.ASSETS);
    localStorage.removeItem(STORAGE_KEYS.COMPLAINTS);
    localStorage.removeItem(STORAGE_KEYS.WORK_ORDERS);
    localStorage.removeItem(STORAGE_KEYS.NOTIFICATIONS);
    localStorage.removeItem(STORAGE_KEYS.BASEMAP);
    setAssets(INITIAL_ASSETS);
    setComplaints(INITIAL_COMPLAINTS);
    setWorkOrders(INITIAL_WORK_ORDERS);
    setNotifications(INITIAL_NOTIFICATIONS);
    setBasemapStyleState('civic_light');
    setSelectedAsset(null);
    setSelectedComplaint(null);
    setIsDrawerOpen(false);
    resetFilters();
    addToast({
      type: 'warning',
      title: 'Database Reset',
      message: 'Demo dataset restored to official Seva Innovation Challenge baseline.'
    });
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
        societies,
        selectedSociety,
        setSelectedSociety,
        flyToSociety,
        findWardForCoordinates,
        findNearestAsset,
        addAsset,
        importAssets,
        bulkVerifyAssets,
        updateAssetCondition,
        createWorkOrderFromAsset,
        updateWorkOrderStatus,
        addComplaint,
        upvoteComplaint,
        linkComplaintToAsset,
        resetAllData,
        currentCitizen,
        isCitizenAuthModalOpen,
        citizenAuthMode,
        citizenAuthPrompt,
        openCitizenAuthModal,
        closeCitizenAuthModal,
        signInCitizen,
        signUpCitizen,
        signOutCitizen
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
