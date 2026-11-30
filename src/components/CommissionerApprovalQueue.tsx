import React, { useState } from 'react';
import { useMunicipal } from '../context/MunicipalContext';
import { WorkOrder } from '../types';
import { SlaBadge } from './SlaBadge';
import {
  ShieldAlert,
  CheckCircle2,
  XCircle,
  Clock,
  IndianRupee,
  AlertTriangle,
  Building2,
  User,
  Calendar,
  FileText,
  Search,
  Filter,
  ArrowRight,
  ExternalLink,
  ChevronRight
} from 'lucide-react';

export const CommissionerApprovalQueue: React.FC = () => {
  const {
    workOrders,
    updateWorkOrderApproval,
    role,
    addToast,
    setSelectedAsset,
    setIsDrawerOpen,
    assets,
    setActiveTab
  } = useMunicipal();

  const [activeTabFilter, setActiveTabFilter] = useState<'pending' | 'approved' | 'rejected'>('pending');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedOrder, setSelectedOrder] = useState<WorkOrder | null>(null);
  const [revisionNotes, setRevisionNotes] = useState('');
  const [isRevisionModalOpen, setIsRevisionModalOpen] = useState(false);

  // Filter items needing sign-off or past approvals
  const pendingOrders = workOrders.filter(w =>
    w.approvalStatus === 'PENDING_APPROVAL' || (w.estimatedBudget > 25000 && w.approvalStatus !== 'APPROVED' && w.approvalStatus !== 'REJECTED')
  );

  const approvedOrders = workOrders.filter(w => w.approvalStatus === 'APPROVED');
  const rejectedOrders = workOrders.filter(w => w.approvalStatus === 'REJECTED');

  const displayedList = (
    activeTabFilter === 'pending' ? pendingOrders :
    activeTabFilter === 'approved' ? approvedOrders : rejectedOrders
  ).filter(wo => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return wo.workOrderNumber.toLowerCase().includes(q) ||
      wo.title.toLowerCase().includes(q) ||
      wo.assignedContractor.toLowerCase().includes(q) ||
      wo.wardName.toLowerCase().includes(q);
  });

  const totalPendingSanction = pendingOrders.reduce((sum, w) => sum + (w.estimatedBudget || 0), 0);

  const handleApprove = async (wo: WorkOrder) => {
    await updateWorkOrderApproval(wo.id, 'APPROVED', 'Executive expenditure approved by Commissioner.');
    addToast({
      type: 'success',
      title: 'Work Order Approved',
      message: `Sanctioned ₹${wo.estimatedBudget.toLocaleString('en-IN')} for ${wo.workOrderNumber}. Contractor notified.`
    });
  };

  const handleOpenReject = (wo: WorkOrder) => {
    setSelectedOrder(wo);
    setRevisionNotes('');
    setIsRevisionModalOpen(true);
  };

  const handleConfirmReject = async () => {
    if (!selectedOrder) return;
    await updateWorkOrderApproval(selectedOrder.id, 'REJECTED', revisionNotes || 'Budget exceeds ward allocation. Re-estimate required.');
    addToast({
      type: 'warning',
      title: 'Revision Requested',
      message: `Returned ${selectedOrder.workOrderNumber} to Ward Field Engineer for scope re-survey.`
    });
    setIsRevisionModalOpen(false);
    setSelectedOrder(null);
  };

  return (
    <div className="flex-1 flex flex-col h-full bg-slate-50 overflow-hidden">
      {/* Top Header */}
      <div className="bg-white border-b border-slate-200 px-6 py-4 flex flex-wrap items-center justify-between gap-4 shadow-2xs">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-blue-50 text-blue-700 rounded-xl border border-blue-200">
              <ShieldAlert className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                <span>Commissioner Executive Approval Queue</span>
                <span className="bg-amber-100 text-amber-800 text-[10px] font-mono px-2 py-0.5 rounded-full font-bold">
                  {pendingOrders.length} PENDING DECISIONS
                </span>
              </h1>
              <p className="text-xs text-slate-500 mt-0.5">
                Executive financial concurrence for works exceeding threshold (&gt; ₹25,000) under Raigarh Municipal Corporation rules.
              </p>
            </div>
          </div>
        </div>

        {/* Quick KPI stats */}
        <div className="flex items-center gap-3">
          <div className="bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-1.5 text-right">
            <span className="text-[10px] font-mono text-slate-500 uppercase">Pending Sanction</span>
            <div className="text-sm font-bold font-mono text-slate-900">
              ₹{(totalPendingSanction / 100000).toFixed(2)} Lakhs
            </div>
          </div>

          <div className="bg-emerald-50 border border-emerald-200 rounded-xl px-3.5 py-1.5 text-right">
            <span className="text-[10px] font-mono text-emerald-700 uppercase">Approved This Month</span>
            <div className="text-sm font-bold font-mono text-emerald-800">
              {approvedOrders.length} Works
            </div>
          </div>
        </div>
      </div>

      {/* Filter Tabs & Search Bar */}
      <div className="bg-white border-b border-slate-200 px-6 py-2.5 flex items-center justify-between gap-4">
        <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-xl text-xs font-semibold">
          <button
            onClick={() => setActiveTabFilter('pending')}
            className={`px-3 py-1.5 rounded-lg transition flex items-center gap-1.5 ${
              activeTabFilter === 'pending'
                ? 'bg-white text-blue-700 shadow-xs font-bold'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <span>Pending Sign-Off</span>
            <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-amber-100 text-amber-800 font-bold">
              {pendingOrders.length}
            </span>
          </button>

          <button
            onClick={() => setActiveTabFilter('approved')}
            className={`px-3 py-1.5 rounded-lg transition flex items-center gap-1.5 ${
              activeTabFilter === 'approved'
                ? 'bg-white text-emerald-700 shadow-xs font-bold'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <span>Approved Works</span>
            <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-slate-200 text-slate-700 font-mono">
              {approvedOrders.length}
            </span>
          </button>

          <button
            onClick={() => setActiveTabFilter('rejected')}
            className={`px-3 py-1.5 rounded-lg transition flex items-center gap-1.5 ${
              activeTabFilter === 'rejected'
                ? 'bg-white text-red-700 shadow-xs font-bold'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <span>Revisions Requested</span>
            <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-red-100 text-red-800 font-mono">
              {rejectedOrders.length}
            </span>
          </button>
        </div>

        <div className="relative w-64">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search work order #, contractor, ward..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="w-full bg-slate-50 border border-slate-200 rounded-lg pl-8 pr-3 py-1.5 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-blue-500 focus:bg-white"
          />
        </div>
      </div>

      {/* Main Approval Cards List */}
      <div className="flex-1 overflow-y-auto p-6 space-y-3">
        {displayedList.length === 0 ? (
          <div className="h-64 flex flex-col items-center justify-center text-center p-6 bg-white border border-dashed border-slate-300 rounded-2xl">
            <CheckCircle2 className="w-10 h-10 text-emerald-500 mb-2" />
            <h3 className="text-sm font-bold text-slate-800">No Orders in this Queue</h3>
            <p className="text-xs text-slate-500 mt-1 max-w-sm">
              All municipal work orders above threshold have been reviewed or signed off.
            </p>
          </div>
        ) : (
          displayedList.map(wo => {
            const isHighCost = wo.estimatedBudget > 25000;
            const isPending = wo.approvalStatus === 'PENDING_APPROVAL' || (isHighCost && wo.approvalStatus !== 'APPROVED' && wo.approvalStatus !== 'REJECTED');

            return (
              <div
                key={wo.id}
                className={`bg-white border rounded-2xl p-5 shadow-xs transition hover:shadow-md flex flex-col md:flex-row items-start md:items-center justify-between gap-4 ${
                  isPending ? 'border-amber-300/80 ring-1 ring-amber-200' : 'border-slate-200'
                }`}
              >
                {/* Left: Details */}
                <div className="space-y-1.5 flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
                      {wo.workOrderNumber}
                    </span>

                    <span className={`text-[10px] font-mono px-2 py-0.5 rounded-full font-bold uppercase ${
                      wo.priority === 'critical' ? 'bg-red-100 text-red-800 border border-red-300' :
                      wo.priority === 'high' ? 'bg-amber-100 text-amber-800 border border-amber-300' :
                      'bg-slate-100 text-slate-700'
                    }`}>
                      {wo.priority} Priority
                    </span>

                    <SlaBadge dueDate={wo.dueDate} status={wo.status} />

                    {wo.approvalStatus === 'PENDING_APPROVAL' && (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-500 text-white animate-pulse">
                        AWAITING COMMISSIONER
                      </span>
                    )}

                    {wo.approvalStatus === 'APPROVED' && (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-300 flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                        APPROVED
                      </span>
                    )}

                    {wo.approvalStatus === 'REJECTED' && (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-red-100 text-red-800 border border-red-300 flex items-center gap-1">
                        <XCircle className="w-3 h-3 text-red-600" />
                        REVISION REQUESTED
                      </span>
                    )}
                  </div>

                  <h3 className="text-sm font-bold text-slate-900 leading-snug">
                    {wo.title}
                  </h3>

                  <p className="text-xs text-slate-600 line-clamp-2">
                    {wo.description}
                  </p>

                  <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-500 font-mono pt-1">
                    <span>Ward {wo.wardId} • {wo.wardName}</span>
                    <span>•</span>
                    <span className="text-slate-700">Contractor: <strong>{wo.assignedContractor}</strong></span>
                    <span>•</span>
                    <span>In-Charge: {wo.engineerInCharge}</span>
                  </div>
                </div>

                {/* Right: Cost & Action Buttons */}
                <div className="flex flex-col md:items-end gap-2.5 shrink-0 w-full md:w-auto border-t md:border-t-0 pt-3 md:pt-0">
                  <div className="text-right">
                    <div className="text-[10px] font-mono text-slate-400 uppercase">Sanction Estimate</div>
                    <div className="text-lg font-black font-mono text-slate-900 tabular-nums">
                      ₹{wo.estimatedBudget.toLocaleString('en-IN')}
                    </div>
                  </div>

                  {isPending && (
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleOpenReject(wo)}
                        className="px-3 py-1.5 bg-white hover:bg-red-50 text-red-700 border border-red-300 rounded-xl text-xs font-bold transition flex items-center gap-1 shadow-2xs"
                      >
                        <XCircle className="w-3.5 h-3.5 text-red-600" />
                        <span>Request Revision</span>
                      </button>

                      <button
                        onClick={() => handleApprove(wo)}
                        className="px-3.5 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition flex items-center gap-1.5 shadow-sm active:scale-95"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Approve Sanction</span>
                      </button>
                    </div>
                  )}

                  {!isPending && (
                    <button
                      onClick={() => {
                        const matchedAsset = assets.find(a => a.id === wo.assetId);
                        if (matchedAsset) {
                          setSelectedAsset(matchedAsset);
                          setIsDrawerOpen(true);
                          setActiveTab('map');
                        }
                      }}
                      className="text-xs text-blue-600 hover:text-blue-800 font-semibold flex items-center gap-1"
                    >
                      <span>View Asset Dossier</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Revision Modal */}
      {isRevisionModalOpen && selectedOrder && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-2xl max-w-md w-full space-y-4 animate-fadeIn">
            <div className="flex items-center gap-2.5 text-red-700 font-bold text-base">
              <AlertTriangle className="w-5 h-5 text-red-600" />
              <span>Return for Scope Re-Survey</span>
            </div>

            <p className="text-xs text-slate-600">
              Provide specific executive directives to <strong>{selectedOrder.engineerInCharge}</strong> regarding budget capping or technical adjustments:
            </p>

            <textarea
              rows={4}
              value={revisionNotes}
              onChange={e => setRevisionNotes(e.target.value)}
              placeholder="e.g., Cost estimate exceeds Ward 2 quarterly drainage ceiling. Please break down civil works into two phases or re-verify trench depths..."
              className="w-full bg-slate-50 border border-slate-300 rounded-xl p-3 text-xs text-slate-900 focus:outline-none focus:border-red-500 focus:bg-white"
            />

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => setIsRevisionModalOpen(false)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmReject}
                className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-bold shadow-sm"
              >
                Send Directives to Field
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
