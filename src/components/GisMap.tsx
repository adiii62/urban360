import React, { useState, useEffect } from 'react';
import {
  MapContainer,
  TileLayer,
  Polygon,
  Polyline,
  Circle,
  Tooltip,
  Marker,
  Popup,
  useMap,
  useMapEvents
} from 'react-leaflet';
import L from 'leaflet';
import { useMunicipal } from '../context/MunicipalContext';
import {
  MunicipalAsset,
  RealisticBuilding,
  RealisticTreeCluster,
  RealisticCadastralParcel,
  RealisticStateHighway,
  RealisticStateMilestone,
  WardInfo,
  HousingSociety,
  SocietyGate
} from '../types';
import { RAIGARH_CENTER } from '../data/mockMunicipalData';
import {
  REALISTIC_BUILDINGS,
  REALISTIC_TREE_CLUSTERS,
  REALISTIC_TRANSIT_ROUTES,
  REALISTIC_WATER_BODIES,
  REALISTIC_CADASTRAL_PARCELS,
  CADASTRAL_ELEVATION_ISOBARS,
  REALISTIC_STATE_HIGHWAYS,
  REALISTIC_STATE_MILESTONES,
  REALISTIC_STATE_BORDER_COORDINATES
} from '../data/mockRealisticMapData';
import {
  Layers,
  Search,
  AlertTriangle,
  MapPin,
  Trees,
  Building,
  Car,
  Droplets,
  Sun,
  Eye,
  Sparkles,
  Compass,
  Maximize2,
  Navigation,
  Sliders,
  CheckCircle2,
  Activity,
  Crosshair,
  ShieldCheck,
  TrendingUp,
  Info,
  ChevronDown,
  ExternalLink,
  Table
} from 'lucide-react';
import { GoogleMapsModal, GoogleMapsIcon } from './GoogleMapsModal';
import { WardPerformanceMatrix } from './WardPerformanceMatrix';

// Map Click Listener Component
const MapClickHandler: React.FC<{ onMapClick: (lat: number, lng: number) => void }> = ({ onMapClick }) => {
  useMapEvents({
    click(e) {
      onMapClick(e.latlng.lat, e.latlng.lng);
    }
  });
  return null;
};

// Map Camera Controller for programmatic flyTo
const MapCameraController: React.FC<{
  flyToLocation: [number, number] | null;
  onFlown: () => void;
}> = ({ flyToLocation, onFlown }) => {
  const map = useMap();
  useEffect(() => {
    if (flyToLocation) {
      map.flyTo(flyToLocation, 16, { duration: 1.2 });
      onFlown();
    }
  }, [flyToLocation, map, onFlown]);
  return null;
};

// Floating Map Camera Controls (Zoom +/-, Reset Bounds, Locate Me)
const MapCameraControls: React.FC = () => {
  const map = useMap();
  const { addToast } = useMunicipal();

  return (
    <div className="absolute top-3 right-3 z-30 flex flex-col gap-1.5 shadow-md">
      <div className="bg-white/95 border border-slate-200 rounded-xl overflow-hidden shadow-sm flex flex-col backdrop-blur-md">
        <button
          onClick={() => map.zoomIn()}
          title="Zoom In"
          className="w-8 h-8 flex items-center justify-center text-slate-700 hover:bg-slate-100 border-b border-slate-100 font-bold text-base transition"
        >
          +
        </button>
        <button
          onClick={() => map.zoomOut()}
          title="Zoom Out"
          className="w-8 h-8 flex items-center justify-center text-slate-700 hover:bg-slate-100 font-bold text-base transition"
        >
          −
        </button>
      </div>

      <button
        onClick={() => {
          map.flyTo(RAIGARH_CENTER, 14, { duration: 1.0 });
          addToast({
            type: 'info',
            title: 'Camera Reset',
            message: 'Centered on Raigarh Municipal Corporation pilot bounds'
          });
        }}
        title="Reset to City Bounds"
        className="w-8 h-8 bg-white/95 hover:bg-slate-100 border border-slate-200 rounded-xl flex items-center justify-center text-slate-700 shadow-sm backdrop-blur-md transition"
      >
        <Maximize2 className="w-4 h-4 text-blue-600" />
      </button>

      <button
        onClick={() => {
          if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
              (pos) => {
                map.flyTo([pos.coords.latitude, pos.coords.longitude], 16, { duration: 1.2 });
                addToast({
                  type: 'info',
                  title: 'GPS Location Locked',
                  message: 'Positioned at your current device coordinates'
                });
              },
              () => {
                map.flyTo(RAIGARH_CENTER, 15, { duration: 1.0 });
                addToast({
                  type: 'info',
                  title: 'GPS Fallback',
                  message: 'Defaulted to Ward 1 Kotwali Center'
                });
              }
            );
          } else {
            map.flyTo(RAIGARH_CENTER, 15);
          }
        }}
        title="Locate Me (Current GPS)"
        className="w-8 h-8 bg-white/95 hover:bg-slate-100 border border-slate-200 rounded-xl flex items-center justify-center text-slate-700 shadow-sm backdrop-blur-md transition"
      >
        <Navigation className="w-4 h-4 text-teal-600" />
      </button>
    </div>
  );
};

// Generate custom SVG HTML divIcon for 3D Floating Municipal Asset Marker
const createAssetIcon = (asset: MunicipalAsset, isSelected: boolean) => {
  let bgColor = '#10B981'; // Good (Emerald)
  let ringColor = 'rgba(16, 185, 129, 0.4)';
  let borderColor = '#FFFFFF';

  if (asset.condition === 'critical') {
    bgColor = '#EF4444'; // Critical (Crimson)
    ringColor = 'rgba(239, 68, 68, 0.55)';
    borderColor = '#FFFFFF';
  } else if (asset.condition === 'fair') {
    bgColor = '#F59E0B'; // Fair (Amber)
    ringColor = 'rgba(245, 158, 11, 0.45)';
    borderColor = '#FFFFFF';
  }

  const isGapPulse = asset.isHighPriorityGap ? 'marker-critical-pulse' : '';
  const selectedRing = isSelected ? 'ring-4 ring-blue-600 ring-offset-2 ring-offset-white scale-125' : '';

  let iconSvg = '';
  switch (asset.category) {
    case 'road':
      iconSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="m18 6-4.5 12"/><path d="M12 6v12"/><path d="M6 6l4.5 12"/></svg>`;
      break;
    case 'drain':
      iconSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22a7 7 0 0 0 7-7c0-2-1-3.9-3-5.5s-3.5-4-4-6.5c-.5 2.5-2 4.9-4 6.5C6 11.1 5 13 5 15a7 7 0 0 0 7 7z"/></svg>`;
      break;
    case 'streetlight':
      iconSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"/><path d="M9 18h6"/><path d="M10 22h4"/></svg>`;
      break;
    case 'park':
      iconSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M10 10v.2A3 3 0 0 1 8.9 16H5a3 3 0 0 1-1-5.8V10a3 3 0 0 1 6 0Z"/><path d="M7 16v6"/><path d="M13 19v3"/><path d="M12 19h8.3a1 1 0 0 0 .7-1.7L18 14h.3a1 1 0 0 0 .7-1.7L16 9h.2a1 1 0 0 0 .8-1.7L13 3l-4 4.3a1 1 0 0 0 .8 1.7H10l-3 3.3a1 1 0 0 0 .7 1.7H8"/></svg>`;
      break;
  }

  const html = `
    <div style="position: relative; display: flex; flex-direction: column; align-items: center;">
      <div style="width: 22px; height: 8px; background: rgba(15,23,42,0.35); border-radius: 9999px; filter: blur(2px); margin-top: 30px; position: absolute;"></div>
      <div class="custom-asset-marker ${isGapPulse} ${selectedRing}" style="background-color: ${bgColor}; box-shadow: 0 8px 16px ${ringColor}, inset 0 2px 4px rgba(255,255,255,0.4); width: 34px; height: 34px; border: 2.5px solid ${borderColor}; z-index: 10;">
        ${iconSvg}
      </div>
    </div>
  `;

  return L.divIcon({
    html,
    className: 'leaflet-div-custom-marker',
    iconSize: [34, 40],
    iconAnchor: [17, 34],
    popupAnchor: [0, -32]
  });
};

// Generate Realistic 3D Tree Marker with Wind Sway
const createRealisticTreeIcon = (tree: RealisticTreeCluster) => {
  const html = `
    <div class="animated-tree-marker" style="display: flex; flex-direction: column; align-items: center; width: 44px; height: 50px;">
      <div style="width: 32px; height: 10px; background: rgba(6, 78, 59, 0.4); border-radius: 9999px; filter: blur(2px); margin-top: 38px; position: absolute;"></div>
      <div class="tree-canopy-sway" style="z-index: 5;">
        <svg width="42" height="46" viewBox="0 0 42 46" fill="none" xmlns="http://www.w3.org/2000/svg">
          <rect x="18" y="28" width="6" height="15" rx="2" fill="#78350F" />
          <path d="M19 33L14 26M23 31L27 25" stroke="#92400E" stroke-width="2" stroke-linecap="round" />
          <circle cx="21" cy="20" r="16" fill="#047857" />
          <circle cx="16" cy="16" r="11" fill="#059669" />
          <circle cx="26" cy="17" r="10" fill="#10B981" />
          <circle cx="21" cy="12" r="9" fill="#34D399" />
          <circle cx="19" cy="10" r="4" fill="#6EE7B7" opacity="0.8" />
          <circle cx="24" cy="14" r="3" fill="#A7F3D0" opacity="0.6" />
        </svg>
      </div>
    </div>
  `;

  return L.divIcon({
    html,
    className: 'leaflet-div-tree-marker',
    iconSize: [44, 50],
    iconAnchor: [22, 45],
    popupAnchor: [0, -40]
  });
};

