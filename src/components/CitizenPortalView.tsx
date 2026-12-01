import React, { useState } from 'react';
import { useMunicipal } from '../context/MunicipalContext';
import { ComplaintForm } from './ComplaintForm';
import { SlaBadge } from './SlaBadge';
import {
  ThumbsUp,
  PlusCircle,
  MapPin,
  Search,
  Building2,
  Smartphone
} from 'lucide-react';

export const CitizenPortalView: React.FC = () => {
  const {
    complaints,
    assets,
    workOrders,
    recentlyAddedComplaintIds,
    upvoteComplaint,
    wards,
    language,
    currentCitizen,
    openCitizenAuthModal,
    signOutCitizen,
    setFlyToLocation,
    setSelectedComplaint,
    setSelectedAsset,
    setIsDrawerOpen,
    setActiveTab
  } = useMunicipal();

  const [search, setSearch] = useState('');
  const [filterWard, setFilterWard] = useState<number | 'all'>('all');
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [filterScope, setFilterScope] = useState<'all' | 'my_grievances'>('all');
  const [isFilingModalOpen, setIsFilingModalOpen] = useState(false);

  const filtered = complaints.filter(c => {
    if (filterScope === 'my_grievances' && currentCitizen) {
      const isMine = c.citizenId === currentCitizen.id || c.phone.replace(/\D/g, '').includes(currentCitizen.phone);
      if (!isMine) return false;
    }
    if (filterWard !== 'all' && c.wardId !== filterWard) return false;
    if (filterCategory !== 'all' && c.category !== filterCategory) return false;
    if (filterStatus !== 'all' && c.status !== filterStatus) return false;
    if (search.trim() !== '') {
      const q = search.toLowerCase();
      return (
        c.title.toLowerCase().includes(q) ||
        c.description.toLowerCase().includes(q) ||
        c.ticketNumber.toLowerCase().includes(q) ||
        c.citizenName.toLowerCase().includes(q)
      );
    }
    return true;
  }).sort((a, b) => {
    if (a.status === 'Resolved' && b.status !== 'Resolved') return 1;
    if (a.status !== 'Resolved' && b.status === 'Resolved') return -1;
    const aTime = a.slaDeadline ? new Date(a.slaDeadline).getTime() : Number.MAX_SAFE_INTEGER;
    const bTime = b.slaDeadline ? new Date(b.slaDeadline).getTime() : Number.MAX_SAFE_INTEGER;
    return aTime - bTime;
  });

  const handleReportGrievanceClick = () => {
    if (!currentCitizen) {
      openCitizenAuthModal(() => setIsFilingModalOpen(true));
    } else {
      setIsFilingModalOpen(true);
    }
  };

  return (
    <div className="flex-1 h-full bg-white overflow-y-auto p-4 sm:p-6 space-y-5 bg-map-pattern">
      {/* Top Banner / Citizen Ward Health Scorecard with Vivid Royal Civic Blue Styling */}
      <div className="bg-gradient-to-r from-blue-700 via-blue-600 to-indigo-700 rounded-2xl p-6 shadow-xl border-2 border-blue-400/50 text-white relative overflow-hidden shrink-0">
        {/* Luminous Glow Accent Background */}
        <div className="absolute -right-16 -top-16 w-64 h-64 bg-sky-400/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute left-1/3 -bottom-12 w-48 h-48 bg-blue-400/15 rounded-full blur-2xl pointer-events-none" />

        <div className="relative z-10 flex flex-wrap items-center justify-between gap-5 mb-5">
          <div className="max-w-3xl">
            {/* Top pill badges */}
            <div className="flex flex-wrap items-center gap-2.5 mb-2">
              <span className="bg-blue-900/70 text-sky-200 text-xs font-black px-3 py-1 rounded-full border border-sky-300/60 uppercase tracking-wider shadow-inner flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse shadow-xs shadow-cyan-300" />
                Public Transparency Portal
              </span>
              <span className="text-sky-100 text-xs font-bold tracking-wide flex items-center gap-1.5 bg-blue-800/50 px-2.5 py-1 rounded-full border border-blue-400/30">
                <Building2 className="w-3.5 h-3.5 text-sky-300" />
                Raigarh Municipal Corporation
              </span>
            </div>

            {/* Primary Headline */}
            <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight drop-shadow-sm mt-1 leading-snug">
              Ward Infrastructure Health Scorecards &amp; Citizen Grievances
            </h1>

            {/* Highlighted Explanatory Ribbon */}
            <div className="mt-3 bg-blue-950/60 backdrop-blur-md rounded-xl p-3 border border-sky-400/40 text-xs sm:text-sm text-sky-100 leading-relaxed font-semibold flex items-center gap-2.5 shadow-inner">
              <div className="p-1.5 rounded-lg bg-sky-500/20 border border-sky-400/40 text-sky-300 shrink-0">
                <Smartphone className="w-4 h-4" />
              </div>
              <span>
                Every logged grievance is authenticated via citizen mobile phone number and fed directly into Urban360's automated gap analysis engine.
              </span>
            </div>
          </div>

          {/* Call to action button */}
          <button
            onClick={handleReportGrievanceClick}
            className="flex items-center gap-2.5 px-5 py-3 rounded-xl bg-white hover:bg-sky-50 text-blue-900 font-black text-xs sm:text-sm shadow-xl shadow-blue-950/20 transition active:scale-95 border-2 border-white shrink-0 group"
          >
            <PlusCircle className="w-4 h-4 text-blue-600 group-hover:scale-110 transition" />
            <span>+ File Official Grievance</span>
          </button>
        </div>

        {/* 4 Ward Scorecard Cards */}
        <div className="relative z-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {wards.map(ward => (
            <div
              key={ward.id}
              className="bg-white/95 hover:bg-white rounded-xl p-3.5 space-y-2 text-slate-800 shadow-md border-2 border-blue-200/80 hover:border-blue-400 transition"
            >
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-slate-900 truncate max-w-[140px]">
                  {ward.name.split(':')[1]?.trim() || ward.name}
                </span>
                <span className={`text-[10px] font-extrabold px-1.5 py-0.5 rounded ${
                  ward.healthScore >= 75
                    ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                    : ward.healthScore >= 60
                    ? 'bg-amber-100 text-amber-800 border border-amber-300'
                    : 'bg-red-100 text-red-800 border border-red-300'
                }`}>
                  {ward.healthScore}% Health
                </span>
              </div>

              {/* Progress bar */}
              <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full ${
                    ward.healthScore >= 75 ? 'bg-emerald-500' : ward.healthScore >= 60 ? 'bg-amber-500' : 'bg-red-500'
                  }`}
                  style={{ width: `${ward.healthScore}%` }}
                />
              </div>

              <div className="flex items-center justify-between text-[10px] text-slate-600 font-semibold">
                <span>Pop: {ward.population.toLocaleString('en-IN')}</span>
                <span className="font-mono text-blue-700">{ward.populationDensity.toLocaleString('en-IN')}/km²</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Dummy Citizen Session Bar */}
      <div className="bg-blue-50/70 border border-blue-200 rounded-2xl p-3.5 flex flex-wrap items-center justify-between gap-3">
        {currentCitizen ? (
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-blue-600 text-white font-bold flex items-center justify-center text-sm">
              {currentCitizen.fullName.slice(0, 1)}
            </div>
            <div>
              <div className="text-xs font-bold text-slate-900">{currentCitizen.fullName}</div>
              <div className="text-[11px] font-mono text-blue-700">+91 {currentCitizen.phone} • {currentCitizen.wardName}</div>
            </div>
          </div>
        ) : (
          <div className="text-xs text-slate-600 font-medium">
            Browsing as Guest — click <strong className="text-blue-700">1-Click Citizen Login</strong> to filter your grievances or auto-fill your details.
          </div>
        )}
        <div className="flex items-center gap-2">
          {currentCitizen ? (
            <>
              <div className="bg-white p-1 rounded-xl border border-blue-200 flex items-center gap-1 text-xs">
                <button
                  type="button"
                  onClick={() => setFilterScope('all')}
                  className={`px-2.5 py-1 rounded-lg font-bold ${filterScope === 'all' ? 'bg-blue-600 text-white' : 'text-slate-600'}`}
                >
                  All Public Issues
                </button>
                <button
                  type="button"
                  onClick={() => setFilterScope('my_grievances')}
                  className={`px-2.5 py-1 rounded-lg font-bold ${filterScope === 'my_grievances' ? 'bg-blue-600 text-white' : 'text-slate-600'}`}
                >
                  My Grievances
                </button>
              </div>
              <button
                type="button"
                onClick={signOutCitizen}
                className="px-3 py-1.5 rounded-xl bg-white border border-slate-300 text-xs font-bold text-slate-700 hover:bg-red-50 hover:text-red-700"
              >
                Sign Out
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={() => openCitizenAuthModal()}
              className="px-3.5 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-xs"
            >
              1-Click Citizen Login
            </button>
          )}
        </div>
      </div>

      {/* Grievance Filters & Search */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3">
        <div className="flex items-center gap-2 flex-1 max-w-sm">
          <div className="relative w-full">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search grievances, ticket #, or area..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full bg-white border border-slate-200 rounded-lg pl-8 pr-3 py-1.5 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-blue-500 shadow-xs"
            />
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <select
            value={filterWard}
            onChange={e => setFilterWard(e.target.value === 'all' ? 'all' : Number(e.target.value))}
            className="bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-700 font-medium focus:border-blue-500 shadow-xs"
          >
            <option value="all">All Wards</option>
            {wards.map(w => (
              <option key={w.id} value={w.id}>Ward {w.id}</option>
            ))}
          </select>
          <select
            value={filterCategory}
            onChange={e => setFilterCategory(e.target.value)}
            className="bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-700 font-medium focus:border-blue-500 shadow-xs"
          >
            <option value="all">All Categories</option>
            <option value="road">Roads & Potholes</option>
            <option value="drain">Drains & Waterlogging</option>
            <option value="streetlight">Streetlights</option>
            <option value="park">Civic Parks</option>
          </select>

          <select
            value={filterStatus}
            onChange={e => setFilterStatus(e.target.value)}
            className="bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-700 font-medium focus:border-blue-500 shadow-xs"
          >
            <option value="all">All Redressal Statuses</option>
            <option value="Submitted">Submitted</option>
            <option value="Under Review">Under Review</option>
            <option value="Work Order Created">Work Order Created</option>
            <option value="Resolved">Resolved</option>
          </select>
        </div>
      </div>

      {/* Grievance Cards Feed */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map(item => {
          const isNew = recentlyAddedComplaintIds.includes(item.id);
          const linkedAsset = item.assetId ? assets.find(a => a.id === item.assetId) : undefined;
          const linkedWO = workOrders.find(
            wo => wo.complaintId === item.id || (item.assetId && wo.assetId === item.assetId && wo.status !== 'resolved')
          );

          return (
            <div
              key={item.id}
              className={`bg-white border rounded-2xl p-4 shadow-xs hover:shadow-md flex flex-col justify-between transition space-y-3 bg-map-pattern ${
                isNew
                  ? 'border-emerald-500 ring-2 ring-emerald-300 animate-pulse'
                  : 'border-slate-200 hover:border-blue-400'
              }`}
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between text-[10px]">
                  <div className="flex items-center gap-1.5">
                    <span className="font-mono text-blue-700 font-bold bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
                      {item.ticketNumber}
                    </span>
                  </div>
                  <span className={`font-bold px-2 py-0.5 rounded uppercase ${
                    item.status === 'Resolved'
                      ? 'bg-emerald-50 text-emerald-800 border border-emerald-300'
                      : item.status === 'Work Order Created'
                      ? 'bg-blue-50 text-blue-800 border border-blue-300'
                      : 'bg-amber-50 text-amber-800 border border-amber-300'
                  }`}>
                    {item.status}
                  </span>
                </div>

                {/* Live SLA Countdown */}
                {item.slaDeadline && (
                  <div className="flex flex-wrap items-center gap-1.5">
                    <SlaBadge
                      dueDate={item.slaDeadline}
                      status={item.status === 'Resolved' ? 'resolved' : 'active'}
                    />
                    {linkedWO && (
                      <span className="text-[10px] font-mono font-bold bg-indigo-50 text-indigo-700 border border-indigo-200 px-1.5 py-0.5 rounded">
                        WO: {linkedWO.workOrderNumber}
                      </span>
                    )}
                    {linkedAsset && (
                      <span className="text-[10px] font-mono bg-slate-100 text-slate-700 border border-slate-200 px-1.5 py-0.5 rounded truncate max-w-[140px]">
                        {linkedAsset.assetCode}
                      </span>
                    )}
                  </div>
                )}

                <h4 className="text-sm font-bold text-slate-900 leading-snug">
                  {item.title}
                </h4>

                <p className="text-xs text-slate-600 leading-relaxed line-clamp-3">
                  {item.description}
                </p>

                {item.photoUrl && (
                  <img
                    src={item.photoUrl}
                    alt={item.title}
                    className="w-full h-28 object-cover rounded-xl border border-slate-200"
                  />
                )}

                <div className="text-[11px] text-slate-500 flex items-center justify-between pt-1">
                  <span className="flex items-center gap-1 font-semibold text-blue-700">
                    <MapPin className="w-3 h-3 text-blue-600" />
                    {item.wardName}
                  </span>
                  <span className="text-[10px] text-slate-400 font-mono">
                    {new Date(item.submittedAt).toLocaleString('en-IN', {
                      day: '2-digit',
                      month: 'short',
                      year: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </span>
                </div>
              </div>

              {/* Bottom bar: Upvote, View on GIS Map / Review */}
              <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2 text-xs">
                <div className="text-[10px] text-slate-500 truncate">
                  By <span className="text-slate-800 font-bold">{item.citizenName}</span>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setFlyToLocation(item.coordinates);
                      setSelectedAsset(null);
                      setSelectedComplaint(item);
                      setIsDrawerOpen(true);
                      setActiveTab('map');
                    }}
                    className="px-2 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 text-[10px] font-bold transition"
                  >
                    View on GIS Map / Review
                  </button>
                  <button
                    onClick={() => upvoteComplaint(item.id)}
                    className="flex items-center gap-1 px-2 py-1 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 transition active:scale-95 shadow-xs font-bold"
                  >
                    <ThumbsUp className="w-3 h-3 text-blue-600" />
                    <span className="font-black text-[11px] text-blue-700">{item.upvotes}</span>
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Direct Citizen Complaint Form Modal (No login required) */}
      {isFilingModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fadeIn">
          <div className="relative w-full max-w-xl max-h-[92vh] overflow-y-auto">
            <ComplaintForm
              lang={language}
              onCancel={() => setIsFilingModalOpen(false)}
              onSubmit={() => {
                // Handled with confirmation screen inside ComplaintForm
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
};
