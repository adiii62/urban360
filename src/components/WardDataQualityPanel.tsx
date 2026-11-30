import React from 'react';
import { useMunicipal } from '../context/MunicipalContext';
import { ShieldCheck, Database, CheckCircle2, AlertCircle, ArrowRight } from 'lucide-react';

export const WardDataQualityPanel: React.FC = () => {
  const { wards, assets, setActiveTab, setFilters } = useMunicipal();

  const totalAssets = assets.length;
  const totalVerified = assets.filter(a => a.provenance === 'FIELD_VERIFIED').length;
  const totalLegacy = assets.filter(a => a.provenance === 'LEGACY_CSV').length;
  const overallVerifiedPct = totalAssets > 0 ? Math.round((totalVerified / totalAssets) * 100) : 0;

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-4">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
        <div className="flex items-center gap-2">
          <div className="p-1.5 bg-blue-50 text-blue-700 rounded-lg">
            <ShieldCheck className="w-4 h-4 text-blue-600" />
          </div>
          <div>
            <h3 className="text-xs font-bold text-slate-900">
              Municipal Data Quality & Ground-Truthing Governance
            </h3>
            <p className="text-[11px] text-slate-500">
              Real-time audit tracking comparing Field GPS Verified assets against Legacy CSV records.
            </p>
          </div>
        </div>

        {/* Global verified pill */}
        <div className="flex items-center gap-2">
          <div className="text-right">
            <span className="text-[10px] font-mono text-slate-400 uppercase">Overall Ground-Truth</span>
            <div className="text-sm font-bold font-mono text-emerald-700">
              {overallVerifiedPct}% Verified ({totalVerified}/{totalAssets})
            </div>
          </div>
        </div>
      </div>

      {/* Ward-wise Stacked Bars */}
      <div className="space-y-3.5">
        {wards.map(ward => {
          const wardAssets = assets.filter(a => a.wardId === ward.id);
          const verified = wardAssets.filter(a => a.provenance === 'FIELD_VERIFIED').length;
          const legacy = wardAssets.filter(a => a.provenance === 'LEGACY_CSV').length;
          const total = wardAssets.length;
          const verifiedPct = total > 0 ? Math.round((verified / total) * 100) : 0;
          const legacyPct = total > 0 ? 100 - verifiedPct : 0;

          return (
            <div key={ward.id} className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-800 flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: ward.color }} />
                  <span>{ward.name.split(':')[0]}</span>
                  <span className="text-[10px] text-slate-400 font-mono">({ward.code})</span>
                </span>

                <div className="flex items-center gap-3 text-[11px] font-mono">
                  <span className="text-emerald-700 font-bold">
                    {verified} Verified ({verifiedPct}%)
                  </span>
                  <span className="text-slate-400">•</span>
                  <span className="text-amber-700 font-bold">
                    {legacy} Legacy CSV ({legacyPct}%)
                  </span>
                </div>
              </div>

              {/* Stacked Progress Bar */}
              <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden flex border border-slate-200">
                <div
                  style={{ width: `${verifiedPct}%` }}
                  className="bg-emerald-500 h-full transition-all duration-500 relative group cursor-pointer"
                  title={`Field Verified: ${verified} assets (${verifiedPct}%)`}
                />
                <div
                  style={{ width: `${legacyPct}%` }}
                  className="bg-amber-400 h-full transition-all duration-500 relative group cursor-pointer"
                  title={`Legacy CSV Pending Field Audit: ${legacy} assets (${legacyPct}%)`}
                />
              </div>
            </div>
          );
        })}
      </div>

      {/* Legend & Action */}
      <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center justify-between text-xs gap-3">
        <div className="flex items-center gap-4 text-[11px]">
          <span className="flex items-center gap-1.5 text-slate-700">
            <span className="w-2.5 h-2.5 rounded-sm bg-emerald-500" />
            <span>Field GPS Verified (Inspector Signed)</span>
          </span>
          <span className="flex items-center gap-1.5 text-slate-700">
            <span className="w-2.5 h-2.5 rounded-sm bg-amber-400" />
            <span>Legacy CSV (Awaiting Ground Audit)</span>
          </span>
        </div>

        <button
          onClick={() => {
            setFilters(prev => ({ ...prev, wardId: 'all', searchQuery: '' }));
            setActiveTab('registry');
          }}
          className="text-xs text-blue-600 hover:text-blue-800 font-semibold flex items-center gap-1"
        >
          <span>Open Audit Registry</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
