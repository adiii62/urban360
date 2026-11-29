import React, { useState, useEffect, useRef } from 'react';
import { useMunicipal } from '../context/MunicipalContext';
import {
  Search,
  MapPin,
  ClipboardList,
  AlertTriangle,
  FileText,
  Building2,
  X,
  CornerDownLeft,
  ChevronRight,
  Layers,
  ArrowRight
} from 'lucide-react';

export const CommandPalette: React.FC = () => {
  const {
    isCommandPaletteOpen,
    setIsCommandPaletteOpen,
    assets,
    wards,
    complaints,
    workOrders,
    flyToAsset,
    flyToWard,
    setSelectedComplaint,
    setActiveTab,
    setIsDrawerOpen
  } = useMunicipal();

  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsCommandPaletteOpen(!isCommandPaletteOpen);
      } else if (e.key === 'Escape' && isCommandPaletteOpen) {
        setIsCommandPaletteOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isCommandPaletteOpen, setIsCommandPaletteOpen]);

  useEffect(() => {
    if (isCommandPaletteOpen) {
      setQuery('');
      setSelectedIndex(0);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [isCommandPaletteOpen]);

  if (!isCommandPaletteOpen) return null;

  const q = query.trim().toLowerCase();

  // Search Results
  const matchingAssets = assets.filter(a => {
    if (!q) return false;
    return (
      (a.assetCode && a.assetCode.toLowerCase().includes(q)) ||
      a.id.toLowerCase().includes(q) ||
      a.name.toLowerCase().includes(q) ||
      a.category.toLowerCase().includes(q) ||
      a.wardName.toLowerCase().includes(q) ||
      a.landUseZone.toLowerCase().includes(q)
    );
  }).slice(0, 5);

  const matchingWards = wards.filter(w => {
    if (!q) return false;
    return (
      w.name.toLowerCase().includes(q) ||
      w.code.toLowerCase().includes(q) ||
      w.councillor.toLowerCase().includes(q)
    );
  }).slice(0, 3);

  const matchingComplaints = complaints.filter(c => {
    if (!q) return false;
    return (
      c.ticketNumber.toLowerCase().includes(q) ||
      c.title.toLowerCase().includes(q) ||
      c.description.toLowerCase().includes(q) ||
      c.citizenName.toLowerCase().includes(q)
    );
  }).slice(0, 4);

  const matchingWorkOrders = workOrders.filter(w => {
    if (!q) return false;
    return (
      w.workOrderNumber.toLowerCase().includes(q) ||
      w.title.toLowerCase().includes(q) ||
      w.assignedContractor.toLowerCase().includes(q)
    );
  }).slice(0, 3);

  const totalResults = matchingAssets.length + matchingWards.length + matchingComplaints.length + matchingWorkOrders.length;

  const handleSelectAsset = (asset: typeof assets[0]) => {
    flyToAsset(asset);
    setIsCommandPaletteOpen(false);
  };

  const handleSelectWard = (ward: typeof wards[0]) => {
    flyToWard(ward);
    setIsCommandPaletteOpen(false);
  };

  const handleSelectComplaint = (complaint: typeof complaints[0]) => {
    setSelectedComplaint(complaint);
    setActiveTab('map');
    setIsDrawerOpen(true);
    setIsCommandPaletteOpen(false);
  };

  const handleSelectWorkOrder = (wo: typeof workOrders[0]) => {
    setActiveTab('work_orders');
    setIsCommandPaletteOpen(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 px-4 bg-slate-900/60 backdrop-blur-sm animate-fadeIn">
      <div
        className="w-full max-w-2xl bg-white border border-slate-200 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[75vh]"
        onClick={e => e.stopPropagation()}
      >
        {/* Search Input Bar */}
        <div className="flex items-center gap-3 px-4 py-3 border-b border-slate-200 bg-slate-50/70">
          <Search className="w-5 h-5 text-teal-600 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Search across Asset Codes (e.g. STR-W02-014), Wards, Corridors, or Tickets..."
            className="flex-1 bg-transparent text-sm text-slate-900 placeholder-slate-400 focus:outline-none font-medium"
          />
          <kbd className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded bg-white border border-slate-200 text-[10px] font-mono text-slate-500 shadow-xs">
            ESC
          </kbd>
          <button
            onClick={() => setIsCommandPaletteOpen(false)}
            className="p-1 rounded-lg hover:bg-slate-200 text-slate-400 hover:text-slate-700 transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Results List */}
        <div className="flex-1 overflow-y-auto p-3 space-y-4 text-xs">
          {!q && (
            <div className="p-6 text-center text-slate-400">
              <div className="w-12 h-12 rounded-xl bg-teal-50 text-teal-600 mx-auto flex items-center justify-center mb-2.5">
                <Search className="w-6 h-6 opacity-80" />
              </div>
              <p className="font-semibold text-slate-700 text-sm">Global Command & GIS Teleport</p>
              <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                Type an asset code, ward name, citizen ticket number, or street corridor to fly directly to it on the GIS command map.
              </p>
              <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
                <button
                  onClick={() => setQuery('ROA-W01')}
                  className="px-2.5 py-1 rounded-md bg-slate-100 hover:bg-teal-50 hover:text-teal-700 text-slate-600 font-mono text-[11px] transition"
                >
                  ROA-W01 (Roads)
                </button>
                <button
                  onClick={() => setQuery('Ward 2')}
                  className="px-2.5 py-1 rounded-md bg-slate-100 hover:bg-teal-50 hover:text-teal-700 text-slate-600 text-[11px] transition"
                >
                  Ward 2: Sanjay Complex
                </button>
                <button
                  onClick={() => setQuery('DRN')}
                  className="px-2.5 py-1 rounded-md bg-slate-100 hover:bg-teal-50 hover:text-teal-700 text-slate-600 font-mono text-[11px] transition"
                >
                  DRN (Drains)
                </button>
                <button
                  onClick={() => setQuery('RMC-GRV')}
                  className="px-2.5 py-1 rounded-md bg-slate-100 hover:bg-teal-50 hover:text-teal-700 text-slate-600 font-mono text-[11px] transition"
                >
                  RMC-GRV (Tickets)
                </button>
              </div>
            </div>
          )}

          {q && totalResults === 0 && (
            <div className="p-8 text-center text-slate-400">
              <AlertTriangle className="w-8 h-8 text-amber-500 mx-auto mb-2 opacity-80" />
              <p className="font-semibold text-slate-700">No matching municipal records</p>
              <p className="text-xs text-slate-500 mt-0.5">Try searching with a broader asset ID or street name.</p>
            </div>
          )}

          {/* Wards Section */}
          {matchingWards.length > 0 && (
            <div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 px-2 mb-1.5 flex items-center gap-1.5">
                <Building2 className="w-3.5 h-3.5 text-teal-600" />
                <span>Pilot Wards ({matchingWards.length})</span>
              </div>
              <div className="space-y-1">
                {matchingWards.map(w => (
                  <button
                    key={w.id}
                    onClick={() => handleSelectWard(w)}
                    className="w-full text-left px-3 py-2 rounded-xl hover:bg-teal-50/80 hover:border-teal-200 border border-transparent flex items-center justify-between group transition"
                  >
                    <div className="flex items-center gap-2.5">
                      <div className="w-7 h-7 rounded-lg bg-teal-100 text-teal-800 font-mono font-bold flex items-center justify-center text-[10px]">
                        W{w.id}
                      </div>
                      <div>
                        <div className="font-bold text-slate-900 group-hover:text-teal-900">
                          {w.name}
                        </div>
                        <div className="text-[11px] text-slate-500">
                          {w.councillor} • Health Score: <span className="font-semibold text-teal-700">{w.healthScore}%</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-1 text-[11px] font-semibold text-teal-600 opacity-0 group-hover:opacity-100 transition">
                      <span>Fly to Ward</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Assets Section */}
          {matchingAssets.length > 0 && (
            <div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 px-2 mb-1.5 flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-blue-600" />
                <span>Municipal Assets ({matchingAssets.length})</span>
              </div>
              <div className="space-y-1">
                {matchingAssets.map(a => (
                  <button
                    key={a.id}
                    onClick={() => handleSelectAsset(a)}
                    className="w-full text-left px-3 py-2 rounded-xl hover:bg-blue-50/80 hover:border-blue-200 border border-transparent flex items-center justify-between group transition"
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="font-mono font-bold text-[11px] px-1.5 py-0.5 rounded bg-blue-100 text-blue-800">
                        {a.assetCode || a.id}
                      </span>
                      <div>
                        <div className="font-bold text-slate-900 group-hover:text-blue-900">
                          {a.name}
                        </div>
                        <div className="text-[11px] text-slate-500 flex items-center gap-2">
                          <span className="capitalize">{a.category}</span>
                          <span>•</span>
                          <span>{a.wardName.split(':')[1]?.trim() || a.wardName}</span>
                          <span>•</span>
                          <span className={a.condition === 'critical' ? 'text-red-600 font-bold' : a.condition === 'fair' ? 'text-amber-600 font-bold' : 'text-emerald-600 font-bold'}>
                            {a.condition.toUpperCase()}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-1 text-[11px] font-semibold text-blue-600 opacity-0 group-hover:opacity-100 transition">
                      <span>Inspect Dossier</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Citizen Grievances Section */}
          {matchingComplaints.length > 0 && (
            <div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 px-2 mb-1.5 flex items-center gap-1.5">
                <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
                <span>Citizen Grievances ({matchingComplaints.length})</span>
              </div>
              <div className="space-y-1">
                {matchingComplaints.map(c => (
                  <button
                    key={c.id}
                    onClick={() => handleSelectComplaint(c)}
                    className="w-full text-left px-3 py-2 rounded-xl hover:bg-amber-50/80 hover:border-amber-200 border border-transparent flex items-center justify-between group transition"
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="font-mono font-bold text-[11px] px-1.5 py-0.5 rounded bg-amber-100 text-amber-800">
                        {c.ticketNumber}
                      </span>
                      <div>
                        <div className="font-bold text-slate-900 group-hover:text-amber-900">
                          {c.title}
                        </div>
                        <div className="text-[11px] text-slate-500">
                          By {c.citizenName} • {c.wardName}
                        </div>
                      </div>
                    </div>
                    <span className="text-[10px] font-bold uppercase text-red-600 bg-red-50 px-2 py-0.5 rounded border border-red-200">
                      {c.urgency}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Work Orders Section */}
          {matchingWorkOrders.length > 0 && (
            <div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 px-2 mb-1.5 flex items-center gap-1.5">
                <ClipboardList className="w-3.5 h-3.5 text-purple-600" />
                <span>Work Orders ({matchingWorkOrders.length})</span>
              </div>
              <div className="space-y-1">
                {matchingWorkOrders.map(wo => (
                  <button
                    key={wo.id}
                    onClick={() => handleSelectWorkOrder(wo)}
                    className="w-full text-left px-3 py-2 rounded-xl hover:bg-purple-50/80 hover:border-purple-200 border border-transparent flex items-center justify-between group transition"
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="font-mono font-bold text-[11px] px-1.5 py-0.5 rounded bg-purple-100 text-purple-800">
                        {wo.workOrderNumber}
                      </span>
                      <div>
                        <div className="font-bold text-slate-900 group-hover:text-purple-900">
                          {wo.title}
                        </div>
                        <div className="text-[11px] text-slate-500">
                          {wo.assignedContractor} • Est: ₹{wo.estimatedBudget.toLocaleString('en-IN')}
                        </div>
                      </div>
                    </div>
                    <span className="text-[10px] font-bold uppercase text-blue-700 bg-blue-50 px-2 py-0.5 rounded">
                      {wo.status.replace('_', ' ')}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer shortcuts */}
        <div className="px-4 py-2 border-t border-slate-200 bg-slate-50 text-[11px] text-slate-500 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span>Navigation: <kbd className="px-1 py-0.2 rounded bg-white border border-slate-300 font-mono text-[9px]">↑</kbd> <kbd className="px-1 py-0.2 rounded bg-white border border-slate-300 font-mono text-[9px]">↓</kbd></span>
            <span>Select: <kbd className="px-1 py-0.2 rounded bg-white border border-slate-300 font-mono text-[9px]">ENTER</kbd></span>
          </div>
          <span className="font-mono font-semibold text-teal-700">Urban360 Spatial Indexer</span>
        </div>
      </div>
    </div>
  );
};
