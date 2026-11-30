import React, { useState, useRef, useEffect } from 'react';
import { useMunicipal } from '../context/MunicipalContext';
import { UserRole } from '../types';
import { Logo360 } from './Logo360';
import { t } from '../i18n/translations';
import { exportCouncilExcel, exportCouncilPdf } from '../utils/councilExport';
import {
  Search,
  Bell,
  CheckCircle2,
  AlertTriangle,
  Info,
  Clock,
  RotateCcw,
  Building2,
  HardHat,
  Users,
  Compass,
  UserCheck,
  ChevronDown,
  ExternalLink,
  ShieldAlert,
  Sliders,
  LogOut,
  MapPin,
  X,
  FileSpreadsheet,
  FileText,
  Download,
  Languages
} from 'lucide-react';

export const Header: React.FC = () => {
  const {
    role,
    setRole,
    pilotCity,
    resetPilotDemoData,
    resetAllData,
    notifications,
    unreadNotificationCount,
    markNotificationRead,
    clearAllNotifications,
    setActiveTab,
    setFlyToLocation,
    setSelectedAsset,
    assets,
    wards,
    complaints,
    workOrders,
    language,
    setLanguage,
    setIsCommandPaletteOpen,
    currentCitizen,
    openCitizenAuthModal,
    signOutCitizen
  } = useMunicipal();

  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [isRoleDropdownOpen, setIsRoleDropdownOpen] = useState(false);
  const [isExportDropdownOpen, setIsExportDropdownOpen] = useState(false);
  const notifRef = useRef<HTMLDivElement>(null);
  const roleRef = useRef<HTMLDivElement>(null);
  const exportRef = useRef<HTMLDivElement>(null);

  // Close dropdowns on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(event.target as Node)) {
        setIsNotifOpen(false);
      }
      if (roleRef.current && !roleRef.current.contains(event.target as Node)) {
        setIsRoleDropdownOpen(false);
      }
      if (exportRef.current && !exportRef.current.contains(event.target as Node)) {
        setIsExportDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Keyboard shortcut listener for Cmd+K / Ctrl+K
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsCommandPaletteOpen(true);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [setIsCommandPaletteOpen]);

  const roleLabels: Record<string, { title: string; short: string; badge: string; color: string; icon: React.ReactNode; desc: string }> = {
    ADMIN_COMMISSIONER: {
      title: "Municipal Commissioner",
      short: "Commissioner",
      badge: "Full Admin",
      color: "bg-blue-50 text-blue-800 border-blue-200",
      icon: <Building2 className="w-3.5 h-3.5 text-blue-600" />,
      desc: "Full analytics, executive approvals & municipal budget"
    },
    commissioner: {
      title: "Municipal Commissioner",
      short: "Commissioner",
      badge: "Full Admin",
      color: "bg-blue-50 text-blue-800 border-blue-200",
      icon: <Building2 className="w-3.5 h-3.5 text-blue-600" />,
      desc: "Full analytics, executive approvals & municipal budget"
    },
    FIELD_ENGINEER: {
      title: "Ward Field Engineer",
      short: "Field Engineer",
      badge: "Execution Mode",
      color: "bg-amber-50 text-amber-800 border-amber-200",
      icon: <HardHat className="w-3.5 h-3.5 text-amber-600" />,
      desc: "Daily assigned tasks, field audit & ground-truthing"
    },
    field_engineer: {
      title: "Ward Field Engineer",
      short: "Field Engineer",
      badge: "Execution Mode",
      color: "bg-amber-50 text-amber-800 border-amber-200",
      icon: <HardHat className="w-3.5 h-3.5 text-amber-600" />,
      desc: "Daily assigned tasks, field audit & ground-truthing"
    },
    TOWN_PLANNER: {
      title: "Chief Town Planner",
      short: "Town Planner",
      badge: "Zoning & GIS",
      color: "bg-indigo-50 text-indigo-800 border-indigo-200",
      icon: <Compass className="w-3.5 h-3.5 text-indigo-600" />,
      desc: "Zoning analysis, service gap buffers & land allocation"
    },
    town_planner: {
      title: "Chief Town Planner",
      short: "Town Planner",
      badge: "Zoning & GIS",
      color: "bg-indigo-50 text-indigo-800 border-indigo-200",
      icon: <Compass className="w-3.5 h-3.5 text-indigo-600" />,
      desc: "Zoning analysis, service gap buffers & land allocation"
    },
    CITIZEN_DESK: {
      title: "Citizen Helpdesk Officer",
      short: "Citizen Helpdesk",
      badge: "Grievance Desk",
      color: "bg-teal-50 text-teal-800 border-teal-200",
      icon: <Users className="w-3.5 h-3.5 text-teal-600" />,
      desc: "Incoming public grievances, auto-linking & SLA tracking"
    },
    citizen_helpdesk: {
      title: "Citizen Helpdesk Officer",
      short: "Citizen Helpdesk",
      badge: "Grievance Desk",
      color: "bg-teal-50 text-teal-800 border-teal-200",
      icon: <Users className="w-3.5 h-3.5 text-teal-600" />,
      desc: "Incoming public grievances, auto-linking & SLA tracking"
    },
    citizen: {
      title: "Citizen Public Portal",
      short: "Citizen",
      badge: "Public View",
      color: "bg-emerald-50 text-emerald-800 border-emerald-200",
      icon: <UserCheck className="w-3.5 h-3.5 text-emerald-600" />,
      desc: "Public transparency, report local issues & track complaints"
    }
  };

  const currentRoleInfo = roleLabels[role] || roleLabels.ADMIN_COMMISSIONER;

  const selectableRoles: UserRole[] = [
    'ADMIN_COMMISSIONER',
    'FIELD_ENGINEER',
    'TOWN_PLANNER',
    'CITIZEN_DESK',
    'citizen'
  ];

  const handleNotificationClick = (notif: typeof notifications[0]) => {
    markNotificationRead(notif.id);
    if (notif.targetTab) {
      setActiveTab(notif.targetTab);
    }
    if (notif.targetCoordinates) {
      setFlyToLocation(notif.targetCoordinates);
    }
    if (notif.targetAssetId) {
      const match = assets.find(a => a.id === notif.targetAssetId);
      if (match) setSelectedAsset(match);
    }
    setIsNotifOpen(false);
  };

  return (
    <header className="h-[52px] bg-slate-900 border-b border-slate-800 text-white flex items-center justify-between px-3 md:px-4 z-40 shrink-0 select-none shadow-md">
      {/* Left: Seal / Logo + Urban360 Brand + Live Pilot Sync Badge */}
      <div className="flex items-center gap-3 shrink-0">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-indigo-700 p-1 flex items-center justify-center shadow-inner border border-blue-400/30">
            <Logo360 className="w-6 h-6 text-white" />
          </div>
          <div>
            <div className="flex items-center gap-1.5 leading-none">
              <span className="font-bold text-base tracking-tight text-white font-sans">
                Urban<span className="text-sky-400">360</span>
              </span>
              <span className="bg-sky-500/20 text-sky-300 text-[9px] font-mono font-bold px-1.5 py-0.5 rounded border border-sky-400/30 tracking-wider">
                SQLITE LIVE
              </span>
            </div>
            <div className="text-[10px] text-slate-400 font-mono tracking-tight hidden sm:block">
              {t('app_subtitle', language)}
            </div>
          </div>
        </div>

        <div className="h-5 w-[1px] bg-slate-700 hidden md:block" />

        {/* Pilot Badge */}
        <div className="hidden lg:flex items-center gap-2 bg-slate-800/80 px-2.5 py-1 rounded-full border border-slate-700 text-xs text-slate-300">
          <span className="flex h-2 w-2 relative">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
          </span>
          <span className="font-mono text-[11px] font-semibold text-slate-200">
            {t('pilot_badge', language)}
          </span>
          <span className="text-[10px] text-slate-400 border-l border-slate-700 pl-2">
            Raigarh Municipal Corp
          </span>
        </div>
      </div>

      {/* Center: Global Command Search Trigger (Cmd+K / Ctrl+K) */}
      <div className="flex-1 max-w-md mx-2 sm:mx-4">
        <button
          onClick={() => setIsCommandPaletteOpen(true)}
          className="w-full h-8 bg-slate-800 hover:bg-slate-750 text-slate-400 hover:text-slate-200 px-3 rounded-lg border border-slate-700 hover:border-slate-600 flex items-center justify-between text-xs transition group shadow-inner"
        >
          <div className="flex items-center gap-2 truncate">
            <Search className="w-3.5 h-3.5 text-slate-400 group-hover:text-sky-400 transition" />
            <span className="truncate text-slate-300 font-normal">
              {t('cmd_search_placeholder', language)}
            </span>
          </div>
          <div className="flex items-center gap-1 font-mono text-[10px] bg-slate-900/80 border border-slate-700 text-slate-400 px-1.5 py-0.5 rounded shrink-0">
            <span>⌘K</span>
          </div>
        </button>
      </div>

      {/* Right Controls: Council Report + Language + Role Switcher + Alerts + Demo Reset */}
      <div className="flex items-center gap-2 shrink-0">
        {/* Council Meeting Report Export Dropdown */}
        <div className="relative" ref={exportRef}>
          <button
            onClick={() => setIsExportDropdownOpen(prev => !prev)}
            className="flex items-center gap-1.5 bg-teal-900/40 hover:bg-teal-800/60 border border-teal-500/30 px-2.5 py-1 rounded-lg text-xs font-medium text-teal-300 hover:text-white transition shadow-xs"
            title="Download Official Council Meeting Exports"
          >
            <Download className="w-3.5 h-3.5 text-teal-400" />
            <span className="hidden sm:inline font-medium text-[11px]">{t('export_council_report', language)}</span>
            <ChevronDown className="w-3 h-3 text-teal-400" />
          </button>

          {isExportDropdownOpen && (
            <div className="absolute right-0 mt-1.5 w-64 bg-slate-900 border border-slate-700 rounded-xl shadow-2xl z-50 overflow-hidden py-1">
              <div className="px-3 py-1.5 border-b border-slate-800 text-[10px] font-mono uppercase tracking-wider text-slate-400">
                Official Municipal Reports
              </div>
              <button
                onClick={() => {
                  exportCouncilExcel(wards, assets, complaints, workOrders);
                  setIsExportDropdownOpen(false);
                }}
                className="w-full px-3 py-2 text-left flex items-center gap-2.5 text-xs text-slate-200 hover:bg-slate-800 hover:text-white transition"
              >
                <div className="p-1 rounded bg-emerald-950/80 border border-emerald-700 text-emerald-400">
                  <FileSpreadsheet className="w-4 h-4" />
                </div>
                <div>
                  <div className="font-semibold">{t('export_excel', language)}</div>
                  <div className="text-[10px] text-slate-400">Multi-sheet SLA, Budget & Assets</div>
                </div>
              </button>
              <button
                onClick={() => {
                  exportCouncilPdf(wards, assets, complaints, workOrders);
                  setIsExportDropdownOpen(false);
                }}
                className="w-full px-3 py-2 text-left flex items-center gap-2.5 text-xs text-slate-200 hover:bg-slate-800 hover:text-white transition"
              >
                <div className="p-1 rounded bg-red-950/80 border border-red-700 text-red-400">
                  <FileText className="w-4 h-4" />
                </div>
                <div>
                  <div className="font-semibold">{t('export_pdf', language)}</div>
                  <div className="text-[10px] text-slate-400">Executive brief for Council Meeting</div>
                </div>
              </button>
            </div>
          )}
        </div>

        {/* Bilingual Toggle Button (EN | हिं) */}
        <button
          onClick={() => setLanguage(language === 'en' ? 'hi' : 'en')}
          className="flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 border border-slate-700 px-2 py-1 rounded-lg text-xs font-semibold text-slate-300 hover:text-white transition"
          title={`Switch language to ${language === 'en' ? 'हिन्दी (Hindi)' : 'English'}`}
        >
          <Languages className="w-3.5 h-3.5 text-sky-400" />
          <span className="font-mono text-[11px] font-bold">
            {language === 'en' ? 'हिं' : 'EN'}
          </span>
        </button>

        {/* Role Switcher Pill */}
        <div className="relative" ref={roleRef}>
          <button
            onClick={() => setIsRoleDropdownOpen(prev => !prev)}
            className="flex items-center gap-2 bg-slate-800 hover:bg-slate-700 border border-slate-700 px-2.5 py-1 rounded-lg text-xs font-medium text-slate-200 transition"
            title="Switch Operational Role"
          >
            <span className="p-1 rounded bg-slate-900 border border-slate-700/80">
              {currentRoleInfo.icon}
            </span>
            <span className="hidden sm:inline font-semibold">
              {currentRoleInfo.short}
            </span>
            <span className="hidden xl:inline text-[10px] font-mono text-sky-400 bg-sky-950/60 px-1.5 py-0.2 rounded border border-sky-800/40">
              {currentRoleInfo.badge}
            </span>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
          </button>

          {isRoleDropdownOpen && (
            <div className="absolute right-0 mt-1.5 w-72 bg-slate-900 border border-slate-700 rounded-xl shadow-2xl z-50 overflow-hidden py-1">
              <div className="px-3 py-1.5 border-b border-slate-800 text-[10px] font-mono uppercase tracking-wider text-slate-400 flex items-center justify-between">
                <span>Operational Role Switcher (RBAC)</span>
                <span className="text-sky-400 font-mono">SQLite Session</span>
              </div>
              {selectableRoles.map(r => {
                const info = roleLabels[r] || roleLabels.ADMIN_COMMISSIONER;
                const isSelected = role === r;
                return (
                  <button
                    key={r}
                    onClick={() => {
                      setRole(r);
                      setIsRoleDropdownOpen(false);
                    }}
                    className={`w-full px-3 py-2 text-left flex items-start gap-2.5 text-xs transition ${
                      isSelected
                        ? 'bg-sky-500/10 text-sky-400 border-l-2 border-sky-400'
                        : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
                    }`}
                  >
                    <span className="mt-0.5 p-1 rounded bg-slate-800 border border-slate-700">
                      {info.icon}
                    </span>
                    <div className="flex-1 min-w-0">
                      <div className="font-semibold text-slate-200 flex items-center justify-between">
                        <span>{info.title}</span>
                        <span className="text-[9px] font-mono text-slate-400">{info.badge}</span>
                      </div>
                      <div className="text-[11px] text-slate-400 truncate">
                        {info.desc}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Notification Bell */}
        <div className="relative" ref={notifRef}>
          <button
            onClick={() => setIsNotifOpen(prev => !prev)}
            className="relative p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 hover:text-white transition"
            title="Operational Alerts"
          >
            <Bell className="w-4 h-4" />
            {unreadNotificationCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] font-bold font-mono px-1 rounded-full border border-slate-900 animate-pulse">
                {unreadNotificationCount}
              </span>
            )}
          </button>

          {isNotifOpen && (
            <div className="absolute right-0 mt-1.5 w-80 sm:w-96 bg-slate-900 border border-slate-700 rounded-xl shadow-2xl z-50 overflow-hidden">
              <div className="px-3 py-2 border-b border-slate-800 flex items-center justify-between bg-slate-950/60">
                <div className="flex items-center gap-1.5">
                  <span className="font-semibold text-xs text-white">Live Field Alerts</span>
                  <span className="bg-red-500/20 text-red-300 font-mono text-[10px] px-1.5 py-0.2 rounded font-bold border border-red-500/30">
                    {unreadNotificationCount} unread
                  </span>
                </div>
                {unreadNotificationCount > 0 && (
                  <button
                    onClick={clearAllNotifications}
                    className="text-[11px] text-sky-400 hover:text-sky-300 transition"
                  >
                    Mark all read
                  </button>
                )}
              </div>

              <div className="max-h-80 overflow-y-auto divide-y divide-slate-800/80">
                {notifications.length === 0 ? (
                  <div className="p-6 text-center text-xs text-slate-400">
                    No active notifications
                  </div>
                ) : (
                  notifications.map(notif => (
                    <div
                      key={notif.id}
                      onClick={() => handleNotificationClick(notif)}
                      className={`p-3 text-left hover:bg-slate-800/60 cursor-pointer transition flex items-start gap-2.5 ${
                        !notif.read ? 'bg-slate-800/30' : ''
                      }`}
                    >
                      <div className="mt-0.5 shrink-0">
                        {notif.severity === 'critical' ? (
                          <span className="p-1 rounded-full bg-red-500/20 text-red-400 inline-block">
                            <ShieldAlert className="w-3.5 h-3.5" />
                          </span>
                        ) : notif.severity === 'warning' ? (
                          <span className="p-1 rounded-full bg-amber-500/20 text-amber-400 inline-block">
                            <AlertTriangle className="w-3.5 h-3.5" />
                          </span>
                        ) : (
                          <span className="p-1 rounded-full bg-sky-500/20 text-sky-400 inline-block">
                            <Info className="w-3.5 h-3.5" />
                          </span>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-1 mb-0.5">
                          <span className={`text-xs font-semibold truncate ${!notif.read ? 'text-white' : 'text-slate-300'}`}>
                            {notif.title}
                          </span>
                          <span className="text-[10px] text-slate-400 font-mono shrink-0">
                            {notif.timestamp}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-400 line-clamp-2 leading-relaxed">
                          {notif.description}
                        </p>
                        {notif.wardId && (
                          <div className="mt-1 flex items-center gap-1 text-[10px] text-sky-400 font-mono">
                            <MapPin className="w-3 h-3" />
                            <span>Ward {notif.wardId} • Click to inspect on map</span>
                          </div>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* Quick Reset Demo Data */}
        <button
          onClick={() => {
            if (window.confirm("Restore original Seva Innovation Challenge baseline database in SQLite?")) {
              resetPilotDemoData();
            }
          }}
          title="Reset database to demo seed in SQLite"
          className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-400 hover:text-white transition"
        >
          <RotateCcw className="w-3.5 h-3.5 text-slate-400 hover:text-white" />
        </button>

        {/* Citizen Profile indicator if citizen mode */}
        {role === 'citizen' && (
          currentCitizen ? (
            <div className="hidden sm:flex items-center gap-1.5 pl-2 border-l border-slate-700 text-xs">
              <div className="w-6 h-6 rounded-full bg-sky-600 text-white font-bold flex items-center justify-center text-[10px]">
                {currentCitizen.fullName.slice(0, 1)}
              </div>
              <span className="text-slate-300 text-xs font-medium max-w-[90px] truncate">
                {currentCitizen.fullName}
              </span>
              <button
                onClick={signOutCitizen}
                title="Sign out citizen"
                className="text-slate-400 hover:text-red-400 p-0.5"
              >
                <LogOut className="w-3 h-3" />
              </button>
            </div>
          ) : (
            <button
              onClick={() => openCitizenAuthModal('signin')}
              className="bg-sky-600 hover:bg-sky-500 text-white text-xs px-2.5 py-1 rounded-lg font-medium transition"
            >
              Citizen Login
            </button>
          )
        )}
      </div>
    </header>
  );
};
