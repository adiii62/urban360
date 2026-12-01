import React, { useState } from 'react';
import { useMunicipal } from '../context/MunicipalContext';
import { AssetCategory, AssetCondition, LandUseZone, MunicipalAsset } from '../types';
import {
  MapPin,
  Navigation,
  CheckCircle2,
  AlertTriangle,
  HardHat,
  FileCheck,
  ShieldCheck,
  ArrowRight,
  Sparkles,
  RotateCcw,
  Plus
} from 'lucide-react';

export const FieldSurveyView: React.FC = () => {
  const {
    wards,
    addAsset,
    assets,
    complaints,
    submitFieldSurveyForComplaint,
    setActiveTab,
    flyToAsset,
    findWardForCoordinates
  } = useMunicipal();

  const pendingFieldComplaints = complaints.filter(c => c.status === 'Submitted');
  const [surveyNotesByComplaint, setSurveyNotesByComplaint] = useState<Record<string, string>>({});
  const [surveyCostByComplaint, setSurveyCostByComplaint] = useState<Record<string, number>>({});

  const [wardId, setWardId] = useState<number>(1);
  const [category, setCategory] = useState<AssetCategory>('road');
  const [assetName, setAssetName] = useState('');
  const [description, setDescription] = useState('');
  const [condition, setCondition] = useState<AssetCondition>('critical');
  const [lat, setLat] = useState<string>('21.8974');
  const [lng, setLng] = useState<string>('83.3950');
  const [zone, setZone] = useState<LandUseZone>('Commercial');
  const [estCost, setEstCost] = useState<number>(120000);
  const [inspectorName, setInspectorName] = useState('Er. Suresh Patel (AE)');
  const [isGettingGps, setIsGettingGps] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [lastCreated, setLastCreated] = useState<MunicipalAsset | null>(null);

  const handleGetGps = () => {
    setIsGettingGps(true);
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setLat(pos.coords.latitude.toFixed(5));
          setLng(pos.coords.longitude.toFixed(5));
          const w = findWardForCoordinates(pos.coords.latitude, pos.coords.longitude);
          if (w) setWardId(w.id);
          setIsGettingGps(false);
        },
        () => {
          // Fallback to random coordinate in Ward 1 / 2
          const randomLat = (21.8950 + Math.random() * 0.015).toFixed(5);
          const randomLng = (83.3900 + Math.random() * 0.015).toFixed(5);
          setLat(randomLat);
          setLng(randomLng);
          setIsGettingGps(false);
        }
      );
    } else {
      setIsGettingGps(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const ward = wards.find(w => w.id === wardId) || wards[0];
    const created = addAsset({
      name: assetName || `${category.toUpperCase()} Infrastructure Section`,
      category,
      wardId,
      wardName: ward.name,
      coordinates: [parseFloat(lat), parseFloat(lng)],
      landUseZone: zone,
      condition,
      lastSurveyDate: new Date().toISOString().slice(0, 10),
      inspectorName,
      estimatedRepairCost: Number(estCost),
      specifications: {
        "Audit Status": "Field Ground-Surveyed",
        "GPS Accuracy": "±3.2 meters",
        "Survey Device": "GovTech Handheld Terminal"
      },
      notes: description
    });

    setLastCreated(created);
    setIsSubmitted(true);
  };

  const handleResetForm = () => {
    setAssetName('');
    setDescription('');
    setIsSubmitted(false);
    setLastCreated(null);
  };

  // Recent ground surveyed assets
  const recentSurveys = assets.filter(a => a.provenance === 'FIELD_VERIFIED').slice(0, 6);

  return (
    <div className="flex-1 h-full overflow-y-auto bg-slate-100 p-3 sm:p-6 text-slate-800">
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Top Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-xs">
          <div>
            <div className="flex items-center gap-2">
              <span className="p-2 rounded-xl bg-amber-500/10 text-amber-600 border border-amber-500/20">
                <HardHat className="w-5 h-5" />
              </span>
              <div>
                <h1 className="text-lg sm:text-xl font-bold text-slate-900 tracking-tight">
                  Mobile Field Survey & GPS Audit Station
                </h1>
                <p className="text-xs text-slate-500 mt-0.5">
                  Raigarh Municipal Corporation • Engineering Field Inspection Terminal
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-[11px] font-mono bg-emerald-50 text-emerald-700 px-3 py-1 rounded-full border border-emerald-200 font-bold flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              GPS ENGINE ONLINE
            </span>
          </div>
        </div>

        {/* Content Layout: Left Form + Right Audit Feed */}
        {/* Pending Citizen Grievances Queued for Field Survey */}
        <div className="bg-amber-50/70 border border-amber-200 rounded-2xl p-4 sm:p-5 space-y-3 shadow-xs">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-600" />
                <span>Incoming Citizen Grievances for Field Survey ({pendingFieldComplaints.length})</span>
              </h2>
              <p className="text-[11px] text-slate-600">
                Complete field inspection below to forward the grievance to Commissioner Approvals.
              </p>
            </div>
          </div>

          {pendingFieldComplaints.length === 0 ? (
            <div className="text-xs text-slate-500 bg-white/80 rounded-xl p-3 border border-amber-200/70">
              No pending citizen grievances awaiting field survey.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {pendingFieldComplaints.map(c => (
                <div key={c.id} className="bg-white border border-amber-200 rounded-xl p-3.5 space-y-2.5 shadow-xs">
                  <div className="flex items-center justify-between text-[10px]">
                    <span className="font-mono font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
                      {c.ticketNumber}
                    </span>
                    <span className="font-bold uppercase px-2 py-0.5 rounded bg-amber-100 text-amber-800">
                      {c.category} • {c.urgency}
                    </span>
                  </div>
                  <div className="text-xs font-bold text-slate-900">{c.title}</div>
                  <div className="text-[11px] text-slate-600 line-clamp-2">{c.description}</div>
                  <div className="text-[10px] text-slate-500 font-mono">
                    {c.wardName} • Reported by {c.citizenName}
                  </div>
                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <input
                      type="number"
                      placeholder="Est. Cost (₹45000)"
                      value={surveyCostByComplaint[c.id] ?? ''}
                      onChange={e =>
                        setSurveyCostByComplaint(prev => ({ ...prev, [c.id]: Number(e.target.value) }))
                      }
                      className="bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs font-mono"
                    />
                    <input
                      type="text"
                      placeholder="Field inspection note..."
                      value={surveyNotesByComplaint[c.id] ?? ''}
                      onChange={e =>
                        setSurveyNotesByComplaint(prev => ({ ...prev, [c.id]: e.target.value }))
                      }
                      className="bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      submitFieldSurveyForComplaint(c.id, {
                        estimatedCost: surveyCostByComplaint[c.id] || 45000,
                        fieldNotes: surveyNotesByComplaint[c.id] || 'Field verified on site.'
                      });
                      setActiveTab('approvals');
                    }}
                    className="w-full py-2 px-3 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition flex items-center justify-center gap-1.5"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Complete Field Survey &amp; Send for Approval</span>
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Main Audit Form (7 cols) */}
          <div className="lg:col-span-7 bg-white p-5 sm:p-6 rounded-2xl border border-slate-200 shadow-sm space-y-5">
            {isSubmitted && lastCreated ? (
              <div className="text-center py-8 space-y-4">
                <div className="w-14 h-14 bg-emerald-50 text-emerald-600 rounded-full mx-auto flex items-center justify-center border border-emerald-200">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">
                    Asset Audit Successfully Synchronized
                  </h3>
                  <p className="text-xs text-slate-500 mt-1 font-mono">
                    Asset ID: <strong className="text-blue-700">{lastCreated.assetCode || lastCreated.id}</strong>
                  </p>
                  <p className="text-xs text-slate-600 mt-2 max-w-sm mx-auto">
                    Spatial coordinates and defect classification instantly updated on the municipal GIS command map and registry.
                  </p>
                </div>

                <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-3">
                  <button
                    onClick={() => flyToAsset(lastCreated)}
                    className="w-full sm:w-auto bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs px-4 py-2 rounded-xl transition flex items-center justify-center gap-1.5"
                  >
                    <span>View on GIS Map</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={handleResetForm}
                    className="w-full sm:w-auto bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs px-4 py-2 rounded-xl transition flex items-center justify-center gap-1.5"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Log Another Asset</span>
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="border-b border-slate-100 pb-3">
                  <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 font-bold">
                    Section 1: Classification & Location
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-2">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Ward Location
                      </label>
                      <select
                        value={wardId}
                        onChange={e => setWardId(Number(e.target.value))}
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-medium focus:ring-2 focus:ring-blue-500 focus:outline-none"
                      >
                        {wards.map(w => (
                          <option key={w.id} value={w.id}>
                            {w.code}: {w.name.split(':')[1]?.trim() || w.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Asset Category
                      </label>
                      <select
                        value={category}
                        onChange={e => setCategory(e.target.value as AssetCategory)}
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-medium focus:ring-2 focus:ring-blue-500 focus:outline-none capitalize"
                      >
                        <option value="road">Road & Pavement</option>
                        <option value="drain">Stormwater Drain</option>
                        <option value="streetlight">Streetlight & High-Mast</option>
                        <option value="park">Public Park / Civic Green</option>
                      </select>
                    </div>
                  </div>
                </div>

                {/* Asset Name */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Asset Identifier / Street Name
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Subhash Chowk Primary Culvert Box, Station Rd High-Mast"
                    value={assetName}
                    onChange={e => setAssetName(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  />
                </div>

                {/* GPS Coordinates Capture */}
                <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200/80 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-blue-600" />
                      GPS Spatial Coordinates
                    </span>
                    <button
                      type="button"
                      onClick={handleGetGps}
                      disabled={isGettingGps}
                      className="text-xs bg-white hover:bg-slate-100 text-blue-700 border border-slate-200 font-semibold px-2.5 py-1 rounded-lg transition flex items-center gap-1 shadow-xs"
                    >
                      <Navigation className={`w-3 h-3 ${isGettingGps ? 'animate-spin' : ''}`} />
                      <span>{isGettingGps ? 'Locating...' : 'Lock Current GPS'}</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs font-mono">
                    <div>
                      <span className="text-[10px] text-slate-500">Latitude (° N)</span>
                      <input
                        type="text"
                        value={lat}
                        onChange={e => setLat(e.target.value)}
                        className="w-full mt-0.5 px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white"
                      />
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-500">Longitude (° E)</span>
                      <input
                        type="text"
                        value={lng}
                        onChange={e => setLng(e.target.value)}
                        className="w-full mt-0.5 px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white"
                      />
                    </div>
                  </div>
                </div>

                {/* Condition Rating */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Field Condition Assessment
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    <button
                      type="button"
                      onClick={() => setCondition('good')}
                      className={`py-2 px-3 rounded-xl text-xs font-bold transition border ${
                        condition === 'good'
                          ? 'bg-emerald-600 text-white border-emerald-700 shadow-sm'
                          : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      Good (Healthy)
                    </button>
                    <button
                      type="button"
                      onClick={() => setCondition('fair')}
                      className={`py-2 px-3 rounded-xl text-xs font-bold transition border ${
                        condition === 'fair'
                          ? 'bg-amber-500 text-white border-amber-600 shadow-sm'
                          : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      Fair (Repairable)
                    </button>
                    <button
                      type="button"
                      onClick={() => setCondition('critical')}
                      className={`py-2 px-3 rounded-xl text-xs font-bold transition border ${
                        condition === 'critical'
                          ? 'bg-red-600 text-white border-red-700 shadow-sm'
                          : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      Critical (Hazard Gap)
                    </button>
                  </div>
                </div>

                {/* Land Use Zone & Estimated Repair Cost */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Land-Use Zoning
                    </label>
                    <select
                      value={zone}
                      onChange={e => setZone(e.target.value as LandUseZone)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-medium"
                    >
                      <option value="Residential">Residential</option>
                      <option value="Commercial">Commercial</option>
                      <option value="Industrial">Industrial</option>
                      <option value="Public Green">Public Green</option>
                      <option value="Unplanned">Unplanned / Mixed</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Estimated Repair Budget (₹ INR)
                    </label>
                    <input
                      type="number"
                      value={estCost}
                      onChange={e => setEstCost(Number(e.target.value))}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-mono"
                    />
                  </div>
                </div>

                {/* Description / Field Notes */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Field Notes & Defect Description
                  </label>
                  <textarea
                    rows={3}
                    placeholder="Document physical structural defects, silt blockages, or safety hazards..."
                    value={description}
                    onChange={e => setDescription(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs py-3 rounded-xl shadow-sm transition flex items-center justify-center gap-2"
                >
                  <FileCheck className="w-4 h-4" />
                  <span>Submit & Index Ground Survey Record</span>
                </button>
              </form>
            )}
          </div>

          {/* Right Rail: Recent Ground Audits Feed (5 cols) */}
          <div className="lg:col-span-5 space-y-4">
            <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-sm space-y-3">
              <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                <span className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                  Recent Ground Verified Audits
                </span>
                <span className="text-[10px] font-mono text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded font-bold">
                  {recentSurveys.length} Audited
                </span>
              </div>

              <div className="space-y-2.5 max-h-[520px] overflow-y-auto">
                {recentSurveys.map(asset => (
                  <div
                    key={asset.id}
                    onClick={() => flyToAsset(asset)}
                    className="p-3 bg-slate-50 hover:bg-blue-50/60 rounded-xl border border-slate-200 hover:border-blue-300 cursor-pointer transition text-xs space-y-1 group"
                  >
                    <div className="flex items-center justify-between font-mono text-[10px]">
                      <span className="font-bold text-blue-700 group-hover:text-blue-800">
                        {asset.assetCode || asset.id}
                      </span>
                      <span className={`px-1.5 py-0.2 rounded font-bold uppercase ${
                        asset.condition === 'good' ? 'bg-emerald-100 text-emerald-800' : asset.condition === 'fair' ? 'bg-amber-100 text-amber-800' : 'bg-red-100 text-red-800'
                      }`}>
                        {asset.condition}
                      </span>
                    </div>
                    <div className="font-semibold text-slate-800 truncate">
                      {asset.name}
                    </div>
                    <div className="flex items-center justify-between text-[10px] text-slate-500">
                      <span>{asset.wardName}</span>
                      <span>By {asset.verifiedBy || asset.inspectorName}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
