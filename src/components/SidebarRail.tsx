import React from 'react';
import { useMunicipal } from '../context/MunicipalContext';
import { AppTab } from '../types';
import { t } from '../i18n/translations';
import {
  Layers,
  Database,
  ClipboardList,
  MessageSquareWarning,
  Camera,
  BarChart3,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  FileCheck2,
  Settings,
  History,
  Sparkles
} from 'lucide-react';

export const SidebarRail: React.FC = () => {
  const {
    activeTab,
    setActiveTab,
    isNavCollapsed,
    toggleNavCollapse,
    workOrders,
    complaints,
    assets,
    importBatches,
    language,
    role
  } = useMunicipal();

  const criticalGapsCount = assets.filter(a => a.isHighPriorityGap).length;
  const activeWorkOrdersCount = workOrders.filter(w => w.status !== 'resolved').length;
  const openComplaintsCount = complaints.filter(c => c.status !== 'Resolved').length;
  
  // Pending approvals (High cost > 25k or pending approval or awaiting closure)
  const pendingApprovalsCount = workOrders.filter(
    w => w.approvalStatus === 'PENDING_APPROVAL' || 
         ((w.estimatedCost || w.budget || 0) > 25000 && w.approvalStatus !== 'APPROVED') ||
         (w.status === 'resolved' && w.approvalStatus !== 'APPROVED')
  ).length;

  const activeBatchesCount = importBatches.filter(b => b.status === 'ACTIVE').length;

  const navItems: {
    id: AppTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: number | string;
    badgeColor?: string;
    desc: string;
  }[] = [
    {
      id: 'map',
      label: t('nav_map', language),
      icon: Layers,
      badge: criticalGapsCount > 0 ? `${criticalGapsCount} Gaps` : undefined,
      badgeColor: 'bg-red-500 text-white',
      desc: 'Interactive 3D Cadastral & GIS Workspace'
    },
    {
      id: 'registry',
      label: t('nav_registry', language),
      icon: Database,
      badge: assets.length,
      badgeColor: 'bg-slate-200 text-slate-700',
      desc: 'Searchable spatial inventory & bulk verify'
    },
    {
      id: 'work_orders',
      label: t('nav_work_orders', language),
      icon: ClipboardList,
      badge: activeWorkOrdersCount,
      badgeColor: 'bg-blue-600 text-white',
      desc: 'Kanban dispatch & live SLA resolution'
    },
    {
      id: 'complaints',
      label: t('nav_complaints', language),
      icon: MessageSquareWarning,
      badge: openComplaintsCount,
      badgeColor: 'bg-amber-500 text-white',
      desc: 'Public grievances & spatial linking'
    },
    {
      id: 'approvals',
      label: t('nav_approvals', language),
      icon: FileCheck2,
      badge: pendingApprovalsCount > 0 ? pendingApprovalsCount : undefined,
      badgeColor: 'bg-purple-600 text-white animate-pulse',
      desc: 'Commissioner High-Cost Sign-Offs & Closures'
    },
    {
      id: 'field_survey',
      label: t('nav_field_survey', language),
      icon: Camera,
      desc: 'Mobile-responsive GPS audit tool'
    },
    {
      id: 'analytics',
      label: t('nav_analytics', language),
      icon: BarChart3,
      desc: 'Before/After municipal turnaround metrics'
    },
    {
      id: 'import_history',
      label: t('nav_import_history', language),
      icon: History,
      badge: activeBatchesCount > 0 ? activeBatchesCount : undefined,
      badgeColor: 'bg-slate-700 text-slate-200',
      desc: 'CSV Lineage & One-Click Rollback'
    },
    {
      id: 'settings',
      label: t('nav_settings', language),
      icon: Settings,
      desc: 'Ward baselines, thresholds & system configs'
    }
  ];

  return (
    <aside
      className={`h-full bg-white border-r border-slate-200 flex flex-col justify-between shrink-0 transition-all duration-300 z-30 select-none shadow-xs ${
        isNavCollapsed ? 'w-16' : 'w-56 lg:w-60'
      }`}
    >
      {/* Top Nav Items */}
      <div className="p-2 space-y-1 overflow-y-auto">
        {navItems.map(item => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;

          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              title={isNavCollapsed ? `${item.label} — ${item.desc}` : undefined}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold transition group relative ${
                isActive
                  ? 'bg-teal-50 text-teal-900 border border-teal-200/90 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/70 border border-transparent'
              }`}
            >
              {/* Active Indicator Bar on left */}
              {isActive && (
                <span className="absolute left-0 top-2 bottom-2 w-1 bg-teal-600 rounded-r-full" />
              )}

              <Icon
                className={`w-5 h-5 shrink-0 transition ${
                  isActive ? 'text-teal-700' : 'text-slate-400 group-hover:text-slate-700'
                }`}
              />

              {!isNavCollapsed && (
                <div className="flex-1 flex items-center justify-between text-left overflow-hidden min-w-0">
                  <span className="truncate">{item.label}</span>
                  {item.badge !== undefined && (
                    <span
                      className={`ml-1 text-[10px] font-mono font-bold px-1.5 py-0.2 rounded-full shrink-0 ${
                        item.badgeColor || 'bg-slate-200 text-slate-700'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </div>
              )}

              {/* Tooltip badge on collapsed rail */}
              {isNavCollapsed && item.badge !== undefined && (
                <span className="absolute top-1 right-1 w-2.5 h-2.5 rounded-full bg-red-500 ring-2 ring-white" />
              )}
            </button>
          );
        })}
      </div>

      {/* Bottom Rail Controls */}
      <div className="p-2 border-t border-slate-200 bg-slate-50/50 space-y-1">
        {!isNavCollapsed && (
          <div className="p-2.5 rounded-xl bg-teal-50/80 border border-teal-200/80 text-[11px] text-teal-900 mb-1 space-y-1">
            <div className="flex items-center gap-1.5 font-bold">
              <ShieldCheck className="w-3.5 h-3.5 text-teal-600" />
              <span>Raigarh Live Pilot</span>
            </div>
            <p className="text-[10px] text-teal-700 leading-tight">
              4 Pilot Wards • 27+ Mapped Assets • SQLite Live Sync
            </p>
          </div>
        )}

        <button
          onClick={toggleNavCollapse}
          className="w-full flex items-center justify-center gap-2 p-2 rounded-xl text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition text-xs font-medium"
          title={isNavCollapsed ? 'Expand Navigation Rail' : 'Collapse Navigation Rail'}
        >
          {isNavCollapsed ? (
            <ChevronRight className="w-4 h-4 text-slate-600" />
          ) : (
            <>
              <ChevronLeft className="w-4 h-4 text-slate-600" />
              <span>Collapse Sidebar</span>
            </>
          )}
        </button>
      </div>
    </aside>
  );
};
