import React, { useState } from 'react';
import {
  Phone,
  ShieldCheck,
  ArrowRight,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  Lock,
  Smartphone,
  Sparkles
} from 'lucide-react';

export interface CitizenLoginProps {
  onLogin: (phone: string) => void;
  lang?: 'en' | 'hi';
  onCancel?: () => void;
}

export const CitizenLogin: React.FC<CitizenLoginProps> = ({
  onLogin,
  lang = 'en',
  onCancel
}) => {
  const [step, setStep] = useState<'phone' | 'otp'>('phone');
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);

  // NOTE: The OTP is a demo value (123456). Before a real pilot, replace it with
  // an SMS OTP service (Firebase Auth, MSG91 or Twilio), because a hardcoded OTP
  // is not real verification.
  const DEMO_OTP = '123456';

  const t = {
    en: {
      title: 'Citizen Mobile Verification',
      subtitle: 'Authenticate with your mobile number to file and track civic grievances',
      phoneLabel: 'Mobile Phone Number',
      phonePlaceholder: '10-digit mobile number (e.g. 9876543210)',
      phoneHint: 'Valid Indian numbers start with 6, 7, 8, or 9',
      sendOtp: 'Send Verification OTP',
      sendingOtp: 'Sending OTP...',
      otpLabel: 'Enter 6-digit OTP',
      otpPlaceholder: 'Enter 123456',
      otpHint: 'Demo OTP: 123456 (Replace with SMS service before pilot)',
      verifyOtp: 'Verify & Continue',
      verifying: 'Verifying...',
      resendOtp: 'Resend OTP',
      changePhone: 'Change mobile number',
      phoneError: 'Please enter a valid 10-digit Indian mobile number (e.g. 9827123456).',
      otpError: 'Invalid OTP. Please enter the demo code 123456.',
      quickTest: '1-Click Demo Number',
      cancel: 'Cancel',
      secureNote: 'Urban360 encrypts citizen phone numbers and links them to authenticated municipal grievances.'
    },
    hi: {
      title: 'नागरिक मोबाइल प्रमाणीकरण',
      subtitle: 'नागरिक शिकायतों को दर्ज और ट्रैक करने हेतु अपने मोबाइल नंबर से सत्यापन करें',
      phoneLabel: 'मोबाइल फोन नंबर',
      phonePlaceholder: '10 अंकों का मोबाइल नंबर (उदा. 9876543210)',
      phoneHint: 'वैध भारतीय नंबर 6, 7, 8 या 9 से प्रारंभ होते हैं',
      sendOtp: 'सत्यापन ओटीपी भेजें',
      sendingOtp: 'ओटीपी भेजा जा रहा है...',
      otpLabel: '6 अंकों का ओटीपी दर्ज करें',
      otpPlaceholder: '123456 दर्ज करें',
      otpHint: 'डेमो ओटीपी: 123456 (पायलट से पूर्व एसएमएस सेवा जोड़ें)',
      verifyOtp: 'सत्यापित करें और आगे बढ़ें',
      verifying: 'सत्यापित हो रहा है...',
      resendOtp: 'ओटीपी पुनः भेजें',
      changePhone: 'मोबाइल नंबर बदलें',
      phoneError: 'कृपया 10 अंकों का वैध भारतीय मोबाइल नंबर दर्ज करें (उदा. 9827123456)।',
      otpError: 'अमान्य ओटीपी। कृपया डेमो कोड 123456 दर्ज करें।',
      quickTest: '1-क्लिक डेमो नंबर',
      cancel: 'रद्द करें',
      secureNote: 'अर्बन360 नागरिक मोबाइल नंबरों को एन्क्रिप्ट कर सत्यापित शिकायतों से जोड़ता है।'
    }
  }[lang];

  const validateIndianPhone = (raw: string): boolean => {
    const cleaned = raw.replace(/\D/g, '');
    return /^[6-9]\d{9}$/.test(cleaned);
  };

  const handleSendOtp = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setError('');

    const cleaned = phone.replace(/\D/g, '');
    if (!validateIndianPhone(cleaned)) {
      setError(t.phoneError);
      return;
    }

    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      setStep('otp');
      setResendCooldown(30);
      const timer = setInterval(() => {
        setResendCooldown(prev => {
          if (prev <= 1) {
            clearInterval(timer);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }, 600);
  };

  const handleVerifyOtp = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const cleanedOtp = otp.trim();
    if (cleanedOtp !== DEMO_OTP) {
      setError(t.otpError);
      return;
    }

    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      const cleaned = phone.replace(/\D/g, '');
      onLogin(cleaned);
    }, 400);
  };

  const handleQuickDemoFill = () => {
    setPhone('9876543210');
    setError('');
  };

  return (
    <div className="w-full max-w-md mx-auto bg-white rounded-2xl shadow-xl border border-blue-200 overflow-hidden text-slate-800">
      {/* Blue Top Header */}
      <div className="bg-gradient-to-r from-blue-700 via-blue-600 to-indigo-700 px-6 py-5 text-white relative">
        <div className="flex items-center gap-2.5 mb-1.5">
          <div className="p-1.5 rounded-lg bg-white/20 backdrop-blur-md border border-white/30 text-white">
            <Smartphone className="w-4 h-4 text-sky-200" />
          </div>
          <span className="text-[11px] font-mono font-bold tracking-wider uppercase text-sky-200">
            Urban360 Citizen Auth
          </span>
        </div>
        <h3 className="text-xl font-black tracking-tight text-white">{t.title}</h3>
        <p className="text-xs text-sky-100 mt-1 leading-relaxed font-medium">{t.subtitle}</p>
      </div>

      {/* Form Body */}
      <div className="p-6 space-y-5">
        {error && (
          <div className="flex items-start gap-2.5 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs animate-shake">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-600" />
            <div className="flex-1 font-medium">{error}</div>
          </div>
        )}

        {step === 'phone' ? (
          <form onSubmit={handleSendOtp} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                {t.phoneLabel} <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <div className="absolute left-3 top-1/2 -translate-y-1/2 flex items-center gap-1 text-slate-500 font-mono text-xs font-bold pointer-events-none">
                  <span>🇮🇳 +91</span>
                </div>
                <input
                  type="tel"
                  maxLength={10}
                  value={phone}
                  onChange={e => {
                    const val = e.target.value.replace(/\D/g, '');
                    setPhone(val);
                    if (error) setError('');
                  }}
                  placeholder={t.phonePlaceholder}
                  className="w-full pl-20 pr-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm font-mono font-bold text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition shadow-inner"
                  autoFocus
                />
              </div>
              <p className="text-[11px] text-slate-500 mt-1 font-medium">{t.phoneHint}</p>
            </div>

            <div className="flex items-center justify-between text-xs">
              <button
                type="button"
                onClick={handleQuickDemoFill}
                className="inline-flex items-center gap-1.5 text-blue-700 hover:text-blue-900 font-semibold hover:underline"
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                <span>{t.quickTest} (9876543210)</span>
              </button>
            </div>

            <button
              type="submit"
              disabled={isSubmitting || phone.length < 10}
              className={`w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl font-bold text-xs sm:text-sm text-white shadow-md transition ${
                isSubmitting || phone.length < 10
                  ? 'bg-blue-300 cursor-not-allowed'
                  : 'bg-blue-600 hover:bg-blue-700 active:scale-[0.98]'
              }`}
            >
              <span>{isSubmitting ? t.sendingOtp : t.sendOtp}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        ) : (
          <form onSubmit={handleVerifyOtp} className="space-y-4">
            <div className="p-3 rounded-xl bg-blue-50/80 border border-blue-200 flex items-center justify-between text-xs">
              <div>
                <span className="text-slate-500 block text-[10px]">{t.phoneLabel}:</span>
                <span className="font-mono font-bold text-slate-900">+91 {phone}</span>
              </div>
              <button
                type="button"
                onClick={() => {
                  setStep('phone');
                  setOtp('');
                  setError('');
                }}
                className="text-blue-700 hover:underline font-bold text-[11px]"
              >
                {t.changePhone}
              </button>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                {t.otpLabel} <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                maxLength={6}
                value={otp}
                onChange={e => {
                  const val = e.target.value.replace(/\D/g, '');
                  setOtp(val);
                  if (error) setError('');
                }}
                placeholder={t.otpPlaceholder}
                className="w-full px-4 py-2.5 text-center tracking-[0.5em] bg-slate-50 border border-slate-300 rounded-xl text-lg font-mono font-black text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition shadow-inner"
                autoFocus
              />
              <div className="flex items-center justify-between mt-1 text-[11px]">
                <span className="text-blue-700 font-mono font-bold">{t.otpHint}</span>
                {resendCooldown > 0 ? (
                  <span className="text-slate-400 font-mono">{resendCooldown}s</span>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleSendOtp()}
                    className="text-blue-700 hover:underline font-semibold"
                  >
                    {t.resendOtp}
                  </button>
                )}
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting || otp.length < 6}
              className={`w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl font-bold text-xs sm:text-sm text-white shadow-md transition ${
                isSubmitting || otp.length < 6
                  ? 'bg-blue-300 cursor-not-allowed'
                  : 'bg-emerald-600 hover:bg-emerald-700 active:scale-[0.98]'
              }`}
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>{isSubmitting ? t.verifying : t.verifyOtp}</span>
            </button>
          </form>
        )}

        {/* Footer Security Note */}
        <div className="pt-2 border-t border-slate-100 flex items-start gap-2 text-[11px] text-slate-500">
          <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
          <p className="leading-snug">{t.secureNote}</p>
        </div>

        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="w-full py-2 text-center text-xs font-semibold text-slate-500 hover:text-slate-800 transition"
          >
            {t.cancel}
          </button>
        )}
      </div>
    </div>
  );
};