// Generate Realistic 3D Isometric Building Marker
const createRealisticBuildingIcon = (bld: RealisticBuilding) => {
  let badgeColor = "#2563EB";
  let buildingColor = "#3B82F6";
  let roofColor = "#60A5FA";

  if (bld.type === 'hospital') {
    badgeColor = "#DC2626";
    buildingColor = "#EF4444";
    roofColor = "#F87171";
  } else if (bld.type === 'government') {
    badgeColor = "#059669";
    buildingColor = "#10B981";
    roofColor = "#34D399";
  } else if (bld.type === 'commercial') {
    badgeColor = "#D97706";
    buildingColor = "#F59E0B";
    roofColor = "#FBBF24";
  } else if (bld.type === 'transit') {
    badgeColor = "#7C3AED";
    buildingColor = "#8B5CF6";
    roofColor = "#A78BFA";
  } else if (bld.type === 'industrial') {
    badgeColor = "#4B5563";
    buildingColor = "#6B7280";
    roofColor = "#9CA3AF";
  }

  const html = `
    <div class="animated-building-marker" style="display: flex; flex-direction: column; align-items: center; width: 54px; height: 56px;">
      <div style="width: 44px; height: 14px; background: rgba(15, 23, 42, 0.45); border-radius: 9999px; filter: blur(3px); margin-top: 42px; position: absolute;"></div>
      <div style="z-index: 8; position: relative;">
        <svg width="48" height="48" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M6 18L24 28V44L6 34V18Z" fill="${buildingColor}" stroke="#1E293B" stroke-width="1.2" />
          <rect x="10" y="23" width="3" height="4" rx="0.5" fill="#FEF08A" opacity="0.85" />
          <rect x="16" y="26" width="3" height="4" rx="0.5" fill="#FEF08A" opacity="0.85" />
          <rect x="10" y="30" width="3" height="4" rx="0.5" fill="#FEF08A" opacity="0.85" />
          <rect x="16" y="33" width="3" height="4" rx="0.5" fill="#FEF08A" opacity="0.85" />
          <path d="M24 28L42 18V34L24 44V28Z" fill="${buildingColor}" opacity="0.85" stroke="#1E293B" stroke-width="1.2" />
          <rect x="28" y="26" width="3" height="4" rx="0.5" fill="#FEF08A" opacity="0.85" />
          <rect x="34" y="23" width="3" height="4" rx="0.5" fill="#FEF08A" opacity="0.85" />
          <rect x="28" y="33" width="3" height="4" rx="0.5" fill="#FEF08A" opacity="0.85" />
          <rect x="34" y="30" width="3" height="4" rx="0.5" fill="#FEF08A" opacity="0.85" />
          <path d="M24 6L42 18L24 28L6 18L24 6Z" fill="${roofColor}" stroke="#1E293B" stroke-width="1.2" />
          <circle cx="24" cy="17" r="5" fill="#1E293B" opacity="0.3" />
        </svg>
        <div class="building-beacon" style="position: absolute; top: 4px; left: 22px; width: 6px; height: 6px; border-radius: 9999px; background: ${badgeColor}; box-shadow: 0 0 8px ${badgeColor};"></div>
      </div>
    </div>
  `;

  return L.divIcon({
    html,
    className: 'leaflet-div-building-marker',
    iconSize: [54, 56],
    iconAnchor: [27, 48],
    popupAnchor: [0, -44]
  });
};

const createComplaintIcon = (urgency: string) => {
  const bg = urgency === 'high' ? '#EF4444' : urgency === 'medium' ? '#F59E0B' : '#2563EB';
  const html = `
    <div style="background-color: ${bg}; width: 22px; height: 22px; border-radius: 9999px; border: 2px solid white; display: flex; align-items: center; justify-content: center; box-shadow: 0 2px 6px rgba(0,0,0,0.25);">
      <svg xmlns="http://www.w3.org/2000/svg" width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/></svg>
    </div>
  `;
  return L.divIcon({
    html,
    className: 'leaflet-div-complaint-marker',
    iconSize: [22, 22],
    iconAnchor: [11, 11]
  });
};

const createCadastralParcelIcon = (parcel: RealisticCadastralParcel) => {
  return L.divIcon({
    className: 'cadastral-parcel-marker',
    html: `
      <div style="display:flex; flex-direction:column; align-items:center; cursor:pointer;">
        <div style="background:rgba(15,23,42,0.92); color:#FFFFFF; border:1px solid #38BDF8; border-radius:6px; padding:2px 6px; box-shadow:0 4px 12px rgba(2,132,199,0.4); font-size:9px; font-family:monospace; display:flex; align-items:center; gap:4px; white-space:nowrap;">
          <span style="color:#38BDF8; font-weight:bold;">${parcel.khasraNo}</span>
          <span style="color:#94A3B8;">|</span>
          <span style="color:#34D399;">+${parcel.heightMeters}m</span>
        </div>
      </div>
    `,
    iconSize: [80, 22],
    iconAnchor: [40, 11]
  });
};

const createSurveyPillarIcon = () => {
  return L.divIcon({
    className: 'survey-pillar-marker',
    html: `
      <div style="width:8px; height:8px; background:#F59E0B; border:1.5px solid #FFFFFF; border-radius:9999px; box-shadow:0 0 6px rgba(245,158,11,0.8);"></div>
    `,
    iconSize: [8, 8],
    iconAnchor: [4, 4]
  });
};

const createHighwayShieldIcon = (hw: RealisticStateHighway) => {
  const isNational = hw.type === 'national';
  const bgColor = isNational ? '#F59E0B' : '#059669';
  const label = hw.code;

  return L.divIcon({
    className: 'highway-shield-marker',
    html: `
      <div style="background:${bgColor}; color:#FFFFFF; font-weight:900; font-family:monospace; font-size:10px; padding:2px 7px; border-radius:5px; border:2px solid #FFFFFF; box-shadow:0 3px 8px rgba(0,0,0,0.35); text-align:center; white-space:nowrap;">
        ${label}
      </div>
    `,
    iconSize: [52, 22],
    iconAnchor: [26, 11]
  });
};

const createMilestoneIcon = (stone: RealisticStateMilestone) => {
  const isNational = stone.type === 'national_highway';
  const capColor = isNational ? '#F59E0B' : '#10B981';

  return L.divIcon({
    className: 'milestone-pillar-marker',
    html: `
      <div style="display:flex; flex-direction:column; align-items:center; filter:drop-shadow(0 2px 4px rgba(0,0,0,0.35));">
        <div style="width:20px; height:8px; background:${capColor}; border-top-left-radius:10px; border-top-right-radius:10px; border:1px solid #1E293B; border-bottom:none;"></div>
        <div style="width:20px; height:18px; background:#FFFFFF; border:1px solid #1E293B; border-top:none; display:flex; flex-direction:column; align-items:center; justify-content:center; font-family:monospace; font-size:8px; font-weight:900; color:#0F172A; line-height:1;">
          <span>${stone.km}</span>
          <span style="font-size:6px; color:#475569;">KM</span>
        </div>
      </div>
    `,
    iconSize: [20, 26],
    iconAnchor: [10, 26]
  });
};

// Generate Leaflet divIcon for Housing Society Centroid & Status Badge
const createSocietyBadgeIcon = (soc: HousingSociety, isSelected: boolean) => {
  const isSelClass = isSelected
    ? 'ring-4 ring-blue-500 ring-offset-2 scale-110 shadow-2xl'
    : 'shadow-lg hover:scale-105';

  const html = `
    <div style="position: relative; display: flex; flex-direction: column; align-items: center; cursor: pointer;">
      <div style="width: 32px; height: 8px; background: rgba(15,23,42,0.4); border-radius: 9999px; filter: blur(2px); margin-top: 36px; position: absolute;"></div>
      <div class="transition-transform duration-200 ${isSelClass}" style="
        background: #0F172A;
        border: 2px solid ${soc.color};
        border-radius: 10px;
        padding: 4px 8px;
        display: flex;
        align-items: center;
        gap: 6px;
        color: white;
        white-space: nowrap;
        font-family: Inter, system-ui, sans-serif;
      ">
        <span style="font-size: 14px;">🏘️</span>
        <div style="display: flex; flex-direction: column; align-items: flex-start; line-height: 1.1;">
          <span style="font-size: 11px; font-weight: 700; color: #F8FAFC;">${soc.shortName}</span>
          <span style="font-size: 9px; font-family: monospace; color: #93C5FD;">${soc.totalPlots + soc.totalFlats} Units • Health ${soc.infrastructureHealthScore}%</span>
        </div>
        <div style="width: 8px; height: 8px; border-radius: 9999px; background: ${soc.infrastructureHealthScore >= 80 ? '#10B981' : '#F59E0B'};"></div>
      </div>
      <div style="width: 0; height: 0; border-left: 6px solid transparent; border-right: 6px solid transparent; border-top: 6px solid #0F172A; margin-top: -1px;"></div>
    </div>
  `;

  return L.divIcon({
    html,
    className: 'leaflet-div-society-marker',
    iconSize: [160, 44],
    iconAnchor: [80, 42],
    popupAnchor: [0, -40]
  });
};

