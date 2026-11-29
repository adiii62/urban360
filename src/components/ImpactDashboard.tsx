import React from 'react';
import { useMunicipal } from '../context/MunicipalContext';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import {
  Download,
  AlertTriangle,
  ClipboardList,
  Clock,
  IndianRupee,
  Sparkles,
  BarChart3,
  Layers,
  ArrowDownRight,
  ArrowUpRight
} from 'lucide-react';
import { IMPACT_BASELINE_METRICS } from '../data/mockMunicipalData';

export const ImpactDashboard: React.FC = () => {
  const { assets, workOrders, wards, pilotCity } = useMunicipal();

  const totalAssets = assets.length;
  const criticalGaps = assets.filter(a => a.isHighPriorityGap).length;
  const activeWorkOrders = workOrders.filter(w => w.status !== 'resolved').length;
  const resolvedWorkOrders = workOrders.filter(w => w.status === 'resolved').length;

  // Calculate expenditure by category
  const costByCategory: Record<string, number> = {
    road: 0,
    drain: 0,
    streetlight: 0,
    park: 0
  };

  assets.forEach(a => {
    costByCategory[a.category] = (costByCategory[a.category] || 0) + (a.estimatedRepairCost || 0);
  });

  const categoryDonutData = [
    { name: 'Roads & Pavements', value: costByCategory.road, color: '#2563EB' }, // Royal Blue
    { name: 'Stormwater Drains', value: costByCategory.drain, color: '#0284C7' }, // Sky Blue
    { name: 'Streetlights', value: costByCategory.streetlight, color: '#F59E0B' }, // Amber
    { name: 'Civic Parks & Green', value: costByCategory.park, color: '#10B981' }  // Emerald
  ];

  // Ward-wise Condition Breakdown for Stacked Bar Chart
  const wardChartData = wards.map(ward => {
    const wardAssets = assets.filter(a => a.wardId === ward.id);
    const good = wardAssets.filter(a => a.condition === 'good').length;
    const fair = wardAssets.filter(a => a.condition === 'fair').length;
    const critical = wardAssets.filter(a => a.condition === 'critical').length;

    return {
      name: `Ward ${ward.id}`,
      fullName: ward.name.split(':')[1]?.trim() || ward.name,
      good,
      fair,
      critical,
      total: wardAssets.length
    };
  });

  // Calculate Preventive Savings (INR ₹12.5L + dynamically computed from resolved work orders)
  const preventiveSavingsINR = 1250000 + (resolvedWorkOrders * 85000);

  // Export CSV Report
  const handleExportCSV = () => {
    const headers = ["Asset ID", "Asset Name", "Category", "Ward", "Zone", "Condition", "Priority Score", "High Priority Gap", "Est Repair Cost (INR)", "Complaints Count"];
    const rows = assets.map(a => [
      a.id,
      `"${a.name}"`,
      a.category,
      a.wardId,
      a.landUseZone,
      a.condition,
      a.priorityScore,
      a.isHighPriorityGap ? "YES" : "NO",
      a.estimatedRepairCost,
      a.citizenComplaintCount
    ]);

    const csvContent = "data:text/csv;charset=utf-8," + [headers.join(","), ...rows.map(e => e.join(","))].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `Urban360_Municipal_Asset_Report_Raigarh_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Export JSON Report
  const handleExportJSON = () => {
    const reportData = {
      generatedAt: new Date().toISOString(),
      pilotCity,
      executiveSummary: {
        totalMappedAssets: totalAssets,
        criticalGapsFlagged: criticalGaps,
        activeWorkOrders,
        resolvedWorkOrders,
        estimatedPreventiveSavingsINR: preventiveSavingsINR,
        avgResolutionDays: IMPACT_BASELINE_METRICS.pilot.avgResolutionDays,
        baselinePrePilotResolutionDays: IMPACT_BASELINE_METRICS.prePilot.avgResolutionDays
      },
      wards,
      assets,
      workOrders
    };

    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(reportData, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `Urban360_Executive_Audit_${new Date().toISOString().slice(0, 10)}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  return (
    <div className="flex-1 flex flex-col h-full bg-white overflow-y-auto p-4 sm:p-6 space-y-6 bg-map-pattern">
      {/* Top Title & Export Action */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
              <BarChart3 className="w-6 h-6 text-blue-600" />
              <span>Executive Impact & Baseline Comparison Dashboard</span>
            </h2>
            <span className="bg-blue-50 text-blue-700 text-xs font-mono font-bold px-2 py-0.5 rounded border border-blue-200">
              Pilot vs Traditional ULB
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1 font-medium">
            Real-time quantitative governance impact demonstrating accelerated service turnaround and preventive capital savings.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleExportCSV}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 text-xs font-bold transition shadow-xs"
          >
            <Download className="w-3.5 h-3.5 text-blue-600" />
            <span>Export CSV</span>
          </button>

          <button
            onClick={handleExportJSON}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-md shadow-blue-500/20 transition active:scale-95"
          >
            <Download className="w-3.5 h-3.5 text-white" />
            <span>Export JSON Audit Package</span>
          </button>
        </div>
      </div>

      {/* KPI Cards Row with White & Blue Theme */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
        {/* KPI 1 */}
        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs hover:shadow-md transition space-y-2 bg-map-pattern">
          <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider flex items-center justify-between">
            <span>Total Mapped Assets</span>
            <Layers className="w-4 h-4 text-blue-600" />
          </div>
          <div className="text-2xl font-black text-slate-900">
            {totalAssets}
          </div>
          <div className="text-[11px] text-blue-600 flex items-center gap-1 font-bold">
            <ArrowUpRight className="w-3.5 h-3.5" />
            <span>100% GIS Geo-tagged</span>
          </div>
        </div>

        {/* KPI 2 */}
        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs hover:shadow-md transition space-y-2 bg-map-pattern">
          <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider flex items-center justify-between">
            <span>Critical Gaps Flagged</span>
            <AlertTriangle className="w-4 h-4 text-red-600" />
          </div>
          <div className="text-2xl font-black text-red-600">
            {criticalGaps}
          </div>
          <div className="text-[11px] text-slate-500 font-semibold">
            Automated SLA triggers
          </div>
        </div>

        {/* KPI 3 */}
        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs hover:shadow-md transition space-y-2 bg-map-pattern">
          <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider flex items-center justify-between">
            <span>Active Work Orders</span>
            <ClipboardList className="w-4 h-4 text-amber-500" />
          </div>
          <div className="text-2xl font-black text-slate-900">
            {activeWorkOrders}
          </div>
          <div className="text-[11px] text-slate-500 font-medium">
            {resolvedWorkOrders} verified resolved
          </div>
        </div>

        {/* KPI 4: Turnaround Time */}
        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs hover:shadow-md transition space-y-2 bg-map-pattern">
          <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider flex items-center justify-between">
            <span>Avg Turnaround Time</span>
            <Clock className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-black text-emerald-600 flex items-baseline gap-1">
            3.4 <span className="text-xs font-normal text-slate-500">Days</span>
          </div>
          <div className="text-[11px] text-blue-600 flex items-center gap-1 font-bold">
            <ArrowDownRight className="w-3.5 h-3.5 text-blue-600" />
            <span>76% faster than 14.2d</span>
          </div>
        </div>

        {/* KPI 5: Budget Saved */}
        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs hover:shadow-md transition space-y-2 bg-map-pattern">
          <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider flex items-center justify-between">
            <span>Preventive Budget Saved</span>
            <IndianRupee className="w-4 h-4 text-blue-600" />
          </div>
          <div className="text-2xl font-black text-blue-700">
            ₹{(preventiveSavingsINR / 100000).toFixed(1)}L
          </div>
          <div className="text-[11px] text-slate-500 font-medium">
            Vs. emergency breakdowns
          </div>
        </div>
      </div>

      {/* Pre-Pilot Fragmented Workflow vs Urban360 Pilot Comparison Table with Topo Pattern */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-3 bg-topo-pattern">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-blue-600" />
              <span>Pilot Impact Matrix: Pre-Pilot Fragmented Workflow vs. Urban360</span>
            </h3>
            <p className="text-xs text-slate-500 mt-0.5 font-medium">
              Comparative benchmark across key administrative, fiscal, and civic delivery parameters.
            </p>
          </div>
          <span className="bg-blue-50 text-blue-700 text-[11px] font-bold px-2.5 py-1 rounded-lg border border-blue-200">
            Audit Level: Municipal Grade
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-700">
            <thead className="bg-slate-50 text-[10px] uppercase tracking-wider text-slate-500 border-b border-slate-200">
              <tr>
                <th className="py-2.5 px-4 font-bold text-slate-800">Performance Indicator</th>
                <th className="py-2.5 px-4 text-red-600 font-bold">Pre-Pilot Fragmented Workflow (Baseline)</th>
                <th className="py-2.5 px-4 text-blue-700 font-bold">Urban360 GIS Pilot Platform</th>
                <th className="py-2.5 px-4 text-emerald-700 font-bold">Net Improvement</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              <tr className="hover:bg-slate-50">
                <td className="py-3 px-4 font-bold text-slate-900">Average Defect Resolution Time</td>
                <td className="py-3 px-4 text-red-600 font-mono">14.2 Days (Paper routing delays)</td>
                <td className="py-3 px-4 text-blue-700 font-mono font-bold">3.4 Days (Geo-tagged dispatch)</td>
                <td className="py-3 px-4 text-emerald-600 font-black">76.0% Reduction</td>
              </tr>
              <tr className="hover:bg-slate-50">
                <td className="py-3 px-4 font-bold text-slate-900">Maintenance Strategy Ratio</td>
                <td className="py-3 px-4 text-red-600">82% Emergency Breakdown / 18% Scheduled</td>
                <td className="py-3 px-4 text-blue-700 font-bold">72% Proactive / 28% Corrective</td>
                <td className="py-3 px-4 text-emerald-600 font-black">+54% Preventive Shift</td>
              </tr>
              <tr className="hover:bg-slate-50">
                <td className="py-3 px-4 font-bold text-slate-900">SLA Compliance Rate</td>
                <td className="py-3 px-4 text-red-600 font-mono">38.5% on-time closure</td>
                <td className="py-3 px-4 text-blue-700 font-mono font-bold">91.2% within SLA window</td>
                <td className="py-3 px-4 text-emerald-600 font-black">+52.7% Compliance</td>
              </tr>
              <tr className="hover:bg-slate-50">
                <td className="py-3 px-4 font-bold text-slate-900">Unmapped Dark Spots / Clogged Drains</td>
                <td className="py-3 px-4 text-red-600">46.0% unrecorded until citizen protest</td>
                <td className="py-3 px-4 text-blue-700 font-bold">0% (100% GIS boundary mapped)</td>
                <td className="py-3 px-4 text-emerald-600 font-black">100% Coverage</td>
              </tr>
              <tr className="hover:bg-slate-50">
                <td className="py-3 px-4 font-bold text-slate-900">Public Grievance Redressal Satisfaction</td>
                <td className="py-3 px-4 text-red-600 font-mono">41.0% satisfaction rating</td>
                <td className="py-3 px-4 text-blue-700 font-mono font-bold">89.0% citizen trust index</td>
                <td className="py-3 px-4 text-emerald-600 font-black">+48.0% Uplift</td>
              </tr>
              <tr className="hover:bg-slate-50">
                <td className="py-3 px-4 font-bold text-slate-900">File Sanction & Tender Approval Cycle</td>
                <td className="py-3 px-4 text-red-600 font-mono">5.8 Days physical file transit</td>
                <td className="py-3 px-4 text-blue-700 font-mono font-bold">3.2 Hours digital sanction</td>
                <td className="py-3 px-4 text-emerald-600 font-black">97.7% Faster Approval</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Analytics Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Stacked Bar Chart: Ward-wise Asset Health */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-3 bg-map-pattern">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="text-sm font-bold text-slate-900">
                Ward-wise Asset Condition Breakdown
              </h4>
              <p className="text-[11px] text-slate-500 font-medium">
                Distribution of Good, Fair, and Critical assets across Pilot Wards
              </p>
            </div>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={wardChartData}
                margin={{ top: 20, right: 20, left: -10, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" opacity={0.8} />
                <XAxis dataKey="name" stroke="#64748B" fontSize={11} />
                <YAxis stroke="#64748B" fontSize={11} allowDecimals={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#FFFFFF',
                    borderColor: '#CBD5E1',
                    borderRadius: '8px',
                    color: '#0F172A',
                    fontSize: '11px',
                    boxShadow: '0 4px 12px rgba(15, 23, 42, 0.1)'
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '8px' }} />
                <Bar dataKey="good" name="Good (Healthy 🟢)" stackId="a" fill="#10B981" radius={[0, 0, 4, 4]} />
                <Bar dataKey="fair" name="Fair (Needs Maint. 🟡)" stackId="a" fill="#F59E0B" />
                <Bar dataKey="critical" name="Critical Gap 🔴" stackId="a" fill="#EF4444" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Donut Chart: Expenditure by Asset Category */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-3 bg-map-pattern">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="text-sm font-bold text-slate-900">
                Maintenance Expenditure by Asset Category
              </h4>
              <p className="text-[11px] text-slate-500 font-medium">
                Capital repair allocation across municipal infrastructure verticals
              </p>
            </div>
          </div>

          <div className="h-64 w-full flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categoryDonutData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={90}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {categoryDonutData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value: any) => [`₹${Number(value).toLocaleString('en-IN')}`, 'Est. Budget']}
                  contentStyle={{
                    backgroundColor: '#FFFFFF',
                    borderColor: '#CBD5E1',
                    borderRadius: '8px',
                    color: '#0F172A',
                    fontSize: '11px',
                    boxShadow: '0 4px 12px rgba(15, 23, 42, 0.1)'
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};
