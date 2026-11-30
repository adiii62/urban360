import React, { useState } from 'react';
import { useMunicipal } from '../context/MunicipalContext';
import {
  Settings,
  Building2,
  Sliders,
  RotateCcw,
  Save,
  CheckCircle2,
  AlertTriangle,
  Clock,
  IndianRupee,
  Layers,
  Users,
  Shield,
  HelpCircle
} from 'lucide-react';

export const AdminSettingsView: React.FC = () => {
  const {
    systemSettings,
    updateSystemSettings,
    wards,
    updateWardConfig,
    resetPilotDemoData,
    addToast,
    role
  } = useMunicipal();

  const [defaultChoropleth, setDefaultChoropleth] = useState(systemSettings.defaultChoropleth || 'DEFECT_DENSITY');
  const [defaultBufferRadius, setDefaultBufferRadius] = useState<300 | 500 | 1000>(systemSettings.defaultBufferRadiusMeters || 500);
  const [approvalThreshold, setApprovalThreshold] = useState(systemSettings.approvalCostThresholdInr || 25000);
  const [criticalComplaintsThreshold, setCriticalComplaintsThreshold] = useState(systemSettings.criticalComplaintsThreshold || 3);
  const [isResetConfirmOpen, setIsResetConfirmOpen] = useState(false);
  const [activeWardId, setActiveWardId] = useState<number>(1);

  const selectedWard = wards.find(w => w.id === activeWardId) || wards[0];
  const [wardBaseline, setWardBaseline] = useState(selectedWard?.baselineAvgResolutionDays || 15);
  const [wardBudget, setWardBudget] = useState(selectedWard?.monthlyBudgetInr || 3500000);
  const [wardCouncillor, setWardCouncillor] = useState(selectedWard?.councillor || '');

  // When switching selected ward
  const handleSelectWard = (id: number) => {
    setActiveWardId(id);
    const w = wards.find(item => item.id === id);
    if (w) {
      setWardBaseline(w.baselineAvgResolutionDays || 15);
      setWardBudget(w.monthlyBudgetInr || 3500000);
      setWardCouncillor(w.councillor || '');
    }
  };

  const handleSaveSettings = async () => {
    await updateSystemSettings({
      defaultChoropleth,
      defaultBufferRadiusMeters: defaultBufferRadius,
      approvalCostThresholdInr: Number(approvalThreshold),
      criticalComplaintsThreshold: Number(criticalComplaintsThreshold)
    });

    addToast({
      type: 'success',
      title: 'Settings Saved',
      message: 'Municipal operational parameters updated in database.'
    });
  };

  const handleSaveWard = async () => {
    if (!selectedWard) return;
    await updateWardConfig(selectedWard.id, {
      baselineAvgResolutionDays: Number(wardBaseline),
      monthlyBudgetInr: Number(wardBudget),
      councillor: wardCouncillor
    });

    addToast({
      type: 'success',
      title: 'Ward Parameters Updated',
      message: `Updated budget and turnaround baseline for ${selectedWard.name}.`
    });
  };

  const handleConfirmReset = async () => {
    await resetPilotDemoData();
    setIsResetConfirmOpen(false);
    addToast({
      type: 'info',
      title: 'Demo Baseline Restored',
      message: 'All transactional tables reseeded to initial 4-Ward Raigarh pilot state.'
    });
  };

  return (
    <div className="flex-1 flex flex-col h-full bg-slate-50 overflow-y-auto">
      {/* Header */}
      <div className="bg-white border-b border-slate-200 px-6 py-4 flex flex-wrap items-center justify-between gap-4 shadow-2xs">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-slate-100 text-slate-800 rounded-xl border border-slate-200">
            <Settings className="w-5 h-5 text-slate-700" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <span>Municipal Administration & Pilot Configuration</span>
              <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-blue-100 text-blue-800">
                HOST OPERATOR
              </span>
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Configure baseline SLAs, approval thresholds, ward budgets, and GIS defaults backed by SQLite.
            </p>
          </div>
        </div>

        <button
          onClick={handleSaveSettings}
          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition flex items-center gap-1.5 shadow-sm active:scale-95"
        >
          <Save className="w-3.5 h-3.5" />
          <span>Save System Settings</span>
        </button>
      </div>

      {/* Main Grid */}
      <div className="p-6 max-w-6xl mx-auto w-full space-y-6">
        {/* Section 1: GIS Map & Workflow Configuration */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-5">
          <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
            <Sliders className="w-4 h-4 text-blue-600" />
            <h2 className="text-sm font-bold text-slate-900">
              1. GIS Command & Spatial Layer Defaults
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-xs">
            {/* Default Choropleth */}
            <div className="space-y-1.5">
              <label className="font-semibold text-slate-800 flex items-center justify-between">
                <span>Default Ward Choropleth Mode</span>
                <span className="text-[10px] font-mono text-slate-400">Map Load Preference</span>
              </label>
              <select
                value={defaultChoropleth}
                onChange={e => setDefaultChoropleth(e.target.value as any)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-xs font-medium text-slate-800 focus:outline-none focus:border-blue-500 focus:bg-white"
              >
                <option value="DEFECT_DENSITY">Defect Density (Critical Assets Concentration)</option>
                <option value="GRIEVANCE_VOLUME">Grievance Volume (Citizen Open Complaints)</option>
                <option value="none">Standard Ward Outline (No Choropleth)</option>
              </select>
              <p className="text-[11px] text-slate-500">
                Governs the default polygon shading applied when officials open the GIS Command Map.
              </p>
            </div>

            {/* Default Buffer Radius */}
            <div className="space-y-1.5">
              <label className="font-semibold text-slate-800 flex items-center justify-between">
                <span>Service-Gap Buffer Radius Default</span>
                <span className="text-[10px] font-mono text-slate-400">Spatial Proximity</span>
              </label>
              <div className="grid grid-cols-3 gap-2">
                {[300, 500, 1000].map(radius => (
                  <button
                    key={radius}
                    type="button"
                    onClick={() => setDefaultBufferRadius(radius as any)}
                    className={`py-2 px-3 rounded-xl border text-xs font-bold transition ${
                      defaultBufferRadius === radius
                        ? 'bg-blue-50 border-blue-400 text-blue-700 ring-1 ring-blue-400 shadow-2xs'
                        : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    {radius === 1000 ? '1 km (Regional)' : `${radius}m (Local)`}
                  </button>
                ))}
              </div>
              <p className="text-[11px] text-slate-500">
                Radius used to compute underserved residential pockets around civic green spaces and drains.
              </p>
            </div>

            {/* Commissioner Approval Threshold */}
            <div className="space-y-1.5">
              <label className="font-semibold text-slate-800 flex items-center justify-between">
                <span>Commissioner Financial Sanction Threshold (₹)</span>
                <span className="text-[10px] font-mono text-slate-400">Executive Concurrence</span>
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 font-bold">₹</span>
                <input
                  type="number"
                  value={approvalThreshold}
                  onChange={e => setApprovalThreshold(Number(e.target.value))}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-8 pr-3 py-2 text-xs font-mono font-bold text-slate-900 focus:outline-none focus:border-blue-500 focus:bg-white"
                />
              </div>
              <p className="text-[11px] text-slate-500">
                Work orders with estimated expenditure above this ceiling require formal approval in the Commissioner Queue.
              </p>
            </div>

            {/* Critical Auto-Flag Threshold */}
            <div className="space-y-1.5">
              <label className="font-semibold text-slate-800 flex items-center justify-between">
                <span>Auto-Flag Critical Condition Threshold</span>
                <span className="text-[10px] font-mono text-slate-400">Citizen Complaints</span>
              </label>
              <input
                type="number"
                value={criticalComplaintsThreshold}
                onChange={e => setCriticalComplaintsThreshold(Number(e.target.value))}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2 text-xs font-mono font-bold text-slate-900 focus:outline-none focus:border-blue-500 focus:bg-white"
              />
              <p className="text-[11px] text-slate-500">
                Number of unaddressed citizen grievances clustered within 50m to automatically elevate an asset to CRITICAL.
              </p>
            </div>
          </div>
        </div>

        {/* Section 2: Ward Budgets & Baseline Turnaround Settings */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-5">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <Building2 className="w-4 h-4 text-emerald-600" />
              <h2 className="text-sm font-bold text-slate-900">
                2. Ward Capital Budgets & Pre-Pilot Turnaround Baselines
              </h2>
            </div>

            <div className="flex items-center gap-1.5">
              {wards.map(w => (
                <button
                  key={w.id}
                  onClick={() => handleSelectWard(w.id)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold transition border ${
                    activeWardId === w.id
                      ? 'bg-blue-600 text-white border-blue-700 shadow-2xs'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  Ward {w.id}
                </button>
              ))}
            </div>
          </div>

          {selectedWard && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5 text-xs">
              <div className="space-y-1.5">
                <label className="font-semibold text-slate-800">
                  Ward Representative / Councillor
                </label>
                <input
                  type="text"
                  value={wardCouncillor}
                  onChange={e => setWardCouncillor(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-xs text-slate-900 focus:outline-none focus:border-blue-500 focus:bg-white"
                />
              </div>

              <div className="space-y-1.5">
                <label className="font-semibold text-slate-800">
                  Pre-Pilot Baseline Turnaround (Days)
                </label>
                <input
                  type="number"
                  step="0.1"
                  value={wardBaseline}
                  onChange={e => setWardBaseline(Number(e.target.value))}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-xs font-mono font-bold text-slate-900 focus:outline-none focus:border-blue-500 focus:bg-white"
                />
                <p className="text-[11px] text-slate-500">
                  Historical average resolution time used for live ROI turnaround comparison.
                </p>
              </div>

              <div className="space-y-1.5">
                <label className="font-semibold text-slate-800">
                  Monthly Allocated Maintenance Budget (₹)
                </label>
                <input
                  type="number"
                  value={wardBudget}
                  onChange={e => setWardBudget(Number(e.target.value))}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-xs font-mono font-bold text-slate-900 focus:outline-none focus:border-blue-500 focus:bg-white"
                />
                <p className="text-[11px] text-slate-500">
                  Currently: ₹{(wardBudget / 100000).toFixed(1)} Lakhs for {selectedWard.population.toLocaleString('en-IN')} citizens.
                </p>
              </div>

              <div className="md:col-span-3 flex justify-end pt-2">
                <button
                  onClick={handleSaveWard}
                  className="px-4 py-1.5 bg-slate-800 hover:bg-slate-900 text-white rounded-xl text-xs font-bold transition flex items-center gap-1 shadow-2xs"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>Update Ward {selectedWard.id} Baseline</span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Section 3: One-Click Demo Reset Action */}
        <div className="bg-red-50/50 border border-red-200 rounded-2xl p-6 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-red-800 font-bold text-sm">
              <RotateCcw className="w-4 h-4 text-red-600" />
              <span>One-Click Municipal Demo Data Reset</span>
            </div>
            <p className="text-xs text-red-700 leading-relaxed max-w-xl">
              Truncates all transactional records (custom work orders, citizen tickets, imported batches) and reseeds the realistic 4-Ward Raigarh baseline so pilot presentations and council audits always start cleanly.
            </p>
          </div>

          <button
            onClick={() => setIsResetConfirmOpen(true)}
            className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-bold transition flex items-center gap-1.5 shadow-sm active:scale-95 shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Pilot Demo Data</span>
          </button>
        </div>
      </div>

      {/* Confirmation Modal */}
      {isResetConfirmOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-2xl max-w-md w-full space-y-4 animate-fadeIn">
            <div className="flex items-center gap-2.5 text-red-700 font-bold text-base">
              <AlertTriangle className="w-5 h-5 text-red-600" />
              <span>Confirm Demo Baseline Reset</span>
            </div>

            <p className="text-xs text-slate-700 leading-relaxed">
              This will re-initialize the SQLite database with the pristine Raigarh pilot dataset:
            </p>

            <ul className="text-xs text-slate-600 space-y-1 list-disc list-inside bg-slate-50 p-3 rounded-xl border border-slate-200">
              <li>4 Wards (Kotwali, Sanjay Complex, Chakradhar Nagar, Boerdad)</li>
              <li>27 Standard assets with field verification provenance tags</li>
              <li>9 Citizen service requests with active SLA deadlines</li>
              <li>6 Housing societies with Google Maps navigation coordinates</li>
            </ul>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => setIsResetConfirmOpen(false)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmReset}
                className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-bold shadow-sm"
              >
                Yes, Reseed Database
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