// Generate Leaflet divIcon for Housing Society Gate / Boom Barrier Checkpoints
const createSocietyGateIcon = (gate: SocietyGate) => {
  const isMain = gate.type === 'main';
  const badgeColor = isMain ? '#2563EB' : gate.type === 'emergency' ? '#EF4444' : '#0D9488';
  const gateEmoji = isMain ? '🚪' : gate.type === 'emergency' ? '🚨' : '🚚';

  const html = `
    <div style="position: relative; display: flex; flex-direction: column; align-items: center; cursor: pointer;">
      <div style="width: 18px; height: 6px; background: rgba(15,23,42,0.3); border-radius: 9999px; filter: blur(2px); margin-top: 26px; position: absolute;"></div>
      <div class="hover:scale-110 transition-transform" style="
        background: white;
        border: 2px solid ${badgeColor};
        border-radius: 9999px;
        padding: 2px 7px;
        display: flex;
        align-items: center;
        gap: 3px;
        box-shadow: 0 4px 8px rgba(0,0,0,0.25);
      ">
        <span style="font-size: 10px;">${gateEmoji}</span>
        <span style="font-size: 9px; font-weight: 700; color: #0F172A; font-family: Inter, sans-serif;">${gate.name.split('(')[0].trim()}</span>
      </div>
      <div style="width: 0; height: 0; border-left: 4px solid transparent; border-right: 4px solid transparent; border-top: 4px solid ${badgeColor};"></div>
    </div>
  `;

  return L.divIcon({
    html,
    className: 'leaflet-div-gate-marker',
    iconSize: [100, 32],
    iconAnchor: [50, 30],
    popupAnchor: [0, -28]
  });
};

