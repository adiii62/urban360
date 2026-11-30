import React, { useState } from 'react';
import { useMunicipal } from '../context/MunicipalContext';
import { CitizenLogin } from './CitizenLogin';
import { ComplaintForm, ComplaintFormData } from './ComplaintForm';
import {
  ThumbsUp,
  PlusCircle,
  MapPin,
  Search,
  Lock,
  ShieldCheck,
  UserCheck,
  LogOut,
  Sparkles,
  ArrowRight,
  User,
  CheckCircle2,
  Building2,
  Smartphone
} from 'lucide-react';

export const CitizenPortalView: React.FC = () => {
  const {
    complaints,
    upvoteComplaint,
    openSurveyModal,
    wards,
    currentCitizen,
    openCitizenAuthModal,
    signOutCitizen,
    signInCitizen,
    language
  } = useMunicipal();

  const [search, setSearch] = useState('');
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [filterScope, setFilterScope] = useState<'all' | 'my_grievances'>('all');
  
  // Citizen OTP Auth & Complaint Form Modal Flow
  const [isFilingModalOpen, setIsFilingModalOpen] = useState(false);
  const [verifiedPhone, setVerifiedPhone] = useState<string | null>(null);

  // Count my grievances
  const myComplaints = complaints.filter(c => {
    if (!currentCitizen && !verifiedPhone) return false;
    const phoneToMatch = currentCitizen?.phone || verifiedPhone || '';
    return (
      (currentCitizen && c.citizenId === currentCitizen.id) ||
      (phoneToMatch && c.phone.replace(/\D/g, '').includes(phoneToMatch)) ||
      (currentCitizen && c.citizenName.toLowerCase() === currentCitizen.fullName.toLowerCase())
    );
  });

  const filtered = complaints.filter(c => {
    if (filterScope === 'my_grievances') {
      const phoneToMatch = currentCitizen?.phone || verifiedPhone || '';
      if (!phoneToMatch && !currentCitizen) return false;
      const isMine =
        (currentCitizen && c.citizenId === currentCitizen.id) ||
        (phoneToMatch && c.phone.replace(/\D/g, '').includes(phoneToMatch)) ||
        (currentCitizen && c.citizenName.toLowerCase() === currentCitizen.fullName.toLowerCase());
      if (!isMine) return false;
    }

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
  });

  const handleReportGrievanceClick = () => {
    setIsFilingModalOpen(true);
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
            <span>{currentCitizen ? '+ File Official Grievance' : '+ Sign In to File Grievance'}</span>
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

      {/* Citizen Authentication Status Panel */}
      {currentCitizen ? (
        /* Logged In Citizen Welcome Bar */
        <div className="bg-blue-50/80 border border-blue-200/80 rounded-2xl p-4 shadow-xs flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-xl bg-gradient-to-tr from-blue-700 to-sky-500 text-white flex items-center justify-center font-bold text-base shadow-sm ring-2 ring-blue-200">
              {currentCitizen.fullName.slice(0, 1).toUpperCase()}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-slate-900 text-sm">{currentCitizen.fullName}</span>
                <span className="bg-emerald-100 text-emerald-800 text-[10px] font-extrabold px-2 py-0.5 rounded-full border border-emerald-300 flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                  Verified Resident
                </span>
              </div>
              <p className="text-xs text-slate-600 mt-0.5 flex flex-wrap items-center gap-2">
                <span className="font-mono text-blue-700 font-bold">+91 {currentCitizen.phone}</span>
                <span>•</span>
                <span>{currentCitizen.wardName}</span>
                <span>•</span>
                <span className="text-slate-500">{myComplaints.length} Grievance(s) on Record</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            {/* Toggle My Grievances vs All */}
            <div className="bg-white p-1 rounded-xl border border-blue-200 flex items-center gap-1 text-xs">
              <button
                type="button"
                onClick={() => setFilterScope('all')}
                className={`px-3 py-1 rounded-lg font-bold transition ${
                  filterScope === 'all'
                    ? 'bg-blue-700 text-white shadow-xs'
                    : 'text-slate-600 hover:text-blue-700'
                }`}
              >
                All Public Issues ({complaints.length})
              </button>
              <button
                type="button"
                onClick={() => setFilterScope('my_grievances')}
                className={`px-3 py-1 rounded-lg font-bold transition flex items-center gap-1 ${
                  filterScope === 'my_grievances'
                    ? 'bg-blue-700 text-white shadow-xs'
                    : 'text-slate-600 hover:text-blue-700'
                }`}
              >
                <span>My Grievances</span>
                <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-extrabold ${
                  filterScope === 'my_grievances' ? 'bg-white text-blue-900' : 'bg-blue-100 text-blue-800'
                }`}>
                  {myComplaints.length}
                </span>
              </button>
            </div>

            <button
              onClick={signOutCitizen}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white hover:bg-red-50 text-slate-700 hover:text-red-700 border border-slate-300 hover:border-red-300 text-xs font-bold transition shadow-xs"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      ) : (
        /* Not Logged In Citizen Notice Box */
        <div className="bg-white border-2 border-dashed border-blue-200 rounded-2xl p-4 shadow-xs flex flex-wrap items-center justify-between gap-4 bg-map-pattern">
          <div className="flex items-start gap-3 max-w-xl">
            <div className="w-10 h-10 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center shrink-0 mt-0.5">
              <Lock className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h4 className="text-xs font-bold text-slate-900">
                  Citizen Sign In Required to Log & Track Grievances
                </h4>
                <span className="bg-blue-100 text-blue-800 text-[10px] font-bold px-2 py-0.5 rounded">
                  Public Transparency View
                </span>
              </div>
              <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                You can browse public ward health metrics. To file a verified civic complaint, register with your Indian mobile phone number and password under the Seva Innovation Challenge 2026.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              onClick={() => setIsFilingModalOpen(true)}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-700 hover:bg-blue-800 text-white font-bold text-xs shadow-md shadow-blue-700/20 transition active:scale-95"
            >
              <Smartphone className="w-3.5 h-3.5 text-blue-200" />
              <span>Sign In with Phone &amp; OTP</span>
            </button>

            <button
              onClick={() => openCitizenAuthModal('signup')}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white hover:bg-slate-50 text-blue-800 border border-blue-300 font-bold text-xs shadow-xs transition"
            >
              <User className="w-3.5 h-3.5 text-blue-600" />
              <span>Register New Citizen</span>
            </button>

            <button
              onClick={() => signInCitizen('9876543210', 'password123')}
              className="hidden lg:flex items-center gap-1 px-2.5 py-2 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-300 text-amber-900 text-xs font-bold transition"
              title="1-Click test login as Rajesh Sharma"
            >
              <Sparkles className="w-3 h-3 text-amber-600" />
              <span>1-Click Demo Login</span>
            </button>
          </div>
        </div>
      )}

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
          const isMyTicket =
            currentCitizen &&
            (item.citizenId === currentCitizen.id ||
              item.phone.replace(/\D/g, '').includes(currentCitizen.phone) ||
              item.citizenName.toLowerCase() === currentCitizen.fullName.toLowerCase());

          return (
            <div
              key={item.id}
              className={`bg-white border rounded-2xl p-4 shadow-xs hover:shadow-md flex flex-col justify-between transition space-y-3 bg-map-pattern ${
                isMyTicket ? 'border-blue-500 ring-2 ring-blue-100' : 'border-slate-200 hover:border-blue-400'
              }`}
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between text-[10px]">
                  <div className="flex items-center gap-1.5">
                    <span className="font-mono text-blue-700 font-bold bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
                      {item.ticketNumber}
                    </span>
                    {isMyTicket && (
                      <span className="bg-blue-600 text-white font-extrabold px-1.5 py-0.2 rounded text-[9px]">
                        ★ Your Ticket
                      </span>
                    )}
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

                <h4 className="text-sm font-bold text-slate-900 leading-snug">
                  {item.title}
                </h4>

                <p className="text-xs text-slate-600 leading-relaxed line-clamp-3">
                  {item.description}
                </p>

                <div className="text-[11px] text-slate-500 flex items-center justify-between pt-1">
                  <span className="flex items-center gap-1 font-semibold text-blue-700">
                    <MapPin className="w-3 h-3 text-blue-600" />
                    {item.wardName}
                  </span>
                  <span className="text-[10px] text-slate-400 font-mono">
                    {item.submittedAt}
                  </span>
                </div>
              </div>

              {/* Bottom bar: Upvote button & citizen info */}
              <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
                <div className="text-[10px] text-slate-500">
                  Reported by <span className="text-slate-800 font-bold">{item.citizenName}</span>
                </div>

                <button
                  onClick={() => upvoteComplaint(item.id)}
                  className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 transition active:scale-95 shadow-xs font-bold"
                  title="Upvote this civic issue to prioritize it in municipal planning"
                >
                  <ThumbsUp className="w-3.5 h-3.5 text-blue-600" />
                  <span className="font-black text-xs text-blue-700">{item.upvotes}</span>
                  <span className="text-[10px] text-blue-600">Upvotes</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Citizen Mobile OTP Login & Complaint Form Modal Flow */}
      {isFilingModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fadeIn">
          <div className="relative w-full max-w-xl max-h-[92vh] overflow-y-auto">
            {!verifiedPhone && !currentCitizen ? (
              <CitizenLogin
                lang={language}
                onLogin={phone => setVerifiedPhone(phone)}
                onCancel={() => setIsFilingModalOpen(false)}
              />
            ) : (
              <ComplaintForm
                phone={verifiedPhone || currentCitizen?.phone || '9876543210'}
                lang={language}
                onCancel={() => {
                  setIsFilingModalOpen(false);
                  if (!currentCitizen) setVerifiedPhone(null);
                }}
                onSubmit={() => {
                  // Handled with confirmation screen inside ComplaintForm
                }}
              />
            )}
          </div>
        </div>
      )}
    </div>
  );
};
