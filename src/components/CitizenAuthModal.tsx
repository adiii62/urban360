import React, { useState } from 'react';
import { useMunicipal } from '../context/MunicipalContext';
import { Logo360 } from './Logo360';
import {
  X,
  Phone,
  Lock,
  User,
  MapPin,
  Eye,
  EyeOff,
  CheckCircle2,
  AlertCircle,
  ShieldCheck,
  Sparkles,
  ArrowRight
} from 'lucide-react';

export const CitizenAuthModal: React.FC = () => {
  const {
    isCitizenAuthModalOpen,
    closeCitizenAuthModal,
    citizenAuthMode,
    citizenAuthPrompt,
    signInCitizen,
    signUpCitizen,
    wards,
    setRole
  } = useMunicipal();

  const [mode, setMode] = useState<'signin' | 'signup'>(citizenAuthMode);
  
  // Sign In state
  const [signInPhone, setSignInPhone] = useState('');
  const [signInPassword, setSignInPassword] = useState('');
  const [signInError, setSignInError] = useState('');
  const [showSignInPassword, setShowSignInPassword] = useState(false);

  // Sign Up state
  const [fullName, setFullName] = useState('');
  const [signUpPhone, setSignUpPhone] = useState('');
  const [wardId, setWardId] = useState<number>(1);
  const [address, setAddress] = useState('');
  const [signUpPassword, setSignUpPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [signUpError, setSignUpError] = useState('');
  const [showSignUpPassword, setShowSignUpPassword] = useState(false);

  if (!isCitizenAuthModalOpen) return null;

  const handleSignIn = (e: React.FormEvent) => {
    e.preventDefault();
    setSignInError('');
    const res = signInCitizen(signInPhone, signInPassword);
    if (!res.success) {
      setSignInError(res.message || 'Sign in failed.');
    } else {
      // Ensure role is citizen
      setRole('citizen');
    }
  };

  const handleQuickDemoLogin = (phone: string, pass: string) => {
    setSignInPhone(phone);
    setSignInPassword(pass);
    setSignInError('');
    const res = signInCitizen(phone, pass);
    if (res.success) {
      setRole('citizen');
    }
  };

  const handleSignUp = (e: React.FormEvent) => {
    e.preventDefault();
    setSignUpError('');
    if (signUpPassword !== confirmPassword) {
      setSignUpError('Passwords do not match. Please re-enter.');
      return;
    }
    const res = signUpCitizen({
      fullName,
      phone: signUpPhone,
      password: signUpPassword,
      wardId,
      address
    });
    if (!res.success) {
      setSignUpError(res.message || 'Registration failed.');
    } else {
      setRole('citizen');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fadeIn">
      <div className="relative w-full max-w-lg bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[92vh] bg-map-pattern">
        {/* Header with Dark Blue & Light Blue branding */}
        <div className="bg-gradient-to-r from-blue-900 via-blue-800 to-sky-700 px-6 py-4 text-white flex items-center justify-between shadow-md">
          <div className="flex items-center gap-3">
            <Logo360 className="w-10 h-10 shadow-md" />
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-white tracking-tight">Citizen Verification Portal</h3>
                <span className="bg-white/20 text-white text-[10px] font-extrabold px-1.5 py-0.2 rounded uppercase">
                  ULB Auth
                </span>
              </div>
              <p className="text-[11px] text-blue-100">
                Raigarh Municipal Corporation • Seva Innovation Challenge
              </p>
            </div>
          </div>
          <button
            onClick={closeCitizenAuthModal}
            className="p-1.5 rounded-lg text-blue-200 hover:text-white hover:bg-white/10 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Prompt notification banner if opened from an intercepted action */}
        {citizenAuthPrompt && (
          <div className="bg-blue-50 border-b border-blue-200 px-5 py-2.5 flex items-center gap-2.5 text-xs text-blue-900">
            <ShieldCheck className="w-4 h-4 text-blue-600 shrink-0" />
            <span className="font-semibold">{citizenAuthPrompt}</span>
          </div>
        )}

        {/* Tab Switcher: Sign In vs Sign Up */}
        <div className="flex border-b border-slate-200 bg-slate-50/80 p-1">
          <button
            type="button"
            onClick={() => {
              setMode('signin');
              setSignInError('');
            }}
            className={`flex-1 py-2.5 text-xs font-bold rounded-xl transition flex items-center justify-center gap-2 ${
              mode === 'signin'
                ? 'bg-white text-blue-700 shadow-sm border border-slate-200/80'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Lock className="w-3.5 h-3.5" />
            <span>Citizen Sign In (Phone & Password)</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('signup');
              setSignUpError('');
            }}
            className={`flex-1 py-2.5 text-xs font-bold rounded-xl transition flex items-center justify-center gap-2 ${
              mode === 'signup'
                ? 'bg-white text-blue-700 shadow-sm border border-slate-200/80'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <User className="w-3.5 h-3.5" />
            <span>New Citizen Registration</span>
          </button>
        </div>

        {/* Form Body */}
        <div className="p-6 overflow-y-auto space-y-4">
          {mode === 'signin' ? (
            /* Sign In Form */
            <form onSubmit={handleSignIn} className="space-y-4">
              {signInError && (
                <div className="p-3 bg-red-50 border border-red-200 rounded-xl flex items-center gap-2 text-xs text-red-700 animate-shake">
                  <AlertCircle className="w-4 h-4 shrink-0 text-red-600" />
                  <span>{signInError}</span>
                </div>
              )}

              {/* Phone Input */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Registered Mobile Phone Number <span className="text-red-500">*</span>
                </label>
                <div className="relative flex rounded-xl border border-slate-300 shadow-xs focus-within:border-blue-600 focus-within:ring-2 focus-within:ring-blue-100 bg-white">
                  <span className="inline-flex items-center px-3 rounded-l-xl bg-slate-100 border-r border-slate-300 text-xs font-bold text-slate-700">
                    +91
                  </span>
                  <input
                    type="tel"
                    required
                    maxLength={10}
                    value={signInPhone}
                    onChange={(e) => setSignInPhone(e.target.value.replace(/\D/g, ''))}
                    placeholder="9876543210"
                    className="flex-1 px-3 py-2 text-xs text-slate-900 rounded-r-xl focus:outline-none font-mono"
                  />
                  <div className="absolute right-3 top-2.5 text-slate-400">
                    <Phone className="w-4 h-4" />
                  </div>
                </div>
                <p className="text-[10px] text-slate-500 mt-1">Enter your 10-digit Indian mobile number</p>
              </div>

              {/* Password Input */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Password <span className="text-red-500">*</span>
                </label>
                <div className="relative rounded-xl border border-slate-300 shadow-xs focus-within:border-blue-600 focus-within:ring-2 focus-within:ring-blue-100 bg-white">
                  <input
                    type={showSignInPassword ? 'text' : 'password'}
                    required
                    value={signInPassword}
                    onChange={(e) => setSignInPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="w-full px-3 py-2 pr-10 text-xs text-slate-900 rounded-xl focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowSignInPassword(!showSignInPassword)}
                    className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600"
                  >
                    {showSignInPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Primary Submit Button */}
              <button
                type="submit"
                className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-blue-700 to-sky-600 hover:from-blue-800 hover:to-sky-700 text-white font-bold text-xs shadow-md transition flex items-center justify-center gap-2 active:scale-98"
              >
                <span>Sign In & Continue to Grievance Portal</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              {/* Quick Demo Citizen Login for Evaluators */}
              <div className="pt-2 border-t border-slate-200">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500 flex items-center gap-1">
                    <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                    Instant Demo Accounts (1-Click Login):
                  </span>
                </div>
                <div className="space-y-1.5">
                  <button
                    type="button"
                    onClick={() => handleQuickDemoLogin('9876543210', 'password123')}
                    className="w-full text-left p-2 rounded-xl bg-blue-50/70 hover:bg-blue-100 border border-blue-200 text-xs text-slate-800 flex items-center justify-between transition group"
                  >
                    <div>
                      <span className="font-bold text-blue-900 group-hover:text-blue-700">Rajesh Sharma</span>
                      <span className="text-[10px] text-slate-600 ml-1.5">(Ward 1: Kotwali)</span>
                    </div>
                    <span className="text-[10px] font-mono bg-white px-2 py-0.5 rounded border border-blue-200 font-bold text-blue-700">
                      9876543210 / password123
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleQuickDemoLogin('9827144521', 'password123')}
                    className="w-full text-left p-2 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-xs text-slate-800 flex items-center justify-between transition group"
                  >
                    <div>
                      <span className="font-bold text-slate-900 group-hover:text-blue-700">Vikas Dewangan</span>
                      <span className="text-[10px] text-slate-600 ml-1.5">(Ward 2: Sanjay Complex)</span>
                    </div>
                    <span className="text-[10px] font-mono bg-white px-2 py-0.5 rounded border border-slate-300 font-bold text-slate-700">
                      9827144521 / password123
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleQuickDemoLogin('9425288109', 'password123')}
                    className="w-full text-left p-2 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-xs text-slate-800 flex items-center justify-between transition group"
                  >
                    <div>
                      <span className="font-bold text-slate-900 group-hover:text-blue-700">Priya Sahu</span>
                      <span className="text-[10px] text-slate-600 ml-1.5">(Ward 1: Subhash Chowk)</span>
                    </div>
                    <span className="text-[10px] font-mono bg-white px-2 py-0.5 rounded border border-slate-300 font-bold text-slate-700">
                      9425288109 / password123
                    </span>
                  </button>
                </div>
              </div>
            </form>
          ) : (
            /* Sign Up (Registration) Form */
            <form onSubmit={handleSignUp} className="space-y-3.5">
              {signUpError && (
                <div className="p-3 bg-red-50 border border-red-200 rounded-xl flex items-center gap-2 text-xs text-red-700 animate-shake">
                  <AlertCircle className="w-4 h-4 shrink-0 text-red-600" />
                  <span>{signUpError}</span>
                </div>
              )}

              {/* Full Legal Name */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Full Citizen Name <span className="text-red-500">*</span>
                </label>
                <div className="relative rounded-xl border border-slate-300 shadow-xs focus-within:border-blue-600 focus-within:ring-2 focus-within:ring-blue-100 bg-white">
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g. Ramesh Chandra Agrawal"
                    className="w-full px-3 py-2 pr-10 text-xs text-slate-900 rounded-xl focus:outline-none"
                  />
                  <div className="absolute right-3 top-2.5 text-slate-400">
                    <User className="w-4 h-4" />
                  </div>
                </div>
              </div>

              {/* Mobile Phone Number */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Mobile Phone Number <span className="text-red-500">*</span>
                </label>
                <div className="relative flex rounded-xl border border-slate-300 shadow-xs focus-within:border-blue-600 focus-within:ring-2 focus-within:ring-blue-100 bg-white">
                  <span className="inline-flex items-center px-3 rounded-l-xl bg-slate-100 border-r border-slate-300 text-xs font-bold text-slate-700">
                    +91
                  </span>
                  <input
                    type="tel"
                    required
                    maxLength={10}
                    value={signUpPhone}
                    onChange={(e) => setSignUpPhone(e.target.value.replace(/\D/g, ''))}
                    placeholder="98XXXXXXXX"
                    className="flex-1 px-3 py-2 text-xs text-slate-900 rounded-r-xl focus:outline-none font-mono"
                  />
                  <div className="absolute right-3 top-2.5 text-slate-400">
                    <Phone className="w-4 h-4" />
                  </div>
                </div>
              </div>

              {/* Resident Ward */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Resident Ward (Raigarh ULB) <span className="text-red-500">*</span>
                </label>
                <div className="relative rounded-xl border border-slate-300 shadow-xs focus-within:border-blue-600 focus-within:ring-2 focus-within:ring-blue-100 bg-white">
                  <select
                    value={wardId}
                    onChange={(e) => setWardId(Number(e.target.value))}
                    className="w-full px-3 py-2 text-xs text-slate-900 rounded-xl focus:outline-none bg-transparent"
                  >
                    {wards.map((w) => (
                      <option key={w.id} value={w.id}>
                        {w.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Residential Colony / Street */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Residential Colony / Street Address
                </label>
                <div className="relative rounded-xl border border-slate-300 shadow-xs focus-within:border-blue-600 focus-within:ring-2 focus-within:ring-blue-100 bg-white">
                  <input
                    type="text"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="e.g. House 42, Ganj Para Road"
                    className="w-full px-3 py-2 pr-10 text-xs text-slate-900 rounded-xl focus:outline-none"
                  />
                  <div className="absolute right-3 top-2.5 text-slate-400">
                    <MapPin className="w-4 h-4" />
                  </div>
                </div>
              </div>

              {/* Password & Confirm Password */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Create Password <span className="text-red-500">*</span>
                  </label>
                  <div className="relative rounded-xl border border-slate-300 shadow-xs focus-within:border-blue-600 focus-within:ring-2 focus-within:ring-blue-100 bg-white">
                    <input
                      type={showSignUpPassword ? 'text' : 'password'}
                      required
                      minLength={4}
                      value={signUpPassword}
                      onChange={(e) => setSignUpPassword(e.target.value)}
                      placeholder="Min 4 chars"
                      className="w-full px-3 py-2 text-xs text-slate-900 rounded-xl focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Confirm Password <span className="text-red-500">*</span>
                  </label>
                  <div className="relative rounded-xl border border-slate-300 shadow-xs focus-within:border-blue-600 focus-within:ring-2 focus-within:ring-blue-100 bg-white">
                    <input
                      type={showSignUpPassword ? 'text' : 'password'}
                      required
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Re-enter password"
                      className="w-full px-3 py-2 text-xs text-slate-900 rounded-xl focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="showPassSignUp"
                  checked={showSignUpPassword}
                  onChange={(e) => setShowSignUpPassword(e.target.checked)}
                  className="rounded text-blue-600 focus:ring-blue-500 w-3.5 h-3.5"
                />
                <label htmlFor="showPassSignUp" className="text-xs text-slate-600 cursor-pointer">
                  Show passwords
                </label>
              </div>

              {/* Submit Registration */}
              <button
                type="submit"
                className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-blue-700 to-sky-600 hover:from-blue-800 hover:to-sky-700 text-white font-bold text-xs shadow-md transition flex items-center justify-center gap-2 active:scale-98"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Complete Registration & Sign In</span>
              </button>
            </form>
          )}

          {/* Privacy & ULB Guarantee note */}
          <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-3 text-[11px] text-slate-500 flex items-start gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
            <p>
              Your phone number is authenticated under the Seva Innovation Challenge 2026 civic grievance redressal guidelines to eliminate ghost tickets and guarantee SLA compliance.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