export const GisMap: React.FC = () => {
  const {
    wards,
    landUsePolygons,
    assets,
    complaints,
    selectedAsset,
    setSelectedAsset,
    selectedComplaint,
    setSelectedComplaint,
    societies,
    selectedSociety,
    setSelectedSociety,
    flyToSociety,
    setIsDrawerOpen,
    filters,
    setFilters,
    layers,
    toggleLayer,
    basemapStyle,
    setBasemapStyle,
    choroplethMode,
    setChoroplethMode,
    flyToLocation,
    setFlyToLocation,
    flyToWard,
    findWardForCoordinates,
    findNearestAsset,
    openSurveyModal,
    role,
    bufferRadius,
    setBufferRadius
  } = useMunicipal();

  const [clickedLocation, setClickedLocation] = useState<[number, number] | null>(null);
  const [detectedWard, setDetectedWard] = useState<WardInfo | null>(null);
  const [nearestAssetInfo, setNearestAssetInfo] = useState<{ asset: MunicipalAsset; distanceMeters: number } | null>(null);
  const [showLayerPanel, setShowLayerPanel] = useState(false);
  const [showWardMatrix, setShowWardMatrix] = useState(true);

  // Google Maps State & Modal
  const [isGoogleModalOpen, setIsGoogleModalOpen] = useState(false);
  const [googleModalCoords, setGoogleModalCoords] = useState<[number, number]>(RAIGARH_CENTER);
  const [googleModalTitle, setGoogleModalTitle] = useState('Google Maps Spatial Inspection');
  const [googleModalSubtitle, setGoogleModalSubtitle] = useState('Raigarh Municipal Corporation');
  const [isGoogleDropdownOpen, setIsGoogleDropdownOpen] = useState(false);
  const googleDropdownRef = React.useRef<HTMLDivElement>(null);

  // Society Map Dropdown State
  const [isSocietyDropdownOpen, setIsSocietyDropdownOpen] = useState(false);
  const societyDropdownRef = React.useRef<HTMLDivElement>(null);

  // Close dropdowns on outside click
  React.useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (googleDropdownRef.current && !googleDropdownRef.current.contains(e.target as Node)) {
        setIsGoogleDropdownOpen(false);
      }
      if (societyDropdownRef.current && !societyDropdownRef.current.contains(e.target as Node)) {
        setIsSocietyDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  // Filtered Assets
  const filteredAssets = assets.filter(asset => {
    if (filters.wardId !== 'all' && asset.wardId !== filters.wardId) return false;
    if (filters.category !== 'all' && asset.category !== filters.category) return false;
    if (filters.condition !== 'all' && asset.condition !== filters.condition) return false;
    if (filters.onlyGaps && !asset.isHighPriorityGap) return false;
    if (filters.searchQuery.trim() !== '') {
      const q = filters.searchQuery.toLowerCase();
      const matchName = asset.name.toLowerCase().includes(q);
      const matchId = asset.id.toLowerCase().includes(q);
      const matchCode = asset.assetCode?.toLowerCase().includes(q);
      const matchNotes = asset.notes?.toLowerCase().includes(q);
      if (!matchName && !matchId && !matchCode && !matchNotes) return false;
    }
    return true;
  });

  const handleMapClick = (lat: number, lng: number) => {
    setClickedLocation([lat, lng]);
    const ward = findWardForCoordinates(lat, lng);
    setDetectedWard(ward);
    const nearest = findNearestAsset(lat, lng, 350);
    setNearestAssetInfo(nearest);
  };

  // Basemap Tile Configurations (Zero API Key required)
  const basemapUrls: Record<string, { url: string; attribution: string; className: string; subdomains?: string[] }> = {
    civic_light: {
      url: "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      className: "civic-light-tiles"
    },
    google_streets: {
      url: "https://mt{s}.google.com/vt/lyrs=m&x={x}&y={y}&z={z}",
      subdomains: ['0', '1', '2', '3'],
      attribution: '&copy; Google Maps',
      className: "google-streets-tiles"
    },
    google_satellite: {
      url: "https://mt{s}.google.com/vt/lyrs=y&x={x}&y={y}&z={z}",
      subdomains: ['0', '1', '2', '3'],
      attribution: '&copy; Google Maps (Satellite & Hybrid Roads)',
      className: "google-satellite-tiles"
    },
    google_terrain: {
      url: "https://mt{s}.google.com/vt/lyrs=p&x={x}&y={y}&z={z}",
      subdomains: ['0', '1', '2', '3'],
      attribution: '&copy; Google Maps (Terrain & Elevation)',
      className: "google-terrain-tiles"
    },
    google_traffic: {
      url: "https://mt{s}.google.com/vt/lyrs=m,traffic&x={x}&y={y}&z={z}",
      subdomains: ['0', '1', '2', '3'],
      attribution: '&copy; Google Maps (Live Traffic Overlay)',
      className: "google-traffic-tiles"
    },
    satellite: {
      url: "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
      attribution: '&copy; <a href="https://www.esri.com/">Esri</a>, Maxar, Earthstar Geographics, USDA, USGS, AeroGRID, IGN',
      className: "satellite-imagery-tiles"
    },
    high_contrast: {
      url: "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      className: "high-contrast-tiles"
    },
    digital_twin: {
      url: "https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}",
      attribution: '&copy; <a href="https://www.esri.com/">Esri</a>, DeLorme, NAVTEQ, TomTom, Intermap, USGS, METI',
      className: "digital-twin-tiles"
    },
    blueprint: {
      url: "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      className: "real-blueprint-tiles"
    }
  };

  const currentTileConfig = basemapUrls[basemapStyle] || basemapUrls.civic_light;

  // Counts for layer badges
  const totalAssetsCount = assets.length;
  const criticalDefectsCount = assets.filter(a => a.condition === 'critical').length;
  const openComplaintsCount = complaints.filter(c => c.status !== 'Resolved').length;

  return (
    <div className="relative w-full h-full min-h-[580px] flex flex-col bg-white overflow-hidden">
      {/* Top Filter Bar (Row 1: Search, Ward, Condition, Priority Gaps, Basemap Pills) */}
      <div className="bg-white/95 backdrop-blur-md border-b border-slate-200 px-3 py-2 z-20 flex items-center justify-between gap-2 shadow-xs bg-map-pattern overflow-x-auto no-scrollbar">
        {/* Left: Search & Filter Dropdowns */}
        <div className="flex items-center gap-2 shrink-0">
          <div className="relative w-36 sm:w-44 md:w-52">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              placeholder="Search asset, ID, code..."
              value={filters.searchQuery}
              onChange={(e) => setFilters(prev => ({ ...prev, searchQuery: e.target.value }))}
              className="w-full bg-slate-50 border border-slate-200 rounded-lg pl-8 pr-2.5 py-1.5 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-blue-500 focus:bg-white transition"
            />
          </div>

          <select
            value={filters.wardId}
            onChange={(e) => setFilters(prev => ({ ...prev, wardId: e.target.value === 'all' ? 'all' : Number(e.target.value) }))}
            className="bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-700 font-medium focus:outline-none focus:border-blue-500 shrink-0"
          >
            <option value="all">All Wards (1–4)</option>
            {wards.map(w => (
              <option key={w.id} value={w.id}>
                {w.code}: {w.name.split(':')[1]?.trim() || w.name}
              </option>
            ))}
          </select>

          <select
            value={filters.condition}
            onChange={(e) => setFilters(prev => ({ ...prev, condition: e.target.value as any }))}
            className="bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-700 font-medium focus:outline-none focus:border-blue-500 shrink-0"
          >
            <option value="all">Condition: All</option>
            <option value="good">Good (Healthy)</option>
            <option value="fair">Fair (Maintenance)</option>
            <option value="critical">Critical (Defect Gap)</option>
          </select>

          <button
            onClick={() => setFilters(prev => ({ ...prev, onlyGaps: !prev.onlyGaps }))}
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-bold border transition shrink-0 ${
              filters.onlyGaps
                ? 'bg-red-50 text-red-700 border-red-300 ring-1 ring-red-400 shadow-xs'
                : 'bg-white text-slate-700 border-slate-300 hover:border-blue-500 hover:text-blue-600'
            }`}
          >
            <AlertTriangle className={`w-3.5 h-3.5 ${filters.onlyGaps ? 'text-red-600 animate-pulse' : 'text-slate-400'}`} />
            <span>Priority Gaps ({criticalDefectsCount})</span>
          </button>

          {/* Society Map Quick Jump Dropdown with Google Maps */}
          <div className="relative shrink-0" ref={societyDropdownRef}>
            <button
              onClick={() => setIsSocietyDropdownOpen(prev => !prev)}
              className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-bold border transition ${
                selectedSociety
                  ? 'bg-blue-600 text-white border-blue-700 shadow-xs ring-1 ring-blue-500'
                  : 'bg-white text-slate-700 border-slate-300 hover:border-blue-500 hover:text-blue-600'
              }`}
              title="Society Map: Jump to Housing Societies & Colonies on Google Satellite"
            >
              <span>🏘️</span>
              <span>{selectedSociety ? selectedSociety.shortName : 'Society Map'}</span>
              <ChevronDown className={`w-3 h-3 ${selectedSociety ? 'text-white' : 'opacity-60'}`} />
            </button>

            {isSocietyDropdownOpen && (
              <div className="absolute left-0 mt-1.5 w-72 bg-white border border-slate-200 rounded-xl shadow-2xl z-40 py-1.5 text-xs animate-fadeIn overflow-hidden">
                <div className="px-3 py-1.5 text-[10px] font-mono uppercase tracking-wider text-slate-400 border-b border-slate-100 flex items-center justify-between">
                  <span>Housing Societies & RWAs</span>
                  <span className="text-blue-600 font-bold">GOOGLE SATELLITE</span>
                </div>
                <div className="max-h-64 overflow-y-auto divide-y divide-slate-100">
                  {societies.map(soc => (
                    <button
                      key={soc.id}
                      onClick={() => {
                        flyToSociety(soc);
                        setIsSocietyDropdownOpen(false);
                      }}
                      className={`w-full px-3 py-2 text-left flex items-start justify-between gap-2 transition ${
                        selectedSociety?.id === soc.id
                          ? 'bg-blue-50 text-blue-900 font-bold border-l-4 border-blue-600'
                          : 'text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="font-semibold text-xs text-slate-900 flex items-center gap-1 truncate">
                          <span>🏘️</span>
                          <span className="truncate">{soc.name}</span>
                        </div>
                        <div className="text-[10px] text-slate-500 font-normal">
                          {soc.wardName.split(':')[0]} • {soc.totalPlots + soc.totalFlats} Units • {soc.gates.length} Gates
                        </div>
                      </div>
                      <div className="flex flex-col items-end shrink-0">
                        <span className={`text-[9px] font-mono px-1.5 py-0.2 rounded font-bold ${
                          soc.infrastructureHealthScore >= 85
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : 'bg-amber-50 text-amber-700 border border-amber-200'
                        }`}>
                          {soc.infrastructureHealthScore}% Health
                        </span>
                        <span className="text-[9px] text-blue-600 font-semibold mt-0.5">Google Sat ↗</span>
                      </div>
                    </button>
                  ))}
                </div>
                {selectedSociety && (
                  <div className="p-1.5 bg-slate-50 border-t border-slate-100 flex justify-end">
                    <button
                      onClick={() => {
                        setSelectedSociety(null);
                        setIsSocietyDropdownOpen(false);
                      }}
                      className="text-[10px] text-slate-500 hover:text-red-600 font-medium px-2 py-0.5"
                    >
                      Clear Selected Society
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Right: Basemap Selector Pills + Layers Panel Toggle */}
        <div className="flex items-center gap-1.5 shrink-0">
          <div className="flex items-center bg-slate-100 p-0.5 rounded-lg border border-slate-200 text-xs">
            {/* Google Maps Dropdown Trigger */}
            <div className="relative" ref={googleDropdownRef}>
              <button
                onClick={() => setIsGoogleDropdownOpen(prev => !prev)}
                className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-bold transition ${
                  basemapStyle.startsWith('google_')
                    ? 'bg-white text-blue-700 shadow-xs ring-1 ring-blue-400'
                    : 'text-slate-700 hover:text-slate-900 hover:bg-white/60'
                }`}
                title="Google Maps Layers (Roads, Satellite Hybrid, Terrain, Live Traffic)"
              >
                <GoogleMapsIcon className="w-3.5 h-3.5 shrink-0" />
                <span>
                  {basemapStyle === 'google_satellite'
                    ? 'Google Satellite'
                    : basemapStyle === 'google_terrain'
                    ? 'Google Terrain'
                    : basemapStyle === 'google_traffic'
                    ? 'Google Traffic'
                    : basemapStyle === 'google_streets'
                    ? 'Google Roads'
                    : 'Google Maps'}
                </span>
                <ChevronDown className="w-3 h-3 opacity-60" />
              </button>

              {isGoogleDropdownOpen && (
                <div className="absolute left-0 mt-1.5 w-60 bg-white border border-slate-200 rounded-xl shadow-2xl z-40 py-1.5 text-xs animate-fadeIn overflow-hidden">
                  <div className="px-3 py-1 text-[10px] font-mono uppercase tracking-wider text-slate-400 border-b border-slate-100 flex items-center justify-between">
                    <span>Google Maps Basemaps</span>
                    <span className="text-emerald-600 font-bold">OFFICIAL TILES</span>
                  </div>
                  <button
                    onClick={() => {
                      setBasemapStyle('google_streets');
                      setIsGoogleDropdownOpen(false);
                    }}
                    className={`w-full px-3 py-2 text-left flex items-center justify-between transition ${
                      basemapStyle === 'google_streets'
                        ? 'bg-blue-50 text-blue-800 font-bold'
                        : 'text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span>🗺️</span>
                      <div>
                        <div className="font-semibold">Google Roadmap / Streets</div>
                        <div className="text-[10px] text-slate-400 font-normal">Official vector road network</div>
                      </div>
                    </div>
                    {basemapStyle === 'google_streets' && <span className="text-blue-600 text-xs">✓</span>}
                  </button>

                  <button
                    onClick={() => {
                      setBasemapStyle('google_satellite');
                      setIsGoogleDropdownOpen(false);
                    }}
                    className={`w-full px-3 py-2 text-left flex items-center justify-between transition ${
                      basemapStyle === 'google_satellite'
                        ? 'bg-blue-50 text-blue-800 font-bold'
                        : 'text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span>🛰️</span>
                      <div>
                        <div className="font-semibold">Google Satellite (Hybrid)</div>
                        <div className="text-[10px] text-slate-400 font-normal">High-res imagery + road labels</div>
                      </div>
                    </div>
                    {basemapStyle === 'google_satellite' && <span className="text-blue-600 text-xs">✓</span>}
                  </button>

                  <button
                    onClick={() => {
                      setBasemapStyle('google_terrain');
                      setIsGoogleDropdownOpen(false);
                    }}
                    className={`w-full px-3 py-2 text-left flex items-center justify-between transition ${
                      basemapStyle === 'google_terrain'
                        ? 'bg-blue-50 text-blue-800 font-bold'
                        : 'text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span>⛰️</span>
                      <div>
                        <div className="font-semibold">Google Topographic Terrain</div>
                        <div className="text-[10px] text-slate-400 font-normal">Elevation contours & hillshades</div>
                      </div>
                    </div>
                    {basemapStyle === 'google_terrain' && <span className="text-blue-600 text-xs">✓</span>}
                  </button>

                  <button
                    onClick={() => {
                      setBasemapStyle('google_traffic');
                      setIsGoogleDropdownOpen(false);
                    }}
                    className={`w-full px-3 py-2 text-left flex items-center justify-between transition ${
                      basemapStyle === 'google_traffic'
                        ? 'bg-blue-50 text-blue-800 font-bold'
                        : 'text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span>🚦</span>
                      <div>
                        <div className="font-semibold">Google Live Traffic</div>
                        <div className="text-[10px] text-slate-400 font-normal">Real-time congestion overlays</div>
                      </div>
                    </div>
                    {basemapStyle === 'google_traffic' && <span className="text-blue-600 text-xs">✓</span>}
                  </button>

                  <div className="border-t border-slate-100 my-1" />

                  <button
                    onClick={() => {
                      setIsGoogleDropdownOpen(false);
                      if (societies.length > 0) {
                        flyToSociety(societies[0]);
                      }
                    }}
                    className="w-full px-3 py-2 text-left flex items-center justify-between text-blue-700 hover:bg-blue-50 transition"
                  >
                    <div className="flex items-center gap-2">
                      <span>🏘️</span>
                      <div>
                        <div className="font-semibold text-xs">Society Map on Google Satellite</div>
                        <div className="text-[10px] text-slate-500 font-normal">Inspect 6 Housing Societies & RWAs</div>
                      </div>
                    </div>
                    <span className="text-blue-600 text-xs">↗</span>
                  </button>
                </div>
              )}
            </div>

            <div className="h-4 w-[1px] bg-slate-200 mx-0.5" />

            <button
              onClick={() => setBasemapStyle('civic_light')}
              className={`px-2 py-1 rounded-md text-[11px] font-semibold transition ${
                basemapStyle === 'civic_light' ? 'bg-white text-blue-700 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Civic Light
            </button>
            <button
              onClick={() => setBasemapStyle('satellite')}
              className={`px-2 py-1 rounded-md text-[11px] font-semibold transition hidden sm:inline-block ${
                basemapStyle === 'satellite' ? 'bg-white text-blue-700 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Esri Satellite
            </button>
            <button
              onClick={() => setBasemapStyle('digital_twin')}
              className={`px-2 py-1 rounded-md text-[11px] font-semibold transition hidden sm:inline-block ${
                basemapStyle === 'digital_twin' ? 'bg-white text-blue-700 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              3D Cadastral
            </button>
            <button
              onClick={() => setBasemapStyle('blueprint')}
              className={`px-2 py-1 rounded-md text-[11px] font-semibold transition hidden md:inline-block ${
                basemapStyle === 'blueprint' ? 'bg-white text-blue-700 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Blueprint
            </button>
          </div>

          <button
            onClick={() => setShowWardMatrix(prev => !prev)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold border transition ${
              showWardMatrix
                ? 'bg-slate-800 text-white border-slate-900 shadow-xs'
                : 'bg-white text-slate-700 border-slate-300 hover:border-slate-500 hover:text-slate-900'
            }`}
            title="Toggle Side-by-Side Ward Ranking & Performance Matrix"
          >
            <Table className="w-3.5 h-3.5" />
            <span>Ward Matrix</span>
          </button>

          <button
            onClick={() => setShowLayerPanel(prev => !prev)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold border transition ${
              showLayerPanel
                ? 'bg-blue-600 text-white border-blue-700 shadow-xs'
                : 'bg-white text-slate-700 border-slate-300 hover:border-blue-500 hover:text-blue-600'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>GIS Layers</span>
          </button>
        </div>
      </div>

      {/* Map Canvas */}
      <div className={`relative flex-1 w-full h-full ${basemapStyle === 'blueprint' ? 'blueprint-map-active' : ''}`}>
        <MapContainer
          center={RAIGARH_CENTER}
          zoom={14}
          scrollWheelZoom={true}
          className="w-full h-full"
        >
          {/* Tile Layer */}
          <TileLayer
            key={basemapStyle}
            attribution={currentTileConfig.attribution}
            url={currentTileConfig.url}
            subdomains={currentTileConfig.subdomains || ['a', 'b', 'c']}
            maxZoom={20}
            className={currentTileConfig.className}
          />

          <MapClickHandler onMapClick={handleMapClick} />
          <MapCameraController
            flyToLocation={flyToLocation}
            onFlown={() => setFlyToLocation(null)}
          />
          <MapCameraControls />

          {/* Google Maps Active Telemetry Watermark & HUD */}
          {basemapStyle.startsWith('google_') && (
            <div className="absolute bottom-4 right-14 z-20 bg-slate-900/95 text-white border border-blue-400/80 rounded-xl p-2.5 sm:p-3 shadow-2xl backdrop-blur-md flex items-center gap-2.5 text-xs animate-fadeIn max-w-[280px] sm:max-w-xs pointer-events-auto">
              <div className="p-1 rounded-lg bg-white/10 shrink-0 shadow-inner">
                <GoogleMapsIcon className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="font-mono font-black text-[10px] sm:text-[11px] text-sky-400 uppercase tracking-wider">
                    Google Maps Active
                  </span>
                  <span className="bg-blue-500/20 text-blue-300 text-[8px] sm:text-[9px] px-1 py-0.2 rounded font-mono border border-blue-400/50 font-bold">
                    OFFICIAL TILES
                  </span>
                </div>
                <p className="text-[9px] sm:text-[10px] text-slate-300 mt-0.5 leading-relaxed truncate">
                  {basemapStyle === 'google_satellite' && 'High-Res Satellite + Indian Road Network'}
                  {basemapStyle === 'google_streets' && 'Official Google Vector Roads & Commercial Corridors'}
                  {basemapStyle === 'google_terrain' && 'Topographic Elevation & Hillshade Contours'}
                  {basemapStyle === 'google_traffic' && 'Real-time Traffic Congestion & Speed Telemetry'}
                </p>
              </div>
            </div>
          )}

          {/* Satellite Hybrid Reference Tiles (When in Satellite mode) */}
          {basemapStyle === 'satellite' && (
            <>
              <TileLayer
                url="https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Transportation/MapServer/tile/{z}/{y}/{x}"
                attribution=""
                maxZoom={19}
                className="satellite-hybrid-reference-tiles"
                zIndex={15}
              />
              <TileLayer
                url="https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}"
                attribution=""
                maxZoom={19}
                className="satellite-hybrid-reference-tiles"
                zIndex={16}
              />
            </>
          )}

          {/* State Demarcation Line */}
          <Polyline
            positions={REALISTIC_STATE_BORDER_COORDINATES}
            pathOptions={{
              color: '#F43F5E',
              weight: 3.5,
              opacity: 0.9,
              dashArray: '12, 6, 3, 6',
              className: 'state-border-demarcation'
            }}
          >
            <Tooltip sticky className="ward-tooltip">
              <div className="text-xs p-1">
                <div className="font-mono font-bold text-rose-700">🏛️ State Demarcation Line</div>
                <div className="text-[10px] text-slate-700 font-semibold mt-0.5">
                  Chhattisgarh State & Raigarh District Boundary
                </div>
              </div>
            </Tooltip>
          </Polyline>

          {/* State Highways */}
          {REALISTIC_STATE_HIGHWAYS.map(highway => (
            <React.Fragment key={highway.id}>
              <Polyline
                positions={highway.coordinates}
                pathOptions={{
                  color: highway.type === 'national' ? '#F59E0B' : '#10B981',
                  weight: highway.width ? 6 : 4,
                  opacity: 0.95
                }}
              />
              <Marker
                position={highway.shieldPosition}
                icon={createHighwayShieldIcon(highway)}
              />
            </React.Fragment>
          ))}

          {/* State Highway Milestones */}
          {REALISTIC_STATE_MILESTONES.map(milestone => (
            <Marker
              key={milestone.id}
              position={milestone.coordinates}
              icon={createMilestoneIcon(milestone)}
            >
              <Tooltip sticky className="ward-tooltip">
                <div className="text-xs p-1">
                  <span className="text-blue-700 font-mono font-bold">{milestone.highwayCode}</span> - {milestone.km} KM
                </div>
              </Tooltip>
            </Marker>
          ))}

          {/* Topographic Isobars (Digital Twin) */}
          {basemapStyle === 'digital_twin' && CADASTRAL_ELEVATION_ISOBARS.map(iso => (
            <Circle
              key={iso.id}
              center={iso.center}
              radius={iso.radiusMeters}
              pathOptions={{
                color: iso.strokeColor,
                weight: 1.5,
                opacity: 0.7,
                fill: false
              }}
            />
          ))}

          {/* 3D Cadastral Land Parcels (Digital Twin) */}
          {basemapStyle === 'digital_twin' && REALISTIC_CADASTRAL_PARCELS.map(parcel => (
            <React.Fragment key={parcel.id}>
              <Polygon
                positions={parcel.boundary}
                pathOptions={{
                  color: '#38BDF8',
                  weight: 2,
                  opacity: 0.9,
                  fillColor: parcel.landUseColor,
                  fillOpacity: 0.35
                }}
              />
              <Polygon
                positions={parcel.extrudedRoof}
                pathOptions={{
                  color: '#38BDF8',
                  weight: 2,
                  opacity: 1,
                  fillColor: parcel.landUseColor,
                  fillOpacity: 0.6
                }}
              />
              <Marker
                position={parcel.coordinates}
                icon={createCadastralParcelIcon(parcel)}
              />
            </React.Fragment>
          ))}

          {/* 1. Ward Boundaries Polygons with Choropleth Shading */}
          {layers.wardBoundaries && wards.map(ward => {
            // Calculate choropleth metrics
            const wardCriticalCount = assets.filter(a => a.wardId === ward.id && a.condition === 'critical').length;
            const wardComplaintsCount = complaints.filter(c => c.wardId === ward.id && c.status !== 'Resolved').length;

            let fillColor = ward.color;
            let fillOpacity = filters.wardId === ward.id ? 0.25 : 0.08;
            let strokeColor = ward.color;

            if (choroplethMode === 'critical_assets') {
              if (wardCriticalCount >= 3) {
                fillColor = '#DC2626';
                fillOpacity = 0.35;
                strokeColor = '#B91C1C';
              } else if (wardCriticalCount >= 1) {
                fillColor = '#D97706';
                fillOpacity = 0.28;
                strokeColor = '#B45309';
              } else {
                fillColor = '#059669';
                fillOpacity = 0.18;
                strokeColor = '#047857';
              }
            } else if (choroplethMode === 'complaints') {
              if (wardComplaintsCount >= 3) {
                fillColor = '#7C3AED';
                fillOpacity = 0.35;
                strokeColor = '#6D28D9';
              } else if (wardComplaintsCount >= 1) {
                fillColor = '#3B82F6';
                fillOpacity = 0.28;
                strokeColor = '#2563EB';
              } else {
                fillColor = '#10B981';
                fillOpacity = 0.18;
                strokeColor = '#059669';
              }
            }

            return (
              <Polygon
                key={ward.id}
                positions={ward.boundary}
                pathOptions={{
                  color: strokeColor,
                  weight: filters.wardId === ward.id ? 3.5 : 2,
                  opacity: 0.9,
                  fillColor,
                  fillOpacity,
                  dashArray: filters.wardId === ward.id ? undefined : '5, 8'
                }}
                eventHandlers={{
                  click: () => {
                    flyToWard(ward);
                    setFilters(prev => ({ ...prev, wardId: ward.id }));
                  }
                }}
              >
                <Tooltip direction="center" sticky className="ward-tooltip">
                  <div className="text-left text-xs p-1 space-y-0.5">
                    <div className="font-bold text-slate-900 text-[12px] flex items-center gap-1">
                      <span className="w-2.5 h-2.5 rounded-full inline-block" style={{ backgroundColor: strokeColor }} />
                      {ward.name}
                    </div>
                    <div className="text-slate-600 text-[10px]">
                      Pop. Density: <span className="font-semibold text-blue-700">{ward.populationDensity.toLocaleString()} / km²</span>
                    </div>
                    <div className="text-slate-600 text-[10px] flex items-center gap-1">
                      Critical Defects:
                      <span className="font-bold text-red-600">{wardCriticalCount}</span>
                      <span className="text-slate-400">•</span>
                      Open Grievances:
                      <span className="font-bold text-blue-700">{wardComplaintsCount}</span>
                    </div>
                    <div className="text-[9px] text-sky-600 font-mono mt-0.5">
                      Click to zoom & inspect ward dossier
                    </div>
                  </div>
                </Tooltip>
              </Polygon>
            );
          })}

          {/* 2. Land-Use Zoning Layer */}
          {layers.landUseZoning && landUsePolygons.map(lu => (
            <Polygon
              key={lu.id}
              positions={lu.coordinates}
              pathOptions={{
                color: lu.zone === 'Public Green' ? '#10B981' : lu.zone === 'Commercial' ? '#F59E0B' : lu.zone === 'Residential' ? '#3B82F6' : '#8B5CF6',
                weight: 1.5,
                opacity: 0.65,
                fillColor: lu.zone === 'Public Green' ? '#10B981' : lu.zone === 'Commercial' ? '#F59E0B' : lu.zone === 'Residential' ? '#3B82F6' : '#8B5CF6',
                fillOpacity: lu.opacity * 0.9
              }}
            >
              <Tooltip sticky className="ward-tooltip">
                <div className="text-xs">
                  <span className="font-bold text-blue-700">{lu.name}</span>
                  <div className="text-[10px] text-slate-600 capitalize">Zoning: {lu.zone}</div>
                </div>
              </Tooltip>
            </Polygon>
          ))}

          {/* Housing Societies & Colonies (Google Maps Sat-Nav & Society Cadastral Boundary) */}
          {layers.housingSocieties && societies.map(soc => {
            const isSelected = selectedSociety?.id === soc.id;
            return (
              <React.Fragment key={soc.id}>
                {/* Society Perimeter Boundary */}
                <Polygon
                  positions={soc.boundary}
                  pathOptions={{
                    color: isSelected ? '#2563EB' : soc.color,
                    weight: isSelected ? 3.5 : 2.5,
                    dashArray: '6, 6',
                    fillColor: soc.color,
                    fillOpacity: isSelected ? 0.32 : 0.16
                  }}
                  eventHandlers={{
                    click: () => {
                      flyToSociety(soc);
                    }
                  }}
                >
                  <Tooltip sticky className="ward-tooltip">
                    <div className="text-xs p-1">
                      <div className="font-bold flex items-center gap-1.5" style={{ color: soc.color }}>
                        <span>🏘️</span>
                        <span>{soc.name}</span>
                      </div>
                      <div className="text-[10px] text-slate-600 mt-0.5 font-medium">
                        {soc.wardName.split(':')[0]} • {soc.totalPlots + soc.totalFlats} Units • {soc.estimatedResidents.toLocaleString('en-IN')} Residents
                      </div>
                      <div className="text-[9px] text-emerald-700 font-mono mt-0.5 font-bold">
                        Infrastructure Health: {soc.infrastructureHealthScore}% • {soc.gates.length} Security Gates
                      </div>
                      <div className="text-[9px] text-blue-600 font-semibold mt-1 flex items-center gap-1">
                        <span>🔍 Click to inspect on Google Satellite & Dossier</span>
                      </div>
                    </div>
                  </Tooltip>
                </Polygon>

                {/* Society Centroid Badge Marker */}
                <Marker
                  position={soc.coordinates}
                  icon={createSocietyBadgeIcon(soc, isSelected)}
                  eventHandlers={{
                    click: () => {
                      flyToSociety(soc);
                    }
                  }}
                />

                {/* Society Gates / Checkpoints with Google Maps navigation */}
                {soc.gates.map(gate => (
                  <Marker
                    key={gate.id}
                    position={gate.coordinates}
                    icon={createSocietyGateIcon(gate)}
                    eventHandlers={{
                      click: () => {
                        setGoogleModalCoords(gate.coordinates);
                        setGoogleModalTitle(`${gate.name} — ${soc.shortName}`);
                        setGoogleModalSubtitle(`Society Access Gate • Lat ${gate.coordinates[0].toFixed(5)}, Lng ${gate.coordinates[1].toFixed(5)}`);
                        setIsGoogleModalOpen(true);
                      }
                    }}
                  >
                    <Tooltip direction="top" offset={[0, -20]} className="ward-tooltip">
                      <div className="text-xs p-1">
                        <div className="font-bold text-slate-900 flex items-center gap-1">
                          <span>🚪</span>
                          <span>{gate.name}</span>
                        </div>
                        <div className="text-[10px] text-slate-600 font-medium mt-0.5">
                          {soc.shortName} • {gate.type.toUpperCase()} Gate • 24x7 Security
                        </div>
                        <div className="text-[9px] text-blue-600 font-bold mt-1">
                          Click for Google Maps 360° & Sat-Nav
                        </div>
                      </div>
                    </Tooltip>
                  </Marker>
                ))}
              </React.Fragment>
            );
          })}

          {/* 3. Service-Gap Analysis Overlay (Adjustable Buffers around Parks & Drains + Underserved Pockets) */}
          {layers.serviceGapBuffers && (
            <>
              {/* Dynamic Buffers around Parks */}
              {assets.filter(a => a.category === 'park').map(park => (
                <Circle
                  key={`buffer-park-${park.id}`}
                  center={park.coordinates}
                  radius={bufferRadius}
                  pathOptions={{
                    color: '#10B981',
                    weight: 1.5,
                    dashArray: '4, 4',
                    fillColor: '#10B981',
                    fillOpacity: 0.12
                  }}
                >
                  <Tooltip sticky className="ward-tooltip">
                    <div className="text-[10px] font-mono font-bold text-emerald-800">
                      {bufferRadius === 1000 ? '1 km' : `${bufferRadius}m`} Civic Park Access Buffer: {park.name}
                    </div>
                  </Tooltip>
                </Circle>
              ))}

              {/* Stormwater Drain Catchment Buffers */}
              {assets.filter(a => a.category === 'drain').map(drain => (
                <Circle
                  key={`buffer-drain-${drain.id}`}
                  center={drain.coordinates}
                  radius={Math.round(bufferRadius * 0.6)}
                  pathOptions={{
                    color: '#0284C7',
                    weight: 1.5,
                    dashArray: '3, 4',
                    fillColor: '#0284C7',
                    fillOpacity: 0.08
                  }}
                />
              ))}

              {/* Underserved Residential Pocket Gap Highlight */}
              <Circle
                center={[21.9080, 83.3980]}
                radius={Math.round(bufferRadius * 0.85)}
                pathOptions={{
                  color: '#F59E0B',
                  weight: 2,
                  dashArray: '6, 6',
                  fillColor: '#F59E0B',
                  fillOpacity: 0.22,
                  className: 'service-gap-pulse'
                }}
              >
                <Tooltip sticky className="ward-tooltip">
                  <div className="text-xs p-1">
                    <div className="font-bold text-amber-900 flex items-center gap-1">
                      <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
                      Service Gap: Underserved Residential Pocket
                    </div>
                    <div className="text-[10px] text-slate-700 mt-0.5">
                      Kirodimal Colony East &gt; 500m from civic green space. High priority for pocket park intervention.
                    </div>
                  </div>
                </Tooltip>
              </Circle>
            </>
          )}

          {/* 4. Realistic Kelo River Water Dynamics */}
          {layers.waterDynamics && REALISTIC_WATER_BODIES.map(wb => (
            <Polygon
              key={wb.id}
              positions={wb.coordinates}
              pathOptions={{
                color: '#0284C7',
                weight: 2,
                opacity: 0.9,
                fillColor: '#38BDF8',
                fillOpacity: 0.45,
                className: 'river-water-flow'
              }}
            >
              <Tooltip sticky className="ward-tooltip">
                <div className="text-xs p-1">
                  <div className="font-bold text-sky-800">{wb.name}</div>
                  <div className="text-[10px] text-slate-600">
                    Quality: {wb.waterQualityIndex}/100 • Flow: {wb.flowRateCusecs} cusecs
                  </div>
                </div>
              </Tooltip>
            </Polygon>
          ))}

          {/* 5. Realistic Transit Routes */}
          {layers.trafficSimulation && REALISTIC_TRANSIT_ROUTES.map(route => (
            <Polyline
              key={route.id}
              positions={route.coordinates}
              pathOptions={{
                color: '#2563EB',
                weight: 3.5,
                opacity: 0.85,
                dashArray: '8, 12',
                className: 'transit-flow-line'
              }}
            />
          ))}

          {/* 6. Animated Swaying Trees */}
          {layers.animatedTrees && REALISTIC_TREE_CLUSTERS.map(tree => (
            <Marker
              key={tree.id}
              position={tree.coordinates}
              icon={createRealisticTreeIcon(tree)}
            />
          ))}

          {/* 7. Realistic 3D Buildings */}
          {layers.realisticBuildings && REALISTIC_BUILDINGS.map(bld => (
            <Marker
              key={bld.id}
              position={bld.coordinates}
              icon={createRealisticBuildingIcon(bld)}
            />
          ))}

          {/* 8. Municipal Assets */}
          {layers.assets && filteredAssets.map(asset => {
            const isSelected = selectedAsset?.id === asset.id;
            return (
              <Marker
                key={asset.id}
                position={asset.coordinates}
                icon={createAssetIcon(asset, isSelected)}
                eventHandlers={{
                  click: () => {
                    setSelectedAsset(asset);
                    setSelectedComplaint(null);
                    setIsDrawerOpen(true);
                  }
                }}
              >
                <Popup className="custom-popup">
                  <div className="p-1 space-y-1 text-slate-800 text-xs">
                    <div className="flex items-center justify-between border-b border-slate-200 pb-1">
                      <span className="font-mono font-bold text-blue-700">{asset.assetCode || asset.id}</span>
                      <span className={`text-[9px] font-bold px-1.5 py-0.2 rounded uppercase ${
                        asset.condition === 'good' ? 'bg-emerald-100 text-emerald-800' : asset.condition === 'fair' ? 'bg-amber-100 text-amber-800' : 'bg-red-100 text-red-800'
                      }`}>
                        {asset.condition}
                      </span>
                    </div>
                    <h4 className="font-bold text-slate-900 text-xs leading-tight">{asset.name}</h4>
                    <div className="text-[10px] text-slate-500 font-mono">
                      Ward {asset.wardId} • {asset.landUseZone} Zone
                    </div>
                    <button
                      onClick={() => {
                        setSelectedAsset(asset);
                        setSelectedComplaint(null);
                        setIsDrawerOpen(true);
                      }}
                      className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-1 rounded text-[11px] transition mt-1"
                    >
                      Open Full Dossier
                    </button>
                  </div>
                </Popup>
              </Marker>
            );
          })}

          {/* 9. Citizen Grievances */}
          {layers.complaints && complaints.map(complaint => (
            <Marker
              key={complaint.id}
              position={complaint.coordinates}
              icon={createComplaintIcon(complaint.urgency)}
              eventHandlers={{
                click: () => {
                  setSelectedComplaint(complaint);
                  setSelectedAsset(null);
                  setIsDrawerOpen(true);
                }
              }}
            >
              <Popup>
                <div className="p-1 space-y-1 text-xs">
                  <div className="font-bold text-slate-900">{complaint.title}</div>
                  <div className="text-[10px] text-slate-600">{complaint.description}</div>
                  <div className="text-[10px] text-blue-700 font-mono">Ticket #{complaint.ticketNumber}</div>
                </div>
              </Popup>
            </Marker>
          ))}
        </MapContainer>

        {/* Floating Glassmorphic Layer Control Panel (Top-Left) */}
        {showLayerPanel && (
          <div className="absolute top-3 left-3 z-30 bg-white/95 border border-slate-200 rounded-xl p-3 shadow-2xl backdrop-blur-md w-72 max-h-[85vh] overflow-y-auto text-xs space-y-3 animate-fadeIn">
            <div className="flex items-center justify-between border-b border-slate-200 pb-2">
              <span className="font-bold text-slate-900 flex items-center gap-1.5">
                <Sliders className="w-4 h-4 text-blue-600" />
                GIS Command Layers
              </span>
              <button
                onClick={() => setShowLayerPanel(false)}
                className="text-slate-400 hover:text-slate-700 text-xs px-1"
              >
                ✕
              </button>
            </div>

            {/* Ward Boundaries & Choropleth Mode */}
            <div className="space-y-1.5 border-b border-slate-200 pb-2.5">
              <label className="flex items-center justify-between text-slate-800 font-semibold cursor-pointer">
                <span>Ward Boundaries (4 Wards)</span>
                <input
                  type="checkbox"
                  checked={layers.wardBoundaries}
                  onChange={() => toggleLayer('wardBoundaries')}
                  className="rounded text-blue-600"
                />
              </label>

              {layers.wardBoundaries && (
                <div className="bg-slate-50 p-2 rounded-lg space-y-1 border border-slate-200 text-[11px]">
                  <div className="text-[10px] font-mono text-slate-500 font-bold uppercase">
                    Choropleth Mode:
                  </div>
                  <label className="flex items-center gap-2 cursor-pointer text-slate-700">
                    <input
                      type="radio"
                      name="choropleth"
                      checked={choroplethMode === 'none'}
                      onChange={() => setChoroplethMode('none')}
                      className="text-blue-600"
                    />
                    <span>Standard Ward Outline</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer text-slate-700">
                    <input
                      type="radio"
                      name="choropleth"
                      checked={choroplethMode === 'critical_assets'}
                      onChange={() => setChoroplethMode('critical_assets')}
                      className="text-red-600"
                    />
                    <span>Choropleth: Critical Defect Density</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer text-slate-700">
                    <input
                      type="radio"
                      name="choropleth"
                      checked={choroplethMode === 'complaints'}
                      onChange={() => setChoroplethMode('complaints')}
                      className="text-purple-600"
                    />
                    <span>Choropleth: Open Citizen Grievances</span>
                  </label>
                </div>
              )}
            </div>

            {/* Core Spatial Layers */}
            <div className="space-y-2 border-b border-slate-200 pb-2.5">
              <label className="flex items-center justify-between text-slate-700 cursor-pointer font-medium">
                <span>Land-Use Zoning (12 Polygons)</span>
                <input
                  type="checkbox"
                  checked={layers.landUseZoning}
                  onChange={() => toggleLayer('landUseZoning')}
                  className="rounded text-blue-600"
                />
              </label>

              <label className="flex items-center justify-between text-slate-700 cursor-pointer font-semibold text-blue-800 bg-blue-50/70 p-1.5 rounded-lg border border-blue-200">
                <span className="flex items-center gap-1.5">
                  <span>🏘️</span>
                  <span>Housing Societies & RWAs ({societies.length})</span>
                </span>
                <input
                  type="checkbox"
                  checked={layers.housingSocieties}
                  onChange={() => toggleLayer('housingSocieties')}
                  className="rounded text-blue-600"
                />
              </label>

              <label className="flex items-center justify-between text-slate-700 cursor-pointer font-medium">
                <span>Public Assets ({totalAssetsCount} Markers)</span>
                <input
                  type="checkbox"
                  checked={layers.assets}
                  onChange={() => toggleLayer('assets')}
                  className="rounded text-blue-600"
                />
              </label>

              <label className="flex items-center justify-between text-slate-700 cursor-pointer font-medium">
                <span>Citizen Grievances ({complaints.length} Tickets)</span>
                <input
                  type="checkbox"
                  checked={layers.complaints}
                  onChange={() => toggleLayer('complaints')}
                  className="rounded text-blue-600"
                />
              </label>

              <div className="bg-emerald-50/70 p-2 rounded-lg border border-emerald-200 space-y-1.5 text-xs">
                <label className="flex items-center justify-between text-emerald-900 cursor-pointer font-semibold">
                  <span>Service-Gap Buffers ({bufferRadius === 1000 ? '1 km' : `${bufferRadius}m`})</span>
                  <input
                    type="checkbox"
                    checked={layers.serviceGapBuffers}
                    onChange={() => toggleLayer('serviceGapBuffers')}
                    className="rounded text-emerald-600"
                  />
                </label>
                {layers.serviceGapBuffers && (
                  <div className="pt-1 border-t border-emerald-200/60">
                    <div className="text-[10px] font-mono text-emerald-800 font-bold mb-1 flex items-center justify-between">
                      <span>Adjust Buffer Radius:</span>
                      <span className="text-emerald-700 font-mono font-bold">{bufferRadius === 1000 ? '1,000m' : `${bufferRadius}m`}</span>
                    </div>
                    <div className="grid grid-cols-3 gap-1">
                      {([300, 500, 1000] as const).map(r => (
                        <button
                          key={r}
                          type="button"
                          onClick={() => setBufferRadius(r)}
                          className={`py-1 px-1 rounded text-[10px] font-bold transition text-center border ${
                            bufferRadius === r
                              ? 'bg-emerald-600 text-white border-emerald-700 shadow-2xs'
                              : 'bg-white text-slate-700 border-slate-200 hover:bg-emerald-50'
                          }`}
                        >
                          {r === 1000 ? '1 km' : `${r}m`}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* 3D Realistic Elements */}
            <div className="space-y-1.5">
              <div className="text-[10px] font-mono text-slate-400 uppercase font-bold">
                Realistic 3D Elements
              </div>
              <label className="flex items-center justify-between text-slate-600 cursor-pointer">
                <span>3D Buildings & Beacons</span>
                <input
                  type="checkbox"
                  checked={layers.realisticBuildings}
                  onChange={() => toggleLayer('realisticBuildings')}
                  className="rounded text-blue-600"
                />
              </label>
              <label className="flex items-center justify-between text-slate-600 cursor-pointer">
                <span>Animated Trees</span>
                <input
                  type="checkbox"
                  checked={layers.animatedTrees}
                  onChange={() => toggleLayer('animatedTrees')}
                  className="rounded text-emerald-600"
                />
              </label>
              <label className="flex items-center justify-between text-slate-600 cursor-pointer">
                <span>Transit Simulation</span>
                <input
                  type="checkbox"
                  checked={layers.trafficSimulation}
                  onChange={() => toggleLayer('trafficSimulation')}
                  className="rounded text-amber-600"
                />
              </label>
              <label className="flex items-center justify-between text-slate-600 cursor-pointer">
                <span>Kelo River Water Ripple</span>
                <input
                  type="checkbox"
                  checked={layers.waterDynamics}
                  onChange={() => toggleLayer('waterDynamics')}
                  className="rounded text-sky-600"
                />
              </label>
            </div>
          </div>
        )}

        {/* Dynamic Map Legend at Bottom-Left */}
        <div className="absolute bottom-4 left-3 z-20 bg-white/95 border border-slate-200 rounded-xl p-2.5 shadow-lg backdrop-blur-md text-xs space-y-1.5 max-w-[280px]">
          <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-1">
            <span className="font-mono text-[10px] uppercase font-bold text-slate-500">
              Active Map Legend
            </span>
            <span className="text-[9px] font-mono text-emerald-700 bg-emerald-50 px-1.5 rounded font-bold">
              {filteredAssets.length} Assets
            </span>
          </div>

          <div className="grid grid-cols-3 gap-1 text-[10px]">
            <span className="flex items-center gap-1 text-emerald-700 font-bold">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              Good ({assets.filter(a => a.condition === 'good').length})
            </span>
            <span className="flex items-center gap-1 text-amber-700 font-bold">
              <span className="w-2 h-2 rounded-full bg-amber-500" />
              Fair ({assets.filter(a => a.condition === 'fair').length})
            </span>
            <span className="flex items-center gap-1 text-red-600 font-bold">
              <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
              Critical ({criticalDefectsCount})
            </span>
          </div>

          {layers.serviceGapBuffers && (
            <div className="pt-1 border-t border-slate-100 text-[10px] space-y-0.5">
              <div className="flex items-center gap-1.5 text-emerald-700">
                <span className="w-2.5 h-2.5 rounded-full border border-emerald-500 bg-emerald-100" />
                <span>500m Park Access Buffer</span>
              </div>
              <div className="flex items-center gap-1.5 text-amber-700 font-semibold">
                <span className="w-2.5 h-2.5 rounded-full border border-amber-500 bg-amber-100" />
                <span>Underserved Residential Pocket</span>
              </div>
            </div>
          )}

          {choroplethMode !== 'none' && (
            <div className="pt-1 border-t border-slate-100 text-[10px] text-slate-600">
              <span className="font-semibold">
                {choroplethMode === 'critical_assets' ? 'Critical Defect Intensity' : 'Grievance Volume Intensity'}
              </span>
              <div className="flex items-center gap-1 mt-0.5">
                <span className="h-2 flex-1 rounded bg-emerald-400" title="Low" />
                <span className="h-2 flex-1 rounded bg-amber-400" title="Medium" />
                <span className="h-2 flex-1 rounded bg-red-500" title="High" />
              </div>
            </div>
          )}
        </div>

        {/* Floating Captured Pin Tooltip on Map Click */}
        {clickedLocation && (
          <div className="absolute bottom-4 right-14 z-30 bg-white/95 border border-blue-300 rounded-xl p-3 shadow-xl backdrop-blur-md max-w-sm text-xs flex flex-col gap-2 animate-fadeIn">
            <div className="flex items-center justify-between border-b border-slate-100 pb-1">
              <div className="font-mono text-[10px] font-bold text-blue-700 flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-blue-600" />
                Captured Coordinates
              </div>
              <button
                onClick={() => setClickedLocation(null)}
                className="text-slate-400 hover:text-slate-700 text-xs"
              >
                ✕
              </button>
            </div>

            <div>
              <div className="font-mono font-bold text-slate-900 tabular-nums">
                {clickedLocation[0].toFixed(5)}° N, {clickedLocation[1].toFixed(5)}° E
              </div>
              <div className="text-[11px] text-slate-600 mt-0.5">
                Location in: <strong className="text-slate-900">{detectedWard ? detectedWard.name : 'Ward 1 Kotwali'}</strong>
              </div>
              {nearestAssetInfo && (
                <div className="text-[10px] text-teal-700 mt-0.5 font-mono">
                  Nearest asset within {nearestAssetInfo.distanceMeters}m: {nearestAssetInfo.asset.assetCode || nearestAssetInfo.asset.name}
                </div>
              )}
            </div>

            <div className="flex flex-col gap-1.5 pt-1 border-t border-slate-100">
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => {
                    setGoogleModalCoords(clickedLocation);
                    setGoogleModalTitle(`Point ${clickedLocation[0].toFixed(5)}°N, ${clickedLocation[1].toFixed(5)}°E`);
                    setGoogleModalSubtitle(detectedWard ? detectedWard.name : 'Raigarh ULB Coordinates');
                    setIsGoogleModalOpen(true);
                  }}
                  className="flex-1 flex items-center justify-center gap-1.5 bg-white hover:bg-slate-50 text-blue-700 font-semibold py-1.5 px-2 rounded-lg border border-blue-200 text-xs transition shadow-xs"
                  title="Open live Google Maps inspection modal"
                >
                  <GoogleMapsIcon className="w-3.5 h-3.5 shrink-0" />
                  <span>Google Maps 360°</span>
                </button>
                <a
                  href={`https://www.google.com/maps/dir/?api=1&destination=${clickedLocation[0]},${clickedLocation[1]}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold py-1.5 px-2 rounded-lg transition text-xs shadow-xs"
                  title="Get driving / walking directions on Google Maps"
                >
                  <Navigation className="w-3 h-3 text-blue-600" />
                  <span>Directions</span>
                </a>
              </div>

              <button
                onClick={() => {
                  openSurveyModal(role === 'citizen' ? 'complaint' : 'field_survey', clickedLocation);
                  setClickedLocation(null);
                }}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-1.5 px-3 rounded-lg text-xs transition shadow-xs text-center"
              >
                + Log Audit / Complaint Here
              </button>
            </div>
          </div>
        )}

        {/* Google Maps Live Inspection Modal */}
        <GoogleMapsModal
          isOpen={isGoogleModalOpen}
          onClose={() => setIsGoogleModalOpen(false)}
          coordinates={googleModalCoords}
          title={googleModalTitle}
          subtitle={googleModalSubtitle}
        />
      </div>

      {/* Side-by-Side Ward Ranking & Performance Matrix */}
      {showWardMatrix && <WardPerformanceMatrix />}
    </div>
  );
};
