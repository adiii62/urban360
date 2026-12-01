import React, { useState } from 'react';
import { useMunicipal } from '../context/MunicipalContext';
import { WorkOrder, WorkOrderStatus } from '../types';
import { SlaBadge } from './SlaBadge';
import {
  ClipboardList,
  Clock,
  CheckCircle,
  FileCheck,
  Sparkles,
  LayoutGrid,
  List,
  CheckSquare,
  Square,
  Users,
  AlertTriangle,
  Calendar,
  X,
  Layers,
  ArrowRight
} from 'lucide-react';

export const WorkOrdersView: React.FC = () => {
  const {
    workOrders,
    complaints,
    recentlyAddedWorkOrderIds,
    updateWorkOrderStatus,
    bulkUpdateWorkOrders,
    setSelectedAsset,
    assets,
    setActiveTab,
    addToast
  } = useMunicipal();

  const [viewMode, setViewMode] = useState<'kanban' | 'table'>('kanban');
  const [filterWard, setFilterWard] = useState<number | 'all'>('all');
  const [filterPriority, setFilterPriority] = useState<string>('all');
  const [activeModalOrder, setActiveModalOrder] = useState<WorkOrder | null>(null);
  const [resolutionNote, setResolutionNote] = useState('');
  const [successToast, setSuccessToast] = useState<string | null>(null);

  // Multi-select state
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  // Columns for Kanban
  const columns: { id: WorkOrderStatus; title: string; badgeColor: string; headerBg: string }[] = [
    {
      id: 'pending_approval',
      title: 'Pending Sanction',
      badgeColor: 'bg-amber-50 text-amber-800 border border-amber-200 font-bold',
      headerBg: 'border-amber-500'
    },
    {
      id: 'assigned',
      title: 'Assigned to Field Team',
      badgeColor: 'bg-blue-50 text-blue-800 border border-blue-200 font-bold',
      headerBg: 'border-blue-600'
    },
    {
      id: 'in_progress',
      title: 'In Progress / Civil Execution',
      badgeColor: 'bg-indigo-50 text-indigo-800 border border-indigo-200 font-bold',
      headerBg: 'border-indigo-600'
    },
    {
      id: 'resolved',
      title: 'Resolved & Verified (Syncs GIS)',
      badgeColor: 'bg-emerald-50 text-emerald-800 border border-emerald-200 font-bold',
      headerBg: 'border-emerald-600'
    }
  ];

  // Filtered orders (only show approved work orders on the dispatch board)
  const filteredOrders = workOrders.filter(wo => {
    if (wo.approvalStatus === 'PENDING_APPROVAL') return false;
    if (filterWard !== 'all' && wo.wardId !== filterWard) return false;
    if (filterPriority !== 'all' && wo.priority !== filterPriority) return false;
    return true;
  });

  const toggleSelectOrder = (id: string) => {
    setSelectedIds(prev =>
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    );
  };

  const handleSelectAllInColumn = (colId: WorkOrderStatus) => {
    const colOrders = filteredOrders.filter(w => w.status === colId).map(w => w.id);
    const allSelected = colOrders.every(id => selectedIds.includes(id));
    if (allSelected) {
      setSelectedIds(prev => prev.filter(id => !colOrders.includes(id)));
    } else {
      setSelectedIds(prev => Array.from(new Set([...prev, ...colOrders])));
    }
  };

  const handleAdvanceStatus = (order: WorkOrder, nextStatus: WorkOrderStatus) => {
    let note = '';
    if (nextStatus === 'assigned') {
      note = 'Contractor mobilized and work order sanctioned by municipal authority.';
    } else if (nextStatus === 'in_progress') {
      note = 'Heavy equipment & labor deployed at site. Active restorative works initiated.';
    } else if (nextStatus === 'resolved') {
      note = resolutionNote || 'Quality verification completed. Asset restored to optimal operating standard.';
    }

    updateWorkOrderStatus(order.id, nextStatus, note);
    setActiveModalOrder(null);
    setResolutionNote('');

    if (nextStatus === 'resolved') {
      setSuccessToast(`Work Order ${order.workOrderNumber} marked RESOLVED! Linked asset "${order.assetName}" on GIS map updated to GOOD.`);
      setTimeout(() => setSuccessToast(null), 6000);
    }
  };

  const getNextStatusAction = (currentStatus: WorkOrderStatus): { next: WorkOrderStatus; label: string; icon: React.ReactNode } | null => {
    switch (currentStatus) {
      case 'pending_approval':
        return { next: 'assigned', label: 'Approve & Sanction', icon: <FileCheck className="w-3.5 h-3.5" /> };
      case 'assigned':
        return { next: 'in_progress', label: 'Start Field Execution', icon: <Clock className="w-3.5 h-3.5" /> };
      case 'in_progress':
        return { next: 'resolved', label: 'Verify & Resolve (Sync GIS)', icon: <CheckCircle className="w-3.5 h-3.5" /> };
      default:
        return null;
    }
  };

  // Bulk action handlers
  const handleBulkAssign = async (contractor: string) => {
    await bulkUpdateWorkOrders(selectedIds, 'assign_contractor', contractor);
    setSelectedIds([]);
  };

  const handleBulkPriority = async (priority: string) => {
    await bulkUpdateWorkOrders(selectedIds, 'set_priority', priority);
    setSelectedIds([]);
  };

  const handleBulkDueDate = async (daysFromNow: number) => {
    const newDueDate = new Date(Date.now() + daysFromNow * 86400000).toISOString();
    await bulkUpdateWorkOrders(selectedIds, 'update_due_date', newDueDate);
    setSelectedIds([]);
  };

  return (
    <div className="flex-1 flex flex-col h-full bg-white overflow-y-auto p-4 sm:p-6 space-y-5 bg-map-pattern relative">
      {/* Success Notification Banner */}
      {successToast && (
        <div className="bg-emerald-50 border border-emerald-300 p-3.5 rounded-xl shadow-md flex items-center justify-between text-emerald-900 text-xs animate-slideDown">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-emerald-600 shrink-0 animate-bounce" />
            <span className="font-bold">{successToast}</span>
          </div>
          <button
            onClick={() => setActiveTab('map')}
            className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-3 py-1 rounded-lg text-xs transition shadow-xs"
          >
            View on Map →
          </button>
        </div>
      )}

      {/* Header bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-slate-900 flex items-center gap-2">
              <ClipboardList className="w-6 h-6 text-blue-600" />
              <span>Automated Gap Analysis & Work Order Lifecycle</span>
            </h1>
            <span className="bg-blue-50 text-blue-700 text-xs font-mono font-bold px-2 py-0.5 rounded border border-blue-200">
              {workOrders.length} Work Orders
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1 font-medium">
            Multi-select Kanban board with live SLA timers, bulk contractor dispatch, and automated GIS condition recovery.
          </p>
        </div>

        {/* Filter & View Switcher */}
        <div className="flex items-center gap-2.5 flex-wrap">
          <select
            value={filterWard}
            onChange={e => setFilterWard(e.target.value === 'all' ? 'all' : Number(e.target.value))}
            className="bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-700 font-medium focus:border-blue-500 shadow-xs"
          >
            <option value="all">All Wards (1–4)</option>
            <option value={1}>Ward 1: Kotwali</option>
            <option value={2}>Ward 2: Sanjay Complex</option>
            <option value={3}>Ward 3: Chakradhar Nagar</option>
            <option value={4}>Ward 4: Kabir Chowk</option>
          </select>

          <select
            value={filterPriority}
            onChange={e => setFilterPriority(e.target.value)}
            className="bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-700 font-medium focus:border-blue-500 shadow-xs"
          >
            <option value="all">All Priorities</option>
            <option value="critical">Critical Priority</option>
            <option value="high">High Priority</option>
            <option value="medium">Medium Priority</option>
            <option value="low">Low Priority</option>
          </select>

          {/* View Mode Toggle */}
          <div className="flex items-center bg-white border border-slate-200 p-0.5 rounded-lg shadow-xs">
            <button
              onClick={() => setViewMode('kanban')}
              className={`p-1.5 rounded text-xs flex items-center gap-1 font-bold ${viewMode === 'kanban' ? 'bg-blue-600 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'}`}
              title="Kanban Board View"
            >
              <LayoutGrid className="w-4 h-4" />
              <span className="hidden sm:inline">Kanban</span>
            </button>
            <button
              onClick={() => setViewMode('table')}
              className={`p-1.5 rounded text-xs flex items-center gap-1 font-bold ${viewMode === 'table' ? 'bg-blue-600 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'}`}
              title="Table View"
            >
              <List className="w-4 h-4" />
              <span className="hidden sm:inline">Table</span>
            </button>
          </div>
        </div>
      </div>

      {/* Content Area */}
      {viewMode === 'kanban' ? (
        /* Kanban Board View */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 items-start pb-20">
          {columns.map(col => {
            const ordersInCol = filteredOrders.filter(w => w.status === col.id);
            const allColSelected = ordersInCol.length > 0 && ordersInCol.every(w => selectedIds.includes(w.id));

            return (
              <div
                key={col.id}
                className={`bg-white rounded-2xl border border-slate-200 flex flex-col max-h-[calc(100vh-250px)] shadow-sm overflow-hidden border-t-4 ${col.headerBg} bg-map-pattern`}
              >
                {/* Column Header */}
                <div className="p-3.5 border-b border-slate-200/80 flex items-center justify-between bg-slate-50/70">
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleSelectAllInColumn(col.id)}
                      className="text-slate-400 hover:text-blue-600"
                      title="Select all in column"
                    >
                      {allColSelected ? (
                        <CheckSquare className="w-4 h-4 text-blue-600" />
                      ) : (
                        <Square className="w-4 h-4" />
                      )}
                    </button>
                    <span className="text-xs font-bold text-slate-900 tracking-wide">
                      {col.title}
                    </span>
                  </div>
                  <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${col.badgeColor}`}>
                    {ordersInCol.length}
                  </span>
                </div>

                {/* Cards List */}
                <div className="p-3 space-y-3 overflow-y-auto flex-1 bg-slate-50/30">
                  {ordersInCol.length === 0 ? (
                    <div className="text-center py-8 text-xs text-slate-400 italic">
                      No tasks in this lane
                    </div>
                  ) : (
                    ordersInCol.map(order => {
                      const action = getNextStatusAction(order.status);
                      const isSelected = selectedIds.includes(order.id);
                      const isNew = recentlyAddedWorkOrderIds.includes(order.id);
                      const sourceComplaint = order.complaintId
                        ? complaints.find(c => c.id === order.complaintId)
                        : undefined;

                      return (
                        <div
                          key={order.id}
                          onClick={() => toggleSelectOrder(order.id)}
                          className={`bg-white border rounded-xl p-3 shadow-xs hover:shadow-md transition text-xs space-y-2.5 relative group cursor-pointer ${
                            isNew
                              ? 'border-emerald-500 ring-2 ring-emerald-300 bg-emerald-50/20'
                              : isSelected
                              ? 'border-blue-500 ring-2 ring-blue-400 bg-blue-50/30'
                              : 'border-slate-200 hover:border-blue-400'
                          }`}
                        >
                          {/* Card Header: Checkbox, Code, Priority & SLA Timer */}
                          <div className="flex items-center justify-between gap-1.5 text-[10px]">
                            <div className="flex items-center gap-1.5">
                              <input
                                type="checkbox"
                                checked={isSelected}
                                onClick={e => e.stopPropagation()}
                                onChange={e => {
                                  e.stopPropagation();
                                  toggleSelectOrder(order.id);
                                }}
                                className="rounded text-blue-600 focus:ring-blue-500 w-3.5 h-3.5 cursor-pointer"
                              />
                              <span className="font-mono text-blue-700 font-bold bg-blue-50 px-1.5 py-0.5 rounded border border-blue-200">
                                {order.workOrderNumber}
                              </span>
                            </div>

                            <span className={`font-bold px-1.5 py-0.5 rounded capitalize ${
                              order.priority === 'critical' || order.priority === 'high'
                                ? 'bg-red-50 text-red-700 border border-red-200'
                                : 'bg-slate-100 text-slate-700'
                            }`}>
                              {order.priority}
                            </span>
                          </div>

                          {/* Live SLA Countdown Timer Badge & Source Grievance Chip */}
                          <div className="pt-0.5 flex flex-wrap items-center gap-1.5">
                            <SlaBadge dueDate={order.dueDate} status={order.status} />
                            {sourceComplaint && (
                              <span className="text-[10px] font-mono font-bold bg-amber-50 text-amber-800 border border-amber-200 px-1.5 py-0.5 rounded">
                                From grievance {sourceComplaint.ticketNumber}
                              </span>
                            )}
                          </div>

                          <h4 className="font-bold text-slate-900 leading-tight">
                            {order.title}
                          </h4>

                          <div className="text-[11px] text-slate-600 space-y-1">
                            <div className="flex items-center justify-between">
                              <span className="text-slate-500">Asset:</span>
                              <span
                                onClick={(e) => {
                                  e.stopPropagation();
                                  const targetAsset = assets.find(a => a.id === order.assetId);
                                  if (targetAsset) {
                                    setSelectedAsset(targetAsset);
                                    setActiveTab('map');
                                  }
                                }}
                                className="text-blue-600 hover:underline cursor-pointer font-bold truncate max-w-[150px]"
                              >
                                {order.assetName}
                              </span>
                            </div>

                            <div className="flex items-center justify-between">
                              <span className="text-slate-500">Budget:</span>
                              <span className="font-bold text-blue-700 font-mono">
                                ₹{order.estimatedBudget.toLocaleString('en-IN')}
                              </span>
                            </div>

                            <div className="flex items-center justify-between">
                              <span className="text-slate-500">Contractor:</span>
                              <span className="text-slate-800 font-medium truncate max-w-[140px]">
                                {order.assignedContractor}
                              </span>
                            </div>
                          </div>

                          {/* Progress Logs Preview */}
                          <div className="text-[10px] text-slate-400 pt-1 border-t border-slate-100 flex items-center justify-between">
                            <span>Logs: {order.progressLogs.length} updates</span>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                setActiveModalOrder(order);
                              }}
                              className="text-blue-600 hover:underline font-bold"
                            >
                              Details →
                            </button>
                          </div>

                          {/* Transition Action Button */}
                          {action && (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleAdvanceStatus(order, action.next);
                              }}
                              className={`w-full py-1.5 px-2.5 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 shadow-xs transition ${
                                action.next === 'resolved'
                                  ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                                  : 'bg-blue-600 hover:bg-blue-700 text-white'
                              }`}
                            >
                              {action.icon}
                              <span>{action.label}</span>
                            </button>
                          )}
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* Table View */
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm pb-20">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-700">
              <thead className="bg-slate-50 text-[11px] uppercase tracking-wider text-slate-600 font-bold border-b border-slate-200">
                <tr>
                  <th className="py-3 px-3 w-8">
                    <input
                      type="checkbox"
                      checked={filteredOrders.length > 0 && selectedIds.length === filteredOrders.length}
                      onChange={() => {
                        if (selectedIds.length === filteredOrders.length) setSelectedIds([]);
                        else setSelectedIds(filteredOrders.map(w => w.id));
                      }}
                      className="rounded text-blue-600"
                    />
                  </th>
                  <th className="py-3 px-4">WO Number</th>
                  <th className="py-3 px-4">SLA Countdown</th>
                  <th className="py-3 px-4">Work Order Title</th>
                  <th className="py-3 px-4">Linked Asset</th>
                  <th className="py-3 px-4">Ward</th>
                  <th className="py-3 px-4">Priority</th>
                  <th className="py-3 px-4">Budget</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredOrders.map(order => {
                  const action = getNextStatusAction(order.status);
                  const isSelected = selectedIds.includes(order.id);

                  return (
                    <tr
                      key={order.id}
                      onClick={() => toggleSelectOrder(order.id)}
                      className={`cursor-pointer transition ${isSelected ? 'bg-blue-50/70' : 'hover:bg-slate-50'}`}
                    >
                      <td className="py-3 px-3">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onClick={e => e.stopPropagation()}
                          onChange={e => {
                            e.stopPropagation();
                            toggleSelectOrder(order.id);
                          }}
                          className="rounded text-blue-600 cursor-pointer"
                        />
                      </td>
                      <td className="py-3 px-4 font-mono font-bold text-blue-700">
                        {order.workOrderNumber}
                      </td>
                      <td className="py-3 px-4">
                        <SlaBadge dueDate={order.dueDate} status={order.status} />
                      </td>
                      <td className="py-3 px-4 font-bold text-slate-900 max-w-xs">
                        {order.title}
                      </td>
                      <td className="py-3 px-4 text-slate-700 font-medium">
                        {order.assetName}
                      </td>
                      <td className="py-3 px-4">
                        Ward {order.wardId}
                      </td>
                      <td className="py-3 px-4">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                          order.priority === 'high' ? 'bg-red-50 text-red-700 border border-red-200' : 'bg-slate-100 text-slate-700'
                        }`}>
                          {order.priority}
                        </span>
                      </td>
                      <td className="py-3 px-4 font-black text-blue-700 font-mono">
                        ₹{order.estimatedBudget.toLocaleString('en-IN')}
                      </td>
                      <td className="py-3 px-4">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold capitalize ${
                          order.status === 'resolved'
                            ? 'bg-emerald-50 text-emerald-800 border border-emerald-300'
                            : order.status === 'in_progress'
                            ? 'bg-blue-50 text-blue-800 border border-blue-300'
                            : 'bg-amber-50 text-amber-800 border border-amber-300'
                        }`}>
                          {order.status.replace('_', ' ')}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setActiveModalOrder(order);
                            }}
                            className="text-blue-600 hover:text-blue-800 font-bold"
                          >
                            Details
                          </button>
                          {action && (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleAdvanceStatus(order, action.next);
                              }}
                              className="bg-blue-600 hover:bg-blue-700 text-white font-bold px-2.5 py-1 rounded text-[11px] transition shadow-xs"
                            >
                              Advance
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Floating Bulk Action Toolbar (PILLAR 3) */}
      {selectedIds.length > 0 && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40 bg-slate-900 text-white border border-slate-700 px-5 py-3 rounded-2xl shadow-2xl flex flex-wrap items-center gap-4 animate-slideUp text-xs backdrop-blur-md">
          <div className="flex items-center gap-2 border-r border-slate-700 pr-3">
            <span className="w-5 h-5 rounded-full bg-blue-600 text-white font-bold text-[11px] flex items-center justify-center">
              {selectedIds.length}
            </span>
            <span className="font-bold">Work Orders Selected</span>
          </div>

          {/* Bulk Assign */}
          <div className="flex items-center gap-1.5">
            <span className="text-slate-400 text-[11px]">Assign:</span>
            <select
              onChange={e => {
                if (e.target.value) handleBulkAssign(e.target.value);
              }}
              defaultValue=""
              className="bg-slate-800 border border-slate-700 rounded-lg px-2 py-1 text-xs text-white focus:outline-none"
            >
              <option value="" disabled>Choose Contractor...</option>
              <option value="Raigarh ULB Rapid Response Maintenance Gang">Rapid Response Gang</option>
              <option value="Zone 1 PWD Civil Gang">Zone 1 PWD Civil Gang</option>
              <option value="Electrical Maintenance Div 2">Electrical Maintenance Div 2</option>
              <option value="District Public Health Engineering Squad">PHED Water Works Squad</option>
            </select>
          </div>

          {/* Bulk Priority */}
          <div className="flex items-center gap-1.5">
            <span className="text-slate-400 text-[11px]">Priority:</span>
            <select
              onChange={e => {
                if (e.target.value) handleBulkPriority(e.target.value);
              }}
              defaultValue=""
              className="bg-slate-800 border border-slate-700 rounded-lg px-2 py-1 text-xs text-white focus:outline-none"
            >
              <option value="" disabled>Set Priority...</option>
              <option value="critical">Critical</option>
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>
          </div>

          {/* Bulk Due Date */}
          <div className="flex items-center gap-1.5">
            <span className="text-slate-400 text-[11px]">Due Date:</span>
            <button
              onClick={() => handleBulkDueDate(1)}
              className="bg-slate-800 hover:bg-slate-700 px-2.5 py-1 rounded-lg border border-slate-700 font-medium"
            >
              +24h
            </button>
            <button
              onClick={() => handleBulkDueDate(3)}
              className="bg-slate-800 hover:bg-slate-700 px-2.5 py-1 rounded-lg border border-slate-700 font-medium"
            >
              +3 Days
            </button>
            <button
              onClick={() => handleBulkDueDate(7)}
              className="bg-slate-800 hover:bg-slate-700 px-2.5 py-1 rounded-lg border border-slate-700 font-medium"
            >
              +1 Week
            </button>
          </div>

          {/* Dismiss */}
          <button
            onClick={() => setSelectedIds([])}
            className="text-slate-400 hover:text-white p-1 ml-2"
            title="Deselect all"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Details & Progress Log Modal */}
      {activeModalOrder && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-xl shadow-2xl p-5 space-y-4 max-h-[90vh] overflow-y-auto animate-scaleUp bg-map-pattern">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div>
                <span className="font-mono text-xs font-bold text-blue-700">
                  {activeModalOrder.workOrderNumber}
                </span>
                <h3 className="text-base font-bold text-slate-900 mt-0.5">
                  {activeModalOrder.title}
                </h3>
              </div>
              <button
                onClick={() => setActiveModalOrder(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
                <div className="flex justify-between">
                  <span className="text-slate-500">Asset:</span>
                  <span className="font-bold text-slate-900">{activeModalOrder.assetName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Ward:</span>
                  <span className="font-bold text-slate-900">{activeModalOrder.wardName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Estimated Budget:</span>
                  <span className="font-bold text-blue-700 font-mono">₹{activeModalOrder.estimatedBudget.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Assigned Contractor:</span>
                  <span className="font-bold text-slate-900">{activeModalOrder.assignedContractor}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Due Date:</span>
                  <span className="font-bold text-slate-900">{new Date(activeModalOrder.dueDate).toLocaleDateString()}</span>
                </div>
              </div>

              {/* Progress Timeline */}
              <div>
                <h4 className="font-bold text-slate-800 mb-2">Audit Log Timeline</h4>
                <div className="space-y-2 border-l-2 border-blue-500 ml-2 pl-3">
                  {activeModalOrder.progressLogs.map((log, i) => (
                    <div key={i} className="relative space-y-0.5">
                      <span className="absolute -left-[19px] top-1 w-2.5 h-2.5 rounded-full bg-blue-600 ring-2 ring-white" />
                      <div className="flex items-center gap-2 text-[10px] text-slate-400 font-mono">
                        <span>{log.timestamp}</span>
                        <span>•</span>
                        <span className="font-bold text-slate-700">{log.updatedBy} ({log.role})</span>
                      </div>
                      <p className="text-xs text-slate-800 font-medium">{log.note}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex justify-end pt-2 border-t border-slate-100">
              <button
                onClick={() => setActiveModalOrder(null)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-xl text-xs"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
