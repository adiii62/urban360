import React, { useState } from 'react';
import { useMunicipal } from '../context/MunicipalContext';
import { AssetCondition, MunicipalAsset } from '../types';
import {
  X,
  AlertTriangle,
  Calendar,
  IndianRupee,
  Wrench,
  User,
  MapPin,
  FileText,
  PlusCircle,
  ChevronRight,
  MessageSquareWarning,
  Sparkles,
  ShieldCheck,
  CheckCircle2,
  Clock,
  ArrowRight,
  ExternalLink,
  Layers,
  Activity,
  BarChart2,
  TrendingUp,
  Link as LinkIcon,
  Navigation,
  Compass
} from 'lucide-react';
import { GoogleMapsModal, GoogleMapsIcon } from './GoogleMapsModal';

export const AssetDrawer: React.FC = () => {
  const {
    selectedAsset,
    setSelectedAsset,
    selectedComplaint,
    setSelectedComplaint,
    isDrawerOpen,
    setIsDrawerOpen,
    role,
    updateAssetCondition,
    createWorkOrderFromAsset,
    workOrders,
    complaints,
    assets,
    wards,
    filters,
    setFilters,
    setActiveTab,
    flyToAsset,
    linkComplaintToAsset,
    updateComplaintStatus,
    convertComplaintToWorkOrder,
    openSurveyModal,
    selectedSociety,
    setSelectedSociety,
    societies,
    flyToSociety
  } = useMunicipal();

  const [isCreatingWorkOrder, setIsCreatingWorkOrder] = useState(false);
  const [woTitle, setWoTitle] = useState('');
  const [woDesc, setWoDesc] = useState('');
  const [woPriority, setWoPriority] = useState<'high' | 'medium' | 'low'>('high');
  const [woBudget, setWoBudget] = useState(150000);
  const [woContractor, setWoContractor] = useState('Raigarh ULB Rapid Response Maintenance Gang');
  const [woDueDate, setWoDueDate] = useState('2026-03-01');

  // Google Maps Inspection Modal State
  const [isGoogleModalOpen, setIsGoogleModalOpen] = useState(false);
  const [googleModalCoords, setGoogleModalCoords] = useState<[number, number]>([21.8974, 83.3950]);
  const [googleModalTitle, setGoogleModalTitle] = useState('Google Maps Spatial Inspection');
  const [googleModalSubtitle, setGoogleModalSubtitle] = useState('');

  // Calculate live City / Ward Pulse metrics for Empty State
  const activeWard = filters.wardId === 'all' ? null : wards.find(w => w.id === filters.wardId);
  const relevantAssets = activeWard ? assets.filter(a => a.wardId === activeWard.id) : assets;
  const totalAssetsCount = relevantAssets.length;
  const verifiedAssetsCount = relevantAssets.filter(a => a.provenance === 'FIELD_VERIFIED').length;
  const verifiedPercent = totalAssetsCount > 0 ? Math.round((verifiedAssetsCount / totalAssetsCount) * 100) : 0;
  const criticalDefectsCount = relevantAssets.filter(a => a.condition === 'critical').length;
  const activeWorkOrdersCount = workOrders.filter(w => w.status !== 'resolved').length;
  const slaCompliance = 94.2; // 94.2% SLA compliance in pilot

  // Handle Work Order Initiation
  const handleStartCreateWO = (asset: MunicipalAsset) => {
    setWoTitle(`Emergency Overhaul & Restorative Works for ${asset.name}`);
    setWoDesc(`Priority municipal intervention for ${asset.name} located in ${asset.landUseZone} zone, Ward ${asset.wardId}. Condition flagged as ${asset.condition.toUpperCase()}.`);
    setWoPriority(asset.isHighPriorityGap ? 'high' : 'medium');
    setWoBudget(asset.estimatedRepairCost || 200000);
    setIsCreatingWorkOrder(true);
  };

  const handleSubmitWorkOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAsset) return;
    createWorkOrderFromAsset(selectedAsset.id, {
      title: woTitle,
      description: woDesc,
      priority: woPriority,
      budget: Number(woBudget),
      contractor: woContractor,
      dueDate: woDueDate
    });
    setIsCreatingWorkOrder(false);
  };

  // If drawer is closed or nothing selected, render the City / Selected Ward Pulse Empty State
  if (!isDrawerOpen || (!selectedAsset && !selectedComplaint && !selectedSociety)) {
    return (
      <aside className="w-full lg:w-[400px] shrink-0 bg-white border-l border-slate-200 h-full flex flex-col overflow-y-auto text-slate-800 shadow-sm relative z-20">
        <div className="p-4 border-b border-slate-200 bg-slate-50/70 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Activity className="w-4 h-4 text-teal-600" />
            <h3 className="text-xs font-bold font-mono uppercase tracking-wider text-slate-700">
              {activeWard ? `${activeWard.name} Pulse` : 'City Command Center Pulse'}
            </h3>
          </div>
          <span className="text-[10px] font-mono text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200 font-bold flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            TELEMETRY ACTIVE
          </span>
        </div>

        <div className="p-4 space-y-4">
          {/* Quick instructions */}
          <div className="p-3 bg-sky-50/60 border border-sky-100 rounded-xl text-xs text-sky-900 leading-relaxed">
            <p className="font-semibold text-sky-950 mb-1 flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-sky-600" />
              Spatial Inspector Ready
            </p>
            Click any asset pin or citizen grievance marker on the GIS map to open its complete municipal dossier, update conditions, or dispatch work orders.
          </div>

          {/* 5 City Pulse KPI Cards */}
          <div className="grid grid-cols-2 gap-2.5">
            <div className="p-3 bg-slate-50 border border-slate-200/80 rounded-xl">
              <div className="text-[10px] font-mono text-slate-500 uppercase tracking-wide">
                Total Mapped Assets
              </div>
              <div className="text-xl font-bold font-mono text-slate-900 tabular-nums mt-0.5">
                {totalAssetsCount}
              </div>
              <div className="text-[10px] text-slate-500 mt-0.5">
                Across 4 pilot wards
              </div>
            </div>

            <div className="p-3 bg-emerald-50/50 border border-emerald-200/80 rounded-xl">
              <div className="text-[10px] font-mono text-emerald-700 uppercase tracking-wide">
                Field Verified
              </div>
              <div className="text-xl font-bold font-mono text-emerald-800 tabular-nums mt-0.5">
                {verifiedPercent}%
              </div>
              <div className="text-[10px] text-emerald-600 mt-0.5">
                {verifiedAssetsCount} of {totalAssetsCount} ground-audited
              </div>
            </div>

            <div className="p-3 bg-red-50/50 border border-red-200/80 rounded-xl">
              <div className="text-[10px] font-mono text-red-700 uppercase tracking-wide">
                Critical Faults
              </div>
              <div className="text-xl font-bold font-mono text-red-800 tabular-nums mt-0.5">
                {criticalDefectsCount}
              </div>
              <div className="text-[10px] text-red-600 mt-0.5">
                Requiring immediate dispatch
              </div>
            </div>

            <div className="p-3 bg-blue-50/50 border border-blue-200/80 rounded-xl">
              <div className="text-[10px] font-mono text-blue-700 uppercase tracking-wide">
                Active Work Orders
              </div>
              <div className="text-xl font-bold font-mono text-blue-800 tabular-nums mt-0.5">
                {activeWorkOrdersCount}
              </div>
              <div className="text-[10px] text-blue-600 mt-0.5">
                In progress / Assigned
              </div>
            </div>
          </div>

          <div className="p-3 bg-gradient-to-br from-slate-900 to-slate-800 text-white rounded-xl shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-mono text-slate-300 uppercase tracking-wide">
                Citizen SLA Compliance
              </span>
              <span className="text-[10px] font-mono font-bold text-emerald-400 bg-emerald-950/60 px-1.5 py-0.5 rounded border border-emerald-700/50">
                TOP TIER
              </span>
            </div>
            <div className="text-2xl font-bold font-mono text-white tabular-nums mt-1">
              {slaCompliance}%
            </div>
            <div className="text-[11px] text-slate-300 mt-1">
              Average turnaround reduced from 14 days to 3.5 days in pilot wards.
            </div>
          </div>

          {/* Ward filter shortcuts */}
          <div>
            <div className="text-[11px] font-bold text-slate-700 mb-2">
              Filter Inspector by Ward:
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              {wards.map(w => (
                <button
                  key={w.id}
                  onClick={() => setFilters(prev => ({ ...prev, wardId: prev.wardId === w.id ? 'all' : w.id }))}
                  className={`px-2.5 py-1.5 rounded-lg text-left text-xs transition border ${
                    filters.wardId === w.id
                      ? 'bg-blue-50 border-blue-300 text-blue-800 font-bold'
                      : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <div className="font-semibold truncate">Ward {w.id}</div>
                  <div className="text-[10px] text-slate-500 font-mono truncate">{w.code}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Housing Societies & Colonies Section in Pulse */}
          <div className="pt-2 border-t border-slate-200">
            <div className="flex items-center justify-between mb-2">
              <div className="text-[11px] font-bold text-slate-800 flex items-center gap-1.5">
                <GoogleMapsIcon className="w-3.5 h-3.5" />
                <span>Housing Societies (Google Maps)</span>
              </div>
              <span className="text-[10px] font-mono text-blue-700 bg-blue-50 px-1.5 py-0.2 rounded font-bold">
                6 Enclaves
              </span>
            </div>
            <div className="space-y-1.5">
              {societies.slice(0, 4).map(soc => (
                <button
                  key={soc.id}
                  onClick={() => flyToSociety(soc)}
                  className="w-full p-2 bg-slate-50 hover:bg-blue-50 border border-slate-200 hover:border-blue-300 rounded-xl text-left transition flex items-center justify-between text-xs group"
                >
                  <div className="min-w-0 pr-2">
                    <div className="font-semibold text-slate-800 group-hover:text-blue-700 truncate">
                      {soc.name}
                    </div>
                    <div className="text-[10px] text-slate-500 font-mono">
                      Ward {soc.wardId} • {soc.totalPlots} Plots • {soc.infrastructureHealthScore}% Health
                    </div>
                  </div>
                  <span className="text-blue-600 text-[11px] font-bold shrink-0">
                    Maps ↗
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </aside>
    );
  }

  // CASE 0: HOUSING SOCIETY / COLONY DOSSIER WITH GOOGLE MAPS
  if (selectedSociety && !selectedAsset && !selectedComplaint) {
    return (
      <aside className="w-full lg:w-[400px] shrink-0 bg-white border-l border-slate-200 h-full flex flex-col overflow-y-auto text-slate-800 shadow-xl relative z-20">
        <div className="p-4 border-b border-slate-200 bg-slate-50/90 sticky top-0 z-10 backdrop-blur-md flex items-center justify-between">
          <div className="flex items-center gap-2 min-w-0">
            <span className="font-mono text-xs font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded border border-blue-200 truncate">
              {selectedSociety.registrationNo}
            </span>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full uppercase bg-emerald-50 text-emerald-800 border border-emerald-300 shrink-0">
              {selectedSociety.infrastructureHealthScore}% Health
            </span>
          </div>
          <button
            onClick={() => {
              setSelectedSociety(null);
              setIsDrawerOpen(false);
            }}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 space-y-4">
          {/* Society Header */}
          <div>
            <div className="flex items-center justify-between text-[11px] text-slate-500 font-mono mb-1">
              <span>Ward {selectedSociety.wardId} • {selectedSociety.wardName.split(':')[1]?.trim() || selectedSociety.wardName}</span>
              <span>Est. {selectedSociety.establishedYear}</span>
            </div>
            <h2 className="text-base font-bold text-slate-900 leading-snug">
              {selectedSociety.name}
            </h2>
            <div className="text-[11px] font-mono text-slate-500 mt-1 flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-blue-600" />
              <span>{selectedSociety.coordinates[0].toFixed(5)}° N, {selectedSociety.coordinates[1].toFixed(5)}° E</span>
            </div>
            <p className="text-xs text-slate-600 mt-2 leading-relaxed bg-slate-50 p-2.5 rounded-xl border border-slate-200">
              {selectedSociety.description}
            </p>
          </div>

          {/* Quick Metrics */}
          <div className="grid grid-cols-3 gap-2 text-center text-xs">
            <div className="p-2.5 bg-blue-50/60 rounded-xl border border-blue-100">
              <div className="text-[10px] font-mono text-blue-700 font-bold uppercase">Total Plots</div>
              <div className="text-base font-bold text-slate-900 mt-0.5">{selectedSociety.totalPlots}</div>
            </div>
            <div className="p-2.5 bg-emerald-50/60 rounded-xl border border-emerald-100">
              <div className="text-[10px] font-mono text-emerald-700 font-bold uppercase">Residents</div>
              <div className="text-base font-bold text-slate-900 mt-0.5">{selectedSociety.estimatedResidents.toLocaleString('en-IN')}</div>
            </div>
            <div className="p-2.5 bg-purple-50/60 rounded-xl border border-purple-100">
              <div className="text-[10px] font-mono text-purple-700 font-bold uppercase">Gates</div>
              <div className="text-base font-bold text-slate-900 mt-0.5">{selectedSociety.gates.length} Points</div>
            </div>
          </div>

          {/* Google Maps Society Navigation Control */}
          <div className="p-3 bg-gradient-to-br from-blue-50/80 to-indigo-50/70 rounded-xl border border-blue-200 text-xs space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-bold text-slate-800 flex items-center gap-1.5 text-xs">
                <GoogleMapsIcon className="w-4 h-4" />
                <span>Google Maps Society Ground Navigation</span>
              </span>
              <span className="text-[10px] font-mono text-blue-700 bg-white px-1.5 py-0.5 rounded border border-blue-200 font-bold">
                LIVE SAT-NAV
              </span>
            </div>

            <div className="grid grid-cols-2 gap-1.5">
              <a
                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(selectedSociety.googleMapsPlaceQuery || selectedSociety.name)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-1.5 bg-white hover:bg-blue-50 text-blue-700 font-semibold py-2 px-2.5 rounded-lg border border-blue-200 transition text-[11px] shadow-xs"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>Google Maps App</span>
              </a>
              <a
                href={`https://www.google.com/maps/dir/?api=1&destination=${selectedSociety.gates[0]?.coordinates[0] || selectedSociety.coordinates[0]},${selectedSociety.gates[0]?.coordinates[1] || selectedSociety.coordinates[1]}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-2.5 rounded-lg transition text-[11px] shadow-xs"
              >
                <Navigation className="w-3.5 h-3.5" />
                <span>Nav to Main Gate</span>
              </a>
            </div>

            <button
              onClick={() => {
                setGoogleModalCoords(selectedSociety.coordinates);
                setGoogleModalTitle(`${selectedSociety.name}`);
                setGoogleModalSubtitle(`RWA: ${selectedSociety.registrationNo} • Ward ${selectedSociety.wardId}`);
                setIsGoogleModalOpen(true);
              }}
              className="w-full flex items-center justify-center gap-1.5 bg-slate-900 hover:bg-slate-800 text-white font-medium py-2 px-3 rounded-lg transition text-[11px] shadow-xs"
            >
              <Compass className="w-3.5 h-3.5 text-sky-400" />
              <span>Launch Live Google Maps 3D Modal (Satellite/Street)</span>
            </button>
          </div>

          {/* Society Gates List */}
          <div className="p-3 bg-white rounded-xl border border-slate-200 text-xs space-y-2">
            <div className="flex items-center justify-between border-b border-slate-100 pb-1.5">
              <span className="font-bold text-slate-800 text-xs">
                Society Entry & Exit Checkpoints ({selectedSociety.gates.length})
              </span>
              <span className="text-[10px] text-slate-400 font-mono">Google Nav Ready</span>
            </div>
            <div className="space-y-1.5">
              {selectedSociety.gates.map(gate => (
                <div
                  key={gate.id}
                  className="p-2.5 bg-slate-50 rounded-lg border border-slate-200 flex items-center justify-between gap-2"
                >
                  <div>
                    <div className="font-semibold text-slate-900 flex items-center gap-1.5">
                      <span>🚪</span>
                      <span>{gate.name}</span>
                    </div>
                    <div className="text-[10px] text-slate-500 font-mono mt-0.5">
                      {gate.type === 'main' ? 'Primary Gate' : 'Service Gate'} • {gate.security24x7 ? '24x7 Guard' : 'Manual'} • {gate.coordinates[0].toFixed(4)}°N, {gate.coordinates[1].toFixed(4)}°E
                    </div>
                  </div>
                  <a
                    href={`https://www.google.com/maps/dir/?api=1&destination=${gate.coordinates[0]},${gate.coordinates[1]}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-2 py-1 bg-white hover:bg-blue-50 text-blue-700 font-semibold rounded border border-blue-200 text-[10px] transition shrink-0 shadow-xs"
                    title="Get directions to this gate on Google Maps"
                  >
                    Directions ↗
                  </a>
                </div>
              ))}
            </div>
          </div>

          {/* Society Internal Assets */}
          <div className="p-3 bg-white rounded-xl border border-slate-200 text-xs space-y-2">
            <div className="flex items-center justify-between border-b border-slate-100 pb-1.5">
              <span className="font-bold text-slate-800 text-xs">
                Internal Society Infrastructure ({selectedSociety.internalAssets.length})
              </span>
              <span className="text-[10px] text-emerald-700 font-bold bg-emerald-50 px-1.5 py-0.2 rounded">
                Verified
              </span>
            </div>
            <div className="space-y-1.5">
              {selectedSociety.internalAssets.map(ast => (
                <div
                  key={ast.id}
                  className="p-2 bg-slate-50 rounded-lg border border-slate-200"
                >
                  <div className="flex items-center justify-between font-semibold text-slate-900">
                    <span className="truncate">{ast.name}</span>
                    <span className={`text-[9px] font-mono px-1.5 py-0.2 rounded uppercase font-bold shrink-0 ${
                      ast.status === 'operational' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                    }`}>
                      {ast.status}
                    </span>
                  </div>
                  {ast.conditionNotes && (
                    <p className="text-[10px] text-slate-600 mt-0.5 leading-snug">
                      {ast.conditionNotes}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* RWA Leadership Contact */}
          <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs space-y-1">
            <div className="text-[10px] font-mono uppercase tracking-wider text-slate-400 font-bold">
              RWA Administrative Contact
            </div>
            <div className="flex items-center justify-between text-slate-700">
              <span>Representative:</span>
              <span className="font-semibold text-slate-900">{selectedSociety.rwaPresident}</span>
            </div>
            <div className="flex items-center justify-between text-slate-700">
              <span>Helpline:</span>
              <span className="font-mono font-bold text-blue-700">{selectedSociety.rwaContactPhone}</span>
            </div>
          </div>
        </div>

        {/* Google Maps Live Inspection Modal */}
        <GoogleMapsModal
          isOpen={isGoogleModalOpen}
          onClose={() => setIsGoogleModalOpen(false)}
          coordinates={googleModalCoords}
          title={googleModalTitle}
          subtitle={googleModalSubtitle}
        />
      </aside>
    );
  }

  // CASE 1: CITIZEN COMPLAINT INSPECTION DOSSIER
  if (selectedComplaint && !selectedAsset) {
    const nearestAssetMatch = assets.find(a => a.id === selectedComplaint.assetId);
    return (
      <aside className="w-full lg:w-[400px] shrink-0 bg-white border-l border-slate-200 h-full flex flex-col overflow-y-auto text-slate-800 shadow-xl relative z-20">
        <div className="p-4 border-b border-slate-200 bg-slate-50/80 sticky top-0 z-10 backdrop-blur-md flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="font-mono text-xs font-bold text-sky-700 bg-sky-50 px-2 py-0.5 rounded border border-sky-200">
              {selectedComplaint.ticketNumber}
            </span>
            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider ${
              selectedComplaint.urgency === 'high' ? 'bg-red-50 text-red-700 border border-red-200' : 'bg-amber-50 text-amber-700 border border-amber-200'
            }`}>
              {selectedComplaint.urgency} Urgency
            </span>
          </div>
          <button
            onClick={() => {
              setSelectedComplaint(null);
              setIsDrawerOpen(false);
            }}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 space-y-4">
          <div>
            <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400">
              Grievance Category: {selectedComplaint.category.toUpperCase()}
            </span>
            <h3 className="text-base font-bold text-slate-900 mt-0.5">
              {selectedComplaint.title}
            </h3>
            <p className="text-xs text-slate-600 mt-2 leading-relaxed bg-slate-50 p-2.5 rounded-lg border border-slate-200">
              "{selectedComplaint.description}"
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="p-2.5 bg-slate-50 rounded-lg border border-slate-200">
              <span className="text-[10px] text-slate-400 font-mono">Reported By</span>
              <div className="font-semibold text-slate-800 mt-0.5">{selectedComplaint.citizenName}</div>
              <div className="text-[10px] text-slate-500 font-mono">{selectedComplaint.phone}</div>
            </div>
            <div className="p-2.5 bg-slate-50 rounded-lg border border-slate-200">
              <span className="text-[10px] text-slate-400 font-mono">Ward Location</span>
              <div className="font-semibold text-slate-800 mt-0.5">Ward {selectedComplaint.wardId}</div>
              <div className="text-[10px] text-slate-500 font-mono">
                {selectedComplaint.coordinates[0].toFixed(4)}°N, {selectedComplaint.coordinates[1].toFixed(4)}°E
              </div>
            </div>
          </div>

          {/* Linked Municipal Asset or Auto-Link Option */}
          <div className="p-3 bg-blue-50/70 border border-blue-200 rounded-xl">
            <div className="text-xs font-bold text-blue-950 flex items-center gap-1.5 mb-1.5">
              <LinkIcon className="w-3.5 h-3.5 text-blue-600" />
              Spatial Asset Linkage
            </div>
            {nearestAssetMatch ? (
              <div className="space-y-2">
                <div className="text-xs text-slate-700">
                  Linked to municipal asset:
                  <div className="font-bold text-blue-900">{nearestAssetMatch.assetCode || nearestAssetMatch.name}</div>
                </div>
                <button
                  onClick={() => flyToAsset(nearestAssetMatch)}
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs py-1.5 px-3 rounded-lg transition"
                >
                  Inspect Linked Asset Dossier →
                </button>
              </div>
            ) : (
              <div className="space-y-2 text-xs">
                <p className="text-slate-600">
                  Grievance is currently unlinked to a physical asset register.
                </p>
                <button
                  onClick={() => {
                    const firstMatch = assets.find(a => a.wardId === selectedComplaint.wardId);
                    if (firstMatch) {
                      linkComplaintToAsset(selectedComplaint.id, firstMatch.id);
                    }
                  }}
                  className="w-full bg-white hover:bg-slate-50 text-blue-700 border border-blue-300 font-semibold py-1.5 px-3 rounded-lg transition shadow-xs"
                >
                  Auto-Link to Nearest Ward {selectedComplaint.wardId} Asset
                </button>
              </div>
            )}
          </div>

          {/* Google Maps Real-time Navigation for Grievance */}
          <div className="p-3 bg-gradient-to-br from-blue-50/70 to-indigo-50/60 rounded-xl border border-blue-200/90 text-xs space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-bold text-slate-800 flex items-center gap-1.5 text-xs">
                <GoogleMapsIcon className="w-4 h-4" />
                <span>Google Maps Navigation</span>
              </span>
              <span className="text-[10px] font-mono text-blue-700 bg-white px-1.5 py-0.5 rounded border border-blue-200 font-bold">
                GROUND GPS
              </span>
            </div>

            <div className="grid grid-cols-2 gap-1.5">
              <a
                href={`https://www.google.com/maps/search/?api=1&query=${selectedComplaint.coordinates[0]},${selectedComplaint.coordinates[1]}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-1.5 bg-white hover:bg-blue-50 text-blue-700 font-semibold py-1.5 px-2 rounded-lg border border-blue-200 transition text-[11px] shadow-xs"
              >
                <ExternalLink className="w-3 h-3" />
                <span>Open in Maps</span>
              </a>
              <a
                href={`https://www.google.com/maps/dir/?api=1&destination=${selectedComplaint.coordinates[0]},${selectedComplaint.coordinates[1]}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-1.5 px-2 rounded-lg transition text-[11px] shadow-xs"
              >
                <Navigation className="w-3 h-3" />
                <span>Live Directions</span>
              </a>
            </div>

            <button
              onClick={() => {
                setGoogleModalCoords(selectedComplaint.coordinates);
                setGoogleModalTitle(`Grievance ${selectedComplaint.ticketNumber}: ${selectedComplaint.title}`);
                setGoogleModalSubtitle(`Ward ${selectedComplaint.wardId} • Filed by ${selectedComplaint.citizenName}`);
                setIsGoogleModalOpen(true);
              }}
              className="w-full flex items-center justify-center gap-1.5 bg-slate-900 hover:bg-slate-800 text-white font-medium py-1.5 px-2 rounded-lg transition text-[11px] shadow-xs"
            >
              <Compass className="w-3.5 h-3.5 text-sky-400" />
              <span>Launch Live Google Maps 3D Modal</span>
            </button>
          </div>

          {/* Official Problem Review & Status Controls */}
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 space-y-2">
            <div className="text-[11px] font-bold text-slate-600 uppercase tracking-wider">
              Update Grievance Status
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              {(['Submitted', 'Under Review', 'Work Order Created', 'Resolved'] as const).map(st => (
                <button
                  key={st}
                  type="button"
                  onClick={() => updateComplaintStatus(selectedComplaint.id, st)}
                  className={`px-2 py-1.5 rounded-lg text-[10px] font-bold border transition ${
                    selectedComplaint.status === st
                      ? 'bg-blue-600 text-white border-blue-600'
                      : 'bg-white text-slate-700 border-slate-200 hover:border-blue-400'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>

          {/* Convert to Work Order action button */}
          <button
            onClick={() => {
              convertComplaintToWorkOrder(selectedComplaint.id);
              setIsDrawerOpen(false);
            }}
            className="w-full bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold py-2.5 px-4 rounded-xl flex items-center justify-center gap-2 shadow-sm transition"
          >
            <Wrench className="w-4 h-4 text-sky-400" />
            <span>Convert to Work Order & Dispatch</span>
          </button>
        </div>

        {/* Google Maps Live Inspection Modal */}
        <GoogleMapsModal
          isOpen={isGoogleModalOpen}
          onClose={() => setIsGoogleModalOpen(false)}
          coordinates={googleModalCoords}
          title={googleModalTitle}
          subtitle={googleModalSubtitle}
        />
      </aside>
    );
  }

  // CASE 2: MUNICIPAL ASSET DOSSIER (Full Inspector)
  if (!selectedAsset) return null;

  const linkedWorkOrder = workOrders.find(w => w.assetId === selectedAsset.id);
  const linkedComplaints = complaints.filter(c => c.assetId === selectedAsset.id);

  return (
    <aside className="w-full lg:w-[400px] shrink-0 bg-white border-l border-slate-200 h-full flex flex-col overflow-y-auto text-slate-800 shadow-xl relative z-20">
      {/* Header Bar */}
      <div className="p-4 border-b border-slate-200 bg-white/95 sticky top-0 z-10 backdrop-blur-md flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="font-mono text-xs font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
            {selectedAsset.assetCode || selectedAsset.id}
          </span>
          {/* Provenance Tag */}
          <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded flex items-center gap-1 ${
            selectedAsset.provenance === 'FIELD_VERIFIED'
              ? 'bg-emerald-50 text-emerald-800 border border-emerald-300'
              : 'bg-slate-100 text-slate-700 border border-slate-300'
          }`}>
            <ShieldCheck className="w-3 h-3" />
            {selectedAsset.provenance || 'FIELD_VERIFIED'}
          </span>
        </div>

        <button
          onClick={() => {
            setSelectedAsset(null);
            setIsDrawerOpen(false);
          }}
          className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="p-4 space-y-4">
        {/* Title & Metadata */}
        <div>
          <div className="flex items-center justify-between text-[11px] text-slate-500 font-mono mb-1">
            <span className="capitalize">{selectedAsset.category} • Ward {selectedAsset.wardId}</span>
            <span>{selectedAsset.landUseZone} Zone</span>
          </div>
          <h2 className="text-base font-bold text-slate-900 leading-snug">
            {selectedAsset.name}
          </h2>
          <div className="text-[11px] font-mono text-slate-500 mt-1 flex items-center gap-1">
            <MapPin className="w-3 h-3 text-blue-600" />
            {selectedAsset.coordinates[0].toFixed(5)}° N, {selectedAsset.coordinates[1].toFixed(5)}° E
          </div>
        </div>

        {/* Condition Selector (Live GIS Update) */}
        <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-500">
              Condition Status (Live GIS Update)
            </span>
            <span className={`text-[10px] font-bold px-1.5 py-0.2 rounded font-mono ${
              selectedAsset.condition === 'good' ? 'bg-emerald-100 text-emerald-800' : selectedAsset.condition === 'fair' ? 'bg-amber-100 text-amber-800' : 'bg-red-100 text-red-800'
            }`}>
              {selectedAsset.condition.toUpperCase()}
            </span>
          </div>

          <div className="grid grid-cols-3 gap-1.5">
            {(['good', 'fair', 'critical'] as AssetCondition[]).map(c => (
              <button
                key={c}
                onClick={() => updateAssetCondition(selectedAsset.id, c)}
                className={`py-1.5 px-2 rounded-lg text-xs font-semibold capitalize transition border ${
                  selectedAsset.condition === c
                    ? c === 'good'
                      ? 'bg-emerald-600 text-white border-emerald-700 shadow-xs'
                      : c === 'fair'
                      ? 'bg-amber-500 text-white border-amber-600 shadow-xs'
                      : 'bg-red-600 text-white border-red-700 shadow-xs'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        </div>

        {/* Google Maps Real-time Navigation & Street View Tools */}
        <div className="p-3 bg-gradient-to-br from-blue-50/70 to-indigo-50/60 rounded-xl border border-blue-200/90 text-xs space-y-2">
          <div className="flex items-center justify-between">
            <span className="font-bold text-slate-800 flex items-center gap-1.5 text-xs">
              <GoogleMapsIcon className="w-4 h-4" />
              <span>Google Maps Field Navigation</span>
            </span>
            <span className="text-[10px] font-mono text-blue-700 bg-white px-1.5 py-0.5 rounded border border-blue-200 font-bold">
              GPS READY
            </span>
          </div>

          <div className="grid grid-cols-2 gap-1.5">
            <a
              href={`https://www.google.com/maps/search/?api=1&query=${selectedAsset.coordinates[0]},${selectedAsset.coordinates[1]}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-1.5 bg-white hover:bg-blue-50 text-blue-700 font-semibold py-1.5 px-2 rounded-lg border border-blue-200 transition text-[11px] shadow-xs"
            >
              <ExternalLink className="w-3 h-3" />
              <span>Google Maps App</span>
            </a>
            <a
              href={`https://www.google.com/maps/dir/?api=1&destination=${selectedAsset.coordinates[0]},${selectedAsset.coordinates[1]}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-1.5 px-2 rounded-lg transition text-[11px] shadow-xs"
            >
              <Navigation className="w-3 h-3" />
              <span>Get Directions</span>
            </a>
          </div>

          <button
            onClick={() => {
              setGoogleModalCoords(selectedAsset.coordinates);
              setGoogleModalTitle(`${selectedAsset.assetCode || selectedAsset.id} - ${selectedAsset.name}`);
              setGoogleModalSubtitle(`Ward ${selectedAsset.wardId} • ${selectedAsset.landUseZone} Zone`);
              setIsGoogleModalOpen(true);
            }}
            className="w-full flex items-center justify-center gap-1.5 bg-slate-900 hover:bg-slate-800 text-white font-medium py-1.5 px-2 rounded-lg transition text-[11px] shadow-xs"
          >
            <Compass className="w-3.5 h-3.5 text-sky-400" />
            <span>Launch Live Google Maps 3D Modal</span>
          </button>
        </div>

        {/* Provenance Details */}
        <div className="p-3 bg-slate-50/80 rounded-xl border border-slate-200 text-xs space-y-1.5">
          <div className="text-[10px] font-mono uppercase tracking-wider text-slate-400 font-bold">
            Data Provenance & Audit Trail
          </div>
          <div className="flex items-center justify-between text-slate-600">
            <span>Inspector / Surveyor:</span>
            <span className="font-semibold text-slate-900">{selectedAsset.inspectorName || selectedAsset.verifiedBy || 'Er. Ramesh Verma'}</span>
          </div>
          <div className="flex items-center justify-between text-slate-600">
            <span>Last Survey Audit:</span>
            <span className="font-mono text-slate-900">{selectedAsset.lastSurveyDate}</span>
          </div>
          <div className="flex items-center justify-between text-slate-600">
            <span>Estimated Repair Cost:</span>
            <span className="font-mono font-bold text-slate-900">
              ₹{selectedAsset.estimatedRepairCost.toLocaleString('en-IN')}
            </span>
          </div>
        </div>

        {/* Specifications */}
        {selectedAsset.specifications && Object.keys(selectedAsset.specifications).length > 0 && (
          <div className="p-3 bg-white rounded-xl border border-slate-200 text-xs">
            <div className="text-[10px] font-mono uppercase tracking-wider text-slate-400 font-bold mb-2">
              Engineering Specifications
            </div>
            <div className="grid grid-cols-2 gap-2">
              {Object.entries(selectedAsset.specifications).map(([key, value]) => (
                <div key={key} className="p-2 bg-slate-50 rounded-lg border border-slate-100">
                  <span className="text-[10px] text-slate-400 block truncate">{key}</span>
                  <span className="font-semibold text-slate-800 text-[11px] block mt-0.5 truncate">{value}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Linked Citizen Grievances */}
        <div className="p-3 bg-white rounded-xl border border-slate-200 text-xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 font-bold">
              Citizen Grievances ({linkedComplaints.length})
            </span>
            {linkedComplaints.length > 0 && (
              <span className="text-[10px] font-bold text-red-600 bg-red-50 px-1.5 py-0.2 rounded border border-red-200">
                Escalated
              </span>
            )}
          </div>
          {linkedComplaints.length === 0 ? (
            <p className="text-[11px] text-slate-500 italic">No citizen grievances linked to this asset.</p>
          ) : (
            <div className="space-y-2">
              {linkedComplaints.map(c => (
                <div key={c.id} className="p-2 bg-slate-50 rounded-lg border border-slate-200">
                  <div className="flex items-center justify-between text-[10px] font-mono text-slate-500">
                    <span className="font-bold text-blue-700">{c.ticketNumber}</span>
                    <span>{c.submittedAt}</span>
                  </div>
                  <div className="font-semibold text-slate-800 text-[11px] mt-0.5">{c.title}</div>
                  <p className="text-[10px] text-slate-600 mt-0.5 line-clamp-1">"{c.description}"</p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Primary Action Button: Dispatch Work Order */}
        {!isCreatingWorkOrder ? (
          linkedWorkOrder ? (
            <div className="p-3 bg-blue-50/70 border border-blue-200 rounded-xl space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-blue-900">Active Work Order</span>
                <span className="font-mono text-[10px] font-bold bg-blue-100 text-blue-800 px-2 py-0.5 rounded">
                  {linkedWorkOrder.workOrderNumber}
                </span>
              </div>
              <p className="text-[11px] text-slate-600">
                Assigned to {linkedWorkOrder.assignedContractor}. Status: {linkedWorkOrder.status.replace('_', ' ').toUpperCase()}.
              </p>
              <button
                onClick={() => {
                  setActiveTab('work_orders');
                  setIsDrawerOpen(false);
                }}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs py-2 px-3 rounded-lg transition"
              >
                View in Work Order Kanban →
              </button>
            </div>
          ) : (
            <button
              onClick={() => handleStartCreateWO(selectedAsset)}
              className="w-full bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold py-3 px-4 rounded-xl flex items-center justify-center gap-2 shadow-sm transition"
            >
              <Wrench className="w-4 h-4" />
              <span>+ Dispatch Work Order</span>
            </button>
          )
        ) : (
          /* Inline Work Order Modal Form */
          <form onSubmit={handleSubmitWorkOrder} className="p-3 bg-slate-50 border border-blue-200 rounded-xl space-y-2.5 text-xs">
            <div className="flex items-center justify-between border-b border-slate-200 pb-1.5">
              <span className="font-bold text-slate-900">Dispatch Work Order</span>
              <button
                type="button"
                onClick={() => setIsCreatingWorkOrder(false)}
                className="text-slate-400 hover:text-slate-700"
              >
                ✕
              </button>
            </div>

            <div>
              <label className="block text-[10px] font-mono text-slate-500 mb-1">Title</label>
              <input
                type="text"
                value={woTitle}
                onChange={e => setWoTitle(e.target.value)}
                required
                className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs focus:ring-1 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-[10px] font-mono text-slate-500 mb-1">Priority & Budget (₹ INR)</label>
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={woPriority}
                  onChange={e => setWoPriority(e.target.value as any)}
                  className="px-2 py-1.5 rounded-lg border border-slate-300 text-xs"
                >
                  <option value="high">High Priority</option>
                  <option value="medium">Medium Priority</option>
                  <option value="low">Low Priority</option>
                </select>
                <input
                  type="number"
                  value={woBudget}
                  onChange={e => setWoBudget(Number(e.target.value))}
                  className="px-2 py-1.5 rounded-lg border border-slate-300 text-xs font-mono"
                />
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-mono text-slate-500 mb-1">Contractor / Execution Gang</label>
              <input
                type="text"
                value={woContractor}
                onChange={e => setWoContractor(e.target.value)}
                className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs"
              />
            </div>

            <div className="flex gap-2 pt-1">
              <button
                type="button"
                onClick={() => setIsCreatingWorkOrder(false)}
                className="flex-1 py-1.5 border border-slate-300 rounded-lg hover:bg-slate-100 text-slate-700"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex-1 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-bold shadow-xs"
              >
                Confirm Dispatch
              </button>
            </div>
          </form>
        )}
      </div>

      {/* Google Maps Live Inspection Modal */}
      <GoogleMapsModal
        isOpen={isGoogleModalOpen}
        onClose={() => setIsGoogleModalOpen(false)}
        coordinates={googleModalCoords}
        title={googleModalTitle}
        subtitle={googleModalSubtitle}
      />
    </aside>
  );
};
