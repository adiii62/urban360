import React, { useState } from 'react';
import { useMunicipal } from '../context/MunicipalContext';
import { ImportBatch } from '../types';
import {
  History,
  RotateCcw,
  FileSpreadsheet,
  CheckCircle2,
  AlertTriangle,
  Upload,
  Calendar,
  User,
  Search,
  ArrowRight,
  Database,
  ExternalLink
} from 'lucide-react';

export const ImportHistoryView: React.FC = () => {
  const {
    importBatches,
    rollbackBatch,
    assets,
    addToast,
    setIsImportModalOpen,
    role
  } = useMunicipal();

  const [selectedBatch, setSelectedBatch] = useState<ImportBatch | null>(null);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const filteredBatches = importBatches.filter(b => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return b.id.toLowerCase().includes(q) ||
      b.fileName.toLowerCase().includes(q) ||
      b.uploadedBy.toLowerCase().includes(q);
  });

  const handleOpenRollback = (batch: ImportBatch) => {
    setSelectedBatch(batch);
    setIsConfirmOpen(true);
  };

  const handleConfirmRollback = async () => {
    if (!selectedBatch) return;
    const res = await rollbackBatch(selectedBatch.id);
    if (res.success) {
      addToast({
        type: 'success',
        title: 'Batch Cleanly Rolled Back',
        message: `Reverted upload "${selectedBatch.fileName}". Deleted ${selectedBatch.recordCount} associated assets.`
      });
    } else {
      addToast({
        type: 'error',
        title: 'Rollback Failed',
        message: res.error || 'Could not revert import batch.'
      });
    }
    setIsConfirmOpen(false);
    setSelectedBatch(null);
  };

  return (
    <div className="flex-1 flex flex-col h-full bg-slate-50 overflow-hidden">
      {/* Header */}
      <div className="bg-white border-b border-slate-200 px-6 py-4 flex flex-wrap items-center justify-between gap-4 shadow-2xs">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-indigo-50 text-indigo-700 rounded-xl border border-indigo-200">
            <History className="w-5 h-5 text-indigo-600" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <span>Spatial Import History & One-Click Rollback</span>
              <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">
                {importBatches.length} BATCHES
              </span>
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Audit trail of every CSV / GeoJSON dataset uploaded into the Raigarh municipal spatial database with transaction rollback.
            </p>
          </div>
        </div>

        <button
          onClick={() => setIsImportModalOpen(true)}
          className="px-3.5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition flex items-center gap-1.5 shadow-sm active:scale-95"
        >
          <Upload className="w-3.5 h-3.5" />
          <span>Upload Municipal Records</span>
        </button>
      </div>

      {/* Search & Filter */}
      <div className="bg-white border-b border-slate-200 px-6 py-2.5 flex items-center justify-between gap-4">
        <div className="text-xs text-slate-600 font-medium">
          Showing <strong className="text-slate-900">{filteredBatches.length}</strong> recorded import transactions
        </div>

        <div className="relative w-64">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by file name, uploader, batch ID..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="w-full bg-slate-50 border border-slate-200 rounded-lg pl-8 pr-3 py-1.5 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-blue-500 focus:bg-white"
          />
        </div>
      </div>

      {/* Batches Table / Cards */}
      <div className="flex-1 overflow-y-auto p-6 space-y-3">
        {filteredBatches.length === 0 ? (
          <div className="h-64 flex flex-col items-center justify-center text-center p-6 bg-white border border-dashed border-slate-300 rounded-2xl">
            <FileSpreadsheet className="w-10 h-10 text-slate-400 mb-2" />
            <h3 className="text-sm font-bold text-slate-800">No Import Batches Found</h3>
            <p className="text-xs text-slate-500 mt-1">Upload CSV or GeoJSON files to track municipal import lineage.</p>
          </div>
        ) : (
          filteredBatches.map(batch => {
            const isRolledBack = batch.status === 'ROLLED_BACK';
            const liveAssetsCount = assets.filter(a => a.importBatchId === batch.id).length;
            const dateStr = new Date(batch.timestamp).toLocaleString('en-IN', {
              day: '2-digit',
              month: 'short',
              year: 'numeric',
              hour: '2-digit',
              minute: '2-digit'
            });

            return (
              <div
                key={batch.id}
                className={`bg-white border rounded-2xl p-5 shadow-xs transition hover:shadow-md flex flex-col md:flex-row items-start md:items-center justify-between gap-4 ${
                  isRolledBack ? 'border-slate-200 bg-slate-50/60 opacity-80' : 'border-slate-200'
                }`}
              >
                {/* Left: Info */}
                <div className="space-y-1.5 flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-bold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded border border-indigo-200">
                      {batch.id}
                    </span>

                    {isRolledBack ? (
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded-full font-bold uppercase bg-red-100 text-red-800 border border-red-300">
                        ROLLED BACK / REVERTED
                      </span>
                    ) : (
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded-full font-bold uppercase bg-emerald-100 text-emerald-800 border border-emerald-300 flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                        ACTIVE IN DATABASE
                      </span>
                    )}

                    <span className="text-xs font-mono text-slate-500">
                      {batch.recordCount} Records Uploaded
                    </span>
                  </div>

                  <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                    <FileSpreadsheet className="w-4 h-4 text-blue-600 shrink-0" />
                    <span>{batch.fileName}</span>
                  </h3>

                  {batch.notes && (
                    <p className="text-xs text-slate-600 italic">
                      "{batch.notes}"
                    </p>
                  )}

                  <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-500 font-mono pt-1">
                    <span>Uploaded by: <strong className="text-slate-700">{batch.uploadedBy}</strong></span>
                    <span>•</span>
                    <span>Timestamp: {dateStr}</span>
                    <span>•</span>
                    <span className="text-blue-700 font-bold">
                      {isRolledBack ? '0 Active Assets' : `${liveAssetsCount} Active Assets Plotted`}
                    </span>
                  </div>
                </div>

                {/* Right: Actions */}
                <div className="shrink-0 flex items-center gap-2">
                  {!isRolledBack && (
                    <button
                      onClick={() => handleOpenRollback(batch)}
                      className="px-3.5 py-1.5 bg-white hover:bg-red-50 text-red-700 border border-red-300 rounded-xl text-xs font-bold transition flex items-center gap-1.5 shadow-2xs active:scale-95"
                      title="Deletes all assets imported under this batch ID and marks batch rolled back"
                    >
                      <RotateCcw className="w-3.5 h-3.5 text-red-600" />
                      <span>Rollback Batch</span>
                    </button>
                  )}

                  {isRolledBack && (
                    <span className="text-xs text-slate-400 font-mono italic">
                      All assets deleted from map & database
                    </span>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Confirmation Dialog */}
      {isConfirmOpen && selectedBatch && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-2xl max-w-md w-full space-y-4 animate-fadeIn">
            <div className="flex items-center gap-2.5 text-red-700 font-bold text-base">
              <AlertTriangle className="w-6 h-6 text-red-600" />
              <span>Confirm Data Rollback</span>
            </div>

            <p className="text-xs text-slate-700 leading-relaxed">
              Are you sure you want to rollback batch <strong>{selectedBatch.id}</strong> ({selectedBatch.fileName})?
            </p>

            <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-900 space-y-1">
              <p className="font-bold">Immediate Spatial Impact:</p>
              <ul className="list-disc list-inside text-[11px] space-y-0.5 text-red-800">
                <li>Permanently deletes <strong>{selectedBatch.recordCount} assets</strong> linked to this upload.</li>
                <li>Removes their coordinate pins from the GIS map and spatial layers.</li>
                <li>Marks the batch record as <code>ROLLED_BACK</code> in the municipal audit log.</li>
              </ul>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => setIsConfirmOpen(false)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmRollback}
                className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-bold shadow-sm"
              >
                Yes, Rollback Batch Now
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
