import React, { useState } from 'react';
import { useMunicipal } from '../context/MunicipalContext';
import { MunicipalAsset, AssetCategory, AssetCondition } from '../types';
import {
  Search,
  Filter,
  Download,
  Upload,
  CheckCircle2,
  AlertTriangle,
  MapPin,
  Eye,
  CheckSquare,
  Square,
  Sparkles,
  Building2,
  Calendar,
  Layers,
  FileSpreadsheet,
  ArrowUpRight
} from 'lucide-react';
import { GoogleMapsIcon } from './GoogleMapsModal';

export const AssetRegistryView: React.FC = () => {
  const {
    assets,
    wards,
    role,
    updateAssetCondition,
    flagAssetCondition,
    flyToAsset,
    setIsImportModalOpen,
    addToast
  } = useMunicipal();

  const isCitizenRole = role === 'citizen';
  const [flaggingAsset, setFlaggingAsset] = useState<MunicipalAsset | null>(null);
  const [flagReason, setFlagReason] = useState('');
  const [flagUrgency, setFlagUrgency] = useState<'high' | 'medium' | 'low'>('medium');
  const [flagError, setFlagError] = useState('');
  const [isFlagging, setIsFlagging] = useState(false);

  const [search, setSearch] = useState('');
  const [selectedWard, setSelectedWard] = useState<number | 'all'>('all');
  const [selectedCategory, setSelectedCategory] = useState<AssetCategory | 'all'>('all');
  const [selectedCondition, setSelectedCondition] = useState<AssetCondition | 'all'>('all');
  const [selectedProvenance, setSelectedProvenance] = useState<'all' | 'FIELD_VERIFIED' | 'LEGACY_CSV'>('all');
  const [selectedAssetIds, setSelectedAssetIds] = useState<string[]>([]);

  // Filtering
  const filteredAssets = assets.filter(a => {
    if (selectedWard !== 'all' && a.wardId !== selectedWard) return false;
    if (selectedCategory !== 'all' && a.category !== selectedCategory) return false;
    if (selectedCondition !== 'all' && a.condition !== selectedCondition) return false;
    if (selectedProvenance !== 'all' && (a.provenance || 'FIELD_VERIFIED') !== selectedProvenance) return false;

    if (search.trim()) {
      const q = search.toLowerCase();
      const matchName = a.name.toLowerCase().includes(q);
      const matchId = a.id.toLowerCase().includes(q);
      const matchCode = (a.assetCode || '').toLowerCase().includes(q);
      const matchWard = a.wardName.toLowerCase().includes(q);
      if (!matchName && !matchId && !matchCode && !matchWard) return false;
    }
    return true;
  });

  const handleToggleSelectAll = () => {
    if (selectedAssetIds.length === filteredAssets.length) {
      setSelectedAssetIds([]);
    } else {
      setSelectedAssetIds(filteredAssets.map(a => a.id));
    }
  };

  const handleToggleSelect = (id: string) => {
    setSelectedAssetIds(prev =>
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    );
  };

  const handleBulkVerify = () => {
    if (selectedAssetIds.length === 0) return;
    selectedAssetIds.forEach(id => {
      updateAssetCondition(id, 'good', 'Bulk field verified by Municipal Verification Team');
    });
    addToast({
      type: 'success',
      title: 'Bulk Verification Complete',
      message: `${selectedAssetIds.length} assets marked as FIELD VERIFIED in Good condition.`
    });
    setSelectedAssetIds([]);
  };

  const handleExportCSV = () => {
    const headers = ["Asset Code", "ID", "Name", "Category", "Ward", "Condition", "Provenance", "Survey Date", "Est. Cost INR", "Lat", "Lng"];
    const rows = filteredAssets.map(a => [
      a.assetCode || a.id,
      a.id,
      `"${a.name.replace(/"/g, '""')}"`,
      a.category,
      a.wardId,
      a.condition,
      a.provenance || 'FIELD_VERIFIED',
      a.lastSurveyDate,
      a.estimatedRepairCost,
      a.coordinates[0],
      a.coordinates[1]
    ]);

    const csvContent = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `Urban360_Municipal_Asset_Registry_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    addToast({
      type: 'info',
      title: 'CSV Export Generated',
      message: `Exported ${filteredAssets.length} municipal records.`
    });
  };

  return (
    <div className="flex-1 h-full flex flex-col bg-slate-50 overflow-hidden">
      {/* Top Action Header */}
      <div className="bg-white border-b border-slate-200 px-6 py-4 flex flex-wrap items-center justify-between gap-4 shadow-xs">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-lg font-bold text-slate-900 tracking-tight">
              Municipal Asset Registry
            </h2>
            <span className="bg-teal-50 text-teal-800 text-[11px] font-mono font-bold px-2 py-0.5 rounded border border-teal-200">
              {assets.length} Total Registered
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Searchable spatial inventory with data provenance, condition tracking, and bulk verification
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={() => setIsImportModalOpen(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-teal-300 bg-teal-50 hover:bg-teal-100 text-teal-800 text-xs font-bold transition shadow-xs"
          >
            <Upload className="w-3.5 h-3.5 text-teal-600" />
            <span>Import Records (CSV/GeoJSON)</span>
          </button>

          <button
            onClick={handleExportCSV}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold transition shadow-xs"
          >
            <Download className="w-3.5 h-3.5 text-slate-600" />
            <span>Export CSV</span>
          </button>

          {selectedAssetIds.length > 0 && (
            <button
              onClick={handleBulkVerify}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition shadow-xs animate-fadeIn"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Verify Selected ({selectedAssetIds.length})</span>
            </button>
          )}
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="bg-white border-b border-slate-200 px-6 py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex flex-wrap items-center gap-2.5 flex-1">
          {/* Search Input */}
          <div className="relative min-w-[220px] max-w-sm flex-1">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search code (e.g. STR-W02), name, ward..."
              className="w-full bg-slate-50 border border-slate-200 rounded-lg pl-8 pr-3 py-1.5 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-teal-500 focus:bg-white transition"
            />
          </div>

          {/* Ward filter */}
          <select
            value={selectedWard}
            onChange={e => setSelectedWard(e.target.value === 'all' ? 'all' : Number(e.target.value))}
            className="bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-700 font-medium focus:outline-none focus:border-teal-500"
          >
            <option value="all">All Wards</option>
            {wards.map(w => (
              <option key={w.id} value={w.id}>{w.code}: {w.name.split(':')[1]?.trim() || w.name}</option>
            ))}
          </select>

          {/* Category filter */}
          <select
            value={selectedCategory}
            onChange={e => setSelectedCategory(e.target.value as any)}
            className="bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-700 font-medium focus:outline-none focus:border-teal-500"
          >
            <option value="all">All Categories</option>
            <option value="road">Roads</option>
            <option value="drain">Stormwater Drains</option>
            <option value="streetlight">Streetlights</option>
            <option value="park">Public Parks</option>
          </select>

          {/* Condition filter */}
          <select
            value={selectedCondition}
            onChange={e => setSelectedCondition(e.target.value as any)}
            className="bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-700 font-medium focus:outline-none focus:border-teal-500"
          >
            <option value="all">All Conditions</option>
            <option value="good">Good (Healthy)</option>
            <option value="fair">Fair (Needs Maintenance)</option>
            <option value="critical">Critical (Defect Gap)</option>
          </select>

          {/* Provenance filter */}
          <select
            value={selectedProvenance}
            onChange={e => setSelectedProvenance(e.target.value as any)}
            className="bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-700 font-medium focus:outline-none focus:border-teal-500"
          >
            <option value="all">All Provenance</option>
            <option value="FIELD_VERIFIED">Field Verified</option>
            <option value="LEGACY_CSV">Legacy CSV</option>
          </select>
        </div>

        <div className="text-slate-500 text-xs font-medium">
          Showing <strong className="text-slate-900 font-bold">{filteredAssets.length}</strong> of {assets.length} assets
        </div>
      </div>

      {/* Main Table Area */}
      <div className="flex-1 overflow-auto p-6">
        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold">
              <tr>
                <th className="p-3 w-10">
                  <button
                    onClick={handleToggleSelectAll}
                    className="text-slate-400 hover:text-slate-700 transition"
                  >
                    {selectedAssetIds.length === filteredAssets.length && filteredAssets.length > 0 ? (
                      <CheckSquare className="w-4 h-4 text-teal-600" />
                    ) : (
                      <Square className="w-4 h-4" />
                    )}
                  </button>
                </th>
                <th className="p-3">Asset Code & ID</th>
                <th className="p-3">Infrastructure Name & Corridor</th>
                <th className="p-3">Ward & Zone</th>
                <th className="p-3">Condition Status</th>
                <th className="p-3">Est. Repair Cost</th>
                <th className="p-3">Data Provenance</th>
                <th className="p-3">Last Survey</th>
                <th className="p-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700 font-medium">
              {filteredAssets.length === 0 ? (
                <tr>
                  <td colSpan={9} className="p-8 text-center text-slate-400">
                    No matching assets found with current filters.
                  </td>
                </tr>
              ) : (
                filteredAssets.map(asset => {
                  const isSelected = selectedAssetIds.includes(asset.id);
                  const isVerified = asset.provenance === 'FIELD_VERIFIED';

                  return (
                    <tr
                      key={asset.id}
                      className={`hover:bg-slate-50/80 transition ${isSelected ? 'bg-teal-50/30' : ''}`}
                    >
                      <td className="p-3">
                        <button
                          onClick={() => handleToggleSelect(asset.id)}
                          className="text-slate-400 hover:text-slate-700 transition"
                        >
                          {isSelected ? (
                            <CheckSquare className="w-4 h-4 text-teal-600" />
                          ) : (
                            <Square className="w-4 h-4" />
                          )}
                        </button>
                      </td>
                      <td className="p-3">
                        <div className="font-mono font-bold text-blue-700 text-[11px]">
                          {asset.assetCode || asset.id}
                        </div>
                        <div className="text-[10px] text-slate-400 font-mono">
                          {asset.id}
                        </div>
                      </td>
                      <td className="p-3">
                        <div className="font-bold text-slate-900">
                          {asset.name}
                        </div>
                        <div className="text-[11px] text-slate-500 capitalize flex items-center gap-1.5 mt-0.5">
                          <span className="px-1.5 py-0.2 rounded bg-slate-100 font-semibold text-slate-600">
                            {asset.category}
                          </span>
                          {asset.isHighPriorityGap && (
                            <span className="text-red-600 font-bold flex items-center gap-0.5">
                              <AlertTriangle className="w-3 h-3" /> Priority Gap
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="p-3">
                        <div className="font-semibold text-slate-800">
                          Ward {asset.wardId}
                        </div>
                        <div className="text-[10px] text-slate-500">
                          {asset.landUseZone}
                        </div>
                      </td>
                      <td className="p-3">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                            asset.condition === 'critical'
                              ? 'bg-red-50 text-red-700 border border-red-200'
                              : asset.condition === 'fair'
                              ? 'bg-amber-50 text-amber-700 border border-amber-200'
                              : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          }`}
                        >
                          {asset.condition}
                        </span>
                      </td>
                      <td className="p-3 font-mono font-bold text-slate-900 tabular-nums">
                        ₹{asset.estimatedRepairCost.toLocaleString('en-IN')}
                      </td>
                      <td className="p-3">
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md font-mono text-[9px] font-bold tracking-wide uppercase ${
                            isVerified
                              ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                              : 'bg-slate-100 text-slate-600 border border-slate-200'
                          }`}
                        >
                          {isVerified ? (
                            <>
                              <CheckCircle2 className="w-2.5 h-2.5 text-emerald-600" />
                              FIELD VERIFIED
                            </>
                          ) : (
                            'LEGACY CSV'
                          )}
                        </span>
                      </td>
                      <td className="p-3 text-[11px] text-slate-600 font-mono tabular-nums">
                        {asset.lastSurveyDate}
                      </td>
                      <td className="p-3 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <a
                            href={`https://www.google.com/maps/search/?api=1&query=${asset.coordinates[0]},${asset.coordinates[1]}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-white hover:bg-slate-50 text-blue-700 text-[11px] font-semibold border border-blue-200 transition shadow-xs"
                            title="Open in Google Maps Navigation"
                          >
                            <GoogleMapsIcon className="w-3 h-3" />
                            <span className="hidden sm:inline">Maps</span>
                          </a>
                          <button
                            onClick={() => {
                              setFlaggingAsset(asset);
                              setFlagReason('');
                              setFlagError('');
                            }}
                            className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-800 text-[11px] font-bold border border-amber-200 transition shadow-xs"
                            title="Flag an infrastructure issue on this asset"
                          >
                            <AlertTriangle className="w-3 h-3" />
                            <span>{isCitizenRole ? 'Report Issue' : 'Flag'}</span>
                          </button>
                          <button
                            onClick={() => flyToAsset(asset)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-teal-50 hover:bg-teal-100 text-teal-800 text-[11px] font-bold border border-teal-200 transition shadow-xs"
                            title="Locate and open dossier on GIS command map"
                          >
                            <span>Fly to Map</span>
                            <ArrowUpRight className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Citizen / User Asset Flag Modal */}
      {flaggingAsset && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-md p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-sm font-bold text-slate-900">Report Asset Condition Issue</h3>
                <p className="text-[11px] text-slate-500 font-mono">{flaggingAsset.assetCode} • {flaggingAsset.name}</p>
              </div>
            </div>

            {flagError && (
              <div className="p-2.5 rounded-lg bg-red-50 border border-red-200 text-red-700 text-xs font-semibold">
                {flagError}
              </div>
            )}

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Issue Description *</label>
                <textarea
                  rows={3}
                  value={flagReason}
                  onChange={e => setFlagReason(e.target.value)}
                  placeholder="Describe the defect or hazard observed..."
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-xs text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Urgency</label>
                <select
                  value={flagUrgency}
                  onChange={e => setFlagUrgency(e.target.value as any)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2 text-xs font-bold text-slate-800"
                >
                  <option value="high">High (Safety Hazard)</option>
                  <option value="medium">Medium (Needs Repair)</option>
                  <option value="low">Low (Minor)</option>
                </select>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setFlaggingAsset(null)}
                className="px-3.5 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isFlagging}
                onClick={async () => {
                  setIsFlagging(true);
                  setFlagError('');
                  const res = await flagAssetCondition(flaggingAsset.id, flagReason, flagUrgency);
                  setIsFlagging(false);
                  if (!res.success) {
                    setFlagError(res.error || 'Failed to flag asset.');
                  } else {
                    setFlaggingAsset(null);
                  }
                }}
                className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold shadow-sm disabled:opacity-50"
              >
                {isFlagging ? 'Submitting...' : 'Submit Flag'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
