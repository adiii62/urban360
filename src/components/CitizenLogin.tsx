import React, { useState } from 'react';
import { UserCheck, Smartphone, Sparkles, ArrowRight, X, ShieldCheck } from 'lucide-react';
import { useMunicipal } from '../context/MunicipalContext';

export interface CitizenLoginProps {
  onSuccess?: () => void;
  onCancel?: () => void;
}

const DUMMY_CITIZENS = [
  {
    fullName: 'Rajesh Sharma',
    phone: '9876543210',
    wardId: 1,
    wardName: 'Ward 1: Kotwali & Subhash Chowk'
  },
  {
    fullName: 'Vikas Dewangan',
    phone: '9827144521',
    wardId: 2,
    wardName: 'Ward 2: Sanjay Complex & Kirodimal Colony'
  },
  {
    fullName: 'Priya Sahu',
    phone: '9425288109',
    wardId: 1,
    wardName: 'Ward 1: Kotwali & Subhash Chowk'
  },
  {
    fullName: 'Kavita Sidar',
    phone: '9753122904',
    wardId: 3,
    wardName: 'Ward 3: Chakradhar Nagar & Boerdad Industrial Area'
  }
];

export const CitizenLogin: React.FC<CitizenLoginProps> = ({ onSuccess, onCancel }) => {
  const { signInCitizen, wards } = useMunicipal();
  const [customName, setCustomName] = useState('');
  const [customPhone, setCustomPhone] = useState('');
  const [customWardId, setCustomWardId] = useState<number>(1);

  const handleDummyCardClick = (c: typeof DUMMY_CITIZENS[0]) => {
    signInCitizen({
      fullName: c.fullName,
      phone: c.phone,
      wardId: c.wardId,
      wardName: c.wardName
    });
    if (onSuccess) onSuccess();
  };

  const handleCustomSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = customPhone.replace(/\D/g, '');
    const finalPhone = cleaned.length === 10 ? cleaned : '9876500001';
    const finalName = customName.trim() || 'Raigarh Citizen';
    const wardObj = wards.find(w => w.id === customWardId) || wards[0];

    signInCitizen({
      fullName: finalName,
      phone: finalPhone,
      wardId: customWardId,
      wardName: wardObj?.name || `Ward ${customWardId}`
    });
    if (onSuccess) onSuccess();
  };

  return (
    <div className="w-full max-w-lg mx-auto bg-white rounded-2xl shadow-2xl border border-blue-200 overflow-hidden text-slate-800">
      <div className="bg-gradient-to-r from-blue-700 via-blue-600 to-indigo-700 px-6 py-4 text-white flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2 text-sky-200 text-[11px] font-mono font-bold uppercase">
            <Sparkles className="w-3.5 h-3.5" />
            <span>1-Click Demo Citizen Access</span>
          </div>
          <h3 className="text-lg font-black mt-0.5">Select a Citizen Profile</h3>
        </div>
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white transition"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      <div className="p-5 space-y-5">
        {/* 1-Click Dummy Citizen Cards */}
        <div>
          <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-2">
            Instant 1-Click Dummy Profiles
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {DUMMY_CITIZENS.map(c => (
              <button
                key={c.phone}
                type="button"
                onClick={() => handleDummyCardClick(c)}
                className="p-3 rounded-xl border border-blue-200 bg-blue-50/50 hover:bg-blue-100/70 hover:border-blue-400 text-left transition group flex items-start gap-2.5"
              >
                <div className="w-8 h-8 rounded-lg bg-blue-600 text-white font-bold flex items-center justify-center text-xs shrink-0 group-hover:scale-105 transition">
                  {c.fullName.slice(0, 1)}
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-bold text-slate-900 truncate">{c.fullName}</div>
                  <div className="text-[11px] font-mono text-blue-700 font-semibold">+91 {c.phone}</div>
                  <div className="text-[10px] text-slate-500 truncate">{c.wardName}</div>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Quick Custom Dummy Entry */}
        <form onSubmit={handleCustomSubmit} className="pt-4 border-t border-slate-200 space-y-3">
          <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
            Or Quick Custom Dummy Entry (Optional)
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <input
              type="text"
              placeholder="Full Name (optional)"
              value={customName}
              onChange={e => setCustomName(e.target.value)}
              className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <input
              type="tel"
              maxLength={10}
              placeholder="10-digit Phone (optional)"
              value={customPhone}
              onChange={e => setCustomPhone(e.target.value.replace(/\D/g, ''))}
              className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs font-mono text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <select
            value={customWardId}
            onChange={e => setCustomWardId(Number(e.target.value))}
            className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs font-bold text-slate-800"
          >
            {wards.map(w => (
              <option key={w.id} value={w.id}>
                {w.name}
              </option>
            ))}
          </select>

          <button
            type="submit"
            className="w-full py-2.5 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-md transition flex items-center justify-center gap-2"
          >
            <UserCheck className="w-4 h-4" />
            <span>Continue as Citizen</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="flex items-center gap-2 text-[11px] text-slate-500 pt-1">
          <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>Self-contained MVP mode: no OTP or password verification required.</span>
        </div>
      </div>
    </div>
  );
};
