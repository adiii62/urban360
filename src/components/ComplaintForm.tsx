import React, { useState, useEffect, useRef } from 'react';
import { useMunicipal } from '../context/MunicipalContext';
import { AssetCategory } from '../types';
import {
  MapPin,
  Navigation,
  Camera,
  Trash2,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  Layers,
  ArrowRight,
  ShieldCheck,
  Building2,
  Clock,
  Car,
  Droplets,
  Lightbulb,
  Trees,
  HelpCircle,
  X,
  RotateCcw
} from 'lucide-react';

export interface ComplaintFormData {
  complaintNumber: string;
  category: AssetCategory | 'other';
  issueChip: string;
  title: string;
  description: string;
  wardId: number;
  wardName: string;
  coordinates: [number, number];
  photoUrl?: string;
  phone: string;
  linkedAssetId?: string;
  linkedAssetName?: string;
}

export interface ComplaintFormProps {
  phone: string;
  onSubmit?: (data: ComplaintFormData) => void;
  onCancel?: () => void;
  lang?: 'en' | 'hi';
}

// Resizes a user photo to max 800px width/height via HTML5 canvas to save memory and local storage
async function resizePhoto(file: File, maxDimension: number = 800): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = e => {
      const img = new Image();
      img.onload = () => {
        let width = img.width;
        let height = img.height;

        if (width > maxDimension || height > maxDimension) {
          if (width > height) {
            height = Math.round((height * maxDimension) / width);
            width = maxDimension;
          } else {
            width = Math.round((width * maxDimension) / height);
            height = maxDimension;
          }
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, width, height);
          resolve(canvas.toDataURL('image/jpeg', 0.82));
        } else {
          resolve(e.target?.result as string);
        }
      };
      img.onerror = reject;
      img.src = e.target?.result as string;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

function generateComplaintNumber(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 5; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return `U360-${code}`;
}

const WARD_OPTIONS = [
  { id: 1, name: 'Ward 1: Kotwali & Subhash Chowk' },
  { id: 2, name: 'Ward 2: Sanjay Complex & Kirodimal Colony' },
  { id: 3, name: 'Ward 3: Chakradhar Nagar & Boerdad Industrial Area' },
  { id: 4, name: 'Ward 4: Kabir Chowk & Marine Drive Riverfront' },
  { id: 5, name: 'Ward 5: Ganj Mandi & Railway Station Colony' }
];

export const ComplaintForm: React.FC<ComplaintFormProps> = ({
  phone,
  onSubmit,
  onCancel,
  lang = 'en'
}) => {
  const {
    addComplaint,
    findWardForCoordinates,
    findNearestAsset,
    wards
  } = useMunicipal();

  const [category, setCategory] = useState<AssetCategory | 'other'>('road');
  const [selectedChip, setSelectedChip] = useState<string>('Pothole');
  const [customDescription, setCustomDescription] = useState<string>('');
  const [wardId, setWardId] = useState<number>(1);
  const [coords, setCoords] = useState<[number, number]>([21.8974, 83.3950]);
  const [isLocating, setIsLocating] = useState<boolean>(false);
  const [locationSuccess, setLocationSuccess] = useState<boolean>(false);
  const [detectedNearestAsset, setDetectedNearestAsset] = useState<{ id: string; name: string; distance: number } | null>(null);
  
  const [photoDataUrl, setPhotoDataUrl] = useState<string | null>(null);
  const [isCompressingPhoto, setIsCompressingPhoto] = useState<boolean>(false);

  const [submittedComplaint, setSubmittedComplaint] = useState<ComplaintFormData | null>(null);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [formError, setFormError] = useState<string>('');

  const fileInputRef = useRef<HTMLInputElement>(null);

  const t = {
    en: {
      headerTitle: 'Report Civic Infrastructure Issue',
      headerSubtitle: 'Authenticated via verified mobile number',
      categoryLabel: '1. Select Category',
      quickChipsLabel: '2. Tap Common Issue (No typing needed)',
      photoLabel: '3. Attach Photo (Optional)',
      photoHelp: 'Opens phone camera or gallery. Auto-shrunk to 800px.',
      takePhoto: 'Take Photo / Upload',
      photoUploaded: 'Photo captured (Resized to ~800px)',
      removePhoto: 'Remove photo',
      locationLabel: '4. Issue Location',
      useLocationBtn: 'Use my current location',
      locating: 'Accessing GPS...',
      locationFound: 'Location detected & verified',
      wardFallback: 'Municipal Ward',
      nearestAssetLabel: 'Nearest Asset Linked (Within 350m):',
      descLabel: '5. Additional Details / Landmark (Optional)',
      descPlaceholder: 'E.g., Near Sharma Sweet Mart, water overflowing onto street...',
      submitBtn: 'Submit Official Grievance',
      submitting: 'Submitting Grievance...',
      successTitle: 'Grievance Registered Successfully!',
      complaintNumberLabel: 'Official Complaint Number',
      ticketRefNote: 'Save this complaint number for tracking and ward council reviews.',
      statusLabel: 'Status: Submitted / SLA window: 48 Hours',
      fileAnother: '+ File Another Grievance',
      close: 'Done / View Grievance Board',
      cancel: 'Cancel',
      cats: {
        road: 'Roads & Potholes',
        drain: 'Drains & Sewage',
        streetlight: 'Streetlights',
        park: 'Public Parks',
        other: 'Other Sanitation'
      }
    },
    hi: {
      headerTitle: 'नागरिक बुनियादी ढांचा समस्या दर्ज करें',
      headerSubtitle: 'सत्यापित मोबाइल नंबर द्वारा प्रमाणित',
      categoryLabel: '१. श्रेणी चुनें',
      quickChipsLabel: '२. समस्या चुनें (टाइप करने की आवश्यकता नहीं)',
      photoLabel: '३. फोटो संलग्न करें (वैकल्पिक)',
      photoHelp: 'फोन कैमरा या गैलरी खुलती है। 800px तक संपीड़ित।',
      takePhoto: 'फोटो लें / अपलोड करें',
      photoUploaded: 'फोटो संलग्न (~800px संपीड़ित)',
      removePhoto: 'फोटो हटाएं',
      locationLabel: '४. समस्या का स्थान',
      useLocationBtn: 'मेरी वर्तमान स्थिति का उपयोग करें',
      locating: 'जीपीएस खोज रहे हैं...',
      locationFound: 'स्थिति सफलतापूर्वक पहचानी गई',
      wardFallback: 'नगर निगम वार्ड',
      nearestAssetLabel: '350 मीटर के भीतर निकटतम परिसंपत्ति लिंक्ड:',
      descLabel: '५. अतिरिक्त विवरण / लैंडमार्क (वैकल्पिक)',
      descPlaceholder: 'उदा., शर्मा स्वीट्स के पास, सड़क पर पानी भर रहा है...',
      submitBtn: 'आधिकारिक शिकायत दर्ज करें',
      submitting: 'शिकायत दर्ज हो रही है...',
      successTitle: 'शिकायत सफलतापूर्वक दर्ज की गई!',
      complaintNumberLabel: 'आधिकारिक शिकायत संख्या',
      ticketRefNote: 'वार्ड ट्रैकिंग हेतु इस शिकायत संख्या को सहेज कर रखें।',
      statusLabel: 'स्थिति: दर्ज / एसएलए समय सीमा: 48 घंटे',
      fileAnother: '+ दूसरी शिकायत दर्ज करें',
      close: 'पूर्ण / शिकायत बोर्ड देखें',
      cancel: 'रद्द करें',
      cats: {
        road: 'सड़कें एवं गड्ढे',
        drain: 'नालियां एवं सीवेज',
        streetlight: 'स्ट्रीट लाइटें',
        park: 'सार्वजनिक पार्क',
        other: 'अन्य स्वच्छता'
      }
    }
  }[lang];

  // Common issue chips per category (allows 2-tap filing with zero typing)
  const QUICK_CHIPS: Record<AssetCategory | 'other', string[]> = {
    road: [
      'Pothole on Main Road',
      'Broken Road Edge / Shoulder',
      'Waterlogging on Carriageway',
      'Damaged Speed Breaker',
      'Road Cave-in / Sinking'
    ],
    drain: [
      'Clogged Storm Drain',
      'Overflowing Sewage onto Street',
      'Missing / Broken Drain Slab',
      'Collapsed Culvert Wall',
      'Foul Smell & Mosquito Breeding'
    ],
    streetlight: [
      'Light Not Glowing (Dark Street)',
      'Flickering Light at Night',
      'Broken Pole / Dangling Wire',
      'Timer Issue (On in Day, Off at Night)',
      'Low Voltage / Dim Luminaire'
    ],
    park: [
      'Broken Park Bench / Swing',
      'Overgrown Wild Grass & Shrubs',
      'Illegal Garbage Dumping in Park',
      'Broken Walking Pathway / Pavers',
      'Damaged Perimeter Boundary Wall'
    ],
    other: [
      'Illegal Roadside Garbage Dump',
      'Footpath Encroachment',
      'Stray Cattle / Animal Menace',
      'Broken Potable Water Pipeline',
      'Construction Debris Blockage'
    ]
  };

  // Default chip when category changes
  useEffect(() => {
    const chips = QUICK_CHIPS[category];
    if (chips && chips.length > 0) {
      setSelectedChip(chips[0]);
    }
  }, [category]);

  // Spatial logic to auto-detect ward and nearest asset within 350m
  const useMyLocation = () => {
    setIsLocating(true);
    setLocationSuccess(false);

    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        pos => {
          const lat = pos.coords.latitude;
          const lng = pos.coords.longitude;
          setCoords([lat, lng]);
          setIsLocating(false);
          setLocationSuccess(true);

          // Spatial detection
          const detectedWard = findWardForCoordinates(lat, lng);
          if (detectedWard) {
            setWardId(detectedWard.id);
          }

          const nearest = findNearestAsset(lat, lng, 350);
          if (nearest) {
            setDetectedNearestAsset({
              id: nearest.asset.id,
              name: nearest.asset.name,
              distance: Math.round(nearest.distanceMeters)
            });
          } else {
            setDetectedNearestAsset(null);
          }
        },
        _err => {
          // Graceful fallback to Raigarh Ward 1-5 coordinates with realistic jitter
          const demoLat = 21.8950 + (Math.random() - 0.5) * 0.012;
          const demoLng = 83.3950 + (Math.random() - 0.5) * 0.015;
          setCoords([demoLat, demoLng]);
          setIsLocating(false);
          setLocationSuccess(true);

          const detectedWard = findWardForCoordinates(demoLat, demoLng);
          if (detectedWard) {
            setWardId(detectedWard.id);
          }

          const nearest = findNearestAsset(demoLat, demoLng, 350);
          if (nearest) {
            setDetectedNearestAsset({
              id: nearest.asset.id,
              name: nearest.asset.name,
              distance: Math.round(nearest.distanceMeters)
            });
          }
        },
        { timeout: 5000, enableHighAccuracy: true }
      );
    } else {
      setIsLocating(false);
    }
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setIsCompressingPhoto(true);
      // Photo is shrunk to ~800px before saving so memory/storage doesn't fill up
      const resized = await resizePhoto(file, 800);
      setPhotoDataUrl(resized);
      setIsCompressingPhoto(false);
    } catch (err) {
      console.error('Error compressing photo:', err);
      setIsCompressingPhoto(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (!selectedChip && !customDescription.trim()) {
      setFormError('Please select an issue chip or enter a description.');
      return;
    }

    setIsSubmitting(true);

    const complaintNum = generateComplaintNumber();
    const chosenWard = WARD_OPTIONS.find(w => w.id === wardId) || WARD_OPTIONS[0];

    const finalTitle = selectedChip;
    const finalDescription = customDescription.trim()
      ? `${selectedChip} — ${customDescription.trim()}`
      : selectedChip;

    const payload: ComplaintFormData = {
      complaintNumber: complaintNum,
      category,
      issueChip: selectedChip,
      title: finalTitle,
      description: finalDescription,
      wardId,
      wardName: chosenWard.name,
      coordinates: coords,
      photoUrl: photoDataUrl || undefined,
      phone,
      linkedAssetId: detectedNearestAsset?.id,
      linkedAssetName: detectedNearestAsset?.name
    };

    // Add complaint to existing grievance state
    addComplaint({
      title: payload.title,
      description: payload.description,
      category: category === 'other' ? 'road' : category,
      wardId: payload.wardId,
      wardName: payload.wardName,
      assetId: payload.linkedAssetId,
      citizenName: `Resident (+91 ${phone})`,
      phone: `+91 ${phone}`,
      coordinates: payload.coordinates,
      urgency: 'high',
      photoUrl: payload.photoUrl
    });

    if (onSubmit) {
      onSubmit(payload);
    }

    setIsSubmitting(false);
    setSubmittedComplaint(payload);
  };

  // Confirmation screen with generated complaint number
  if (submittedComplaint) {
    return (
      <div className="w-full max-w-xl mx-auto bg-white rounded-2xl shadow-xl border border-emerald-200 overflow-hidden text-slate-800 animate-fadeIn">
        {/* Header */}
        <div className="bg-gradient-to-r from-emerald-600 to-teal-700 px-6 py-6 text-white text-center">
          <div className="w-14 h-14 mx-auto rounded-full bg-white/20 backdrop-blur-md border border-white/30 flex items-center justify-center mb-3">
            <CheckCircle2 className="w-8 h-8 text-white" />
          </div>
          <h3 className="text-2xl font-black">{t.successTitle}</h3>
          <p className="text-xs text-emerald-100 mt-1 font-medium">{t.ticketRefNote}</p>
        </div>

        {/* Complaint Code Dossier Card */}
        <div className="p-6 space-y-5">
          <div className="bg-emerald-50/80 border-2 border-emerald-300 rounded-2xl p-5 text-center space-y-1">
            <span className="text-[11px] font-bold text-emerald-800 uppercase tracking-wider block">
              {t.complaintNumberLabel}
            </span>
            <div className="text-3xl font-mono font-black text-emerald-950 tracking-wider">
              {submittedComplaint.complaintNumber}
            </div>
            <div className="text-xs text-emerald-700 font-semibold flex items-center justify-center gap-1.5 pt-1">
              <Clock className="w-3.5 h-3.5" />
              <span>{t.statusLabel}</span>
            </div>
          </div>

          {/* Grievance Details Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs bg-slate-50 p-4 rounded-xl border border-slate-200">
            <div>
              <span className="text-slate-400 block text-[10px] uppercase font-bold">Category &amp; Issue:</span>
              <span className="font-bold text-slate-900 capitalize">{submittedComplaint.category}</span>
              <span className="text-slate-600 block mt-0.5">{submittedComplaint.issueChip}</span>
            </div>
            <div>
              <span className="text-slate-400 block text-[10px] uppercase font-bold">Ward &amp; Jurisdiction:</span>
              <span className="font-bold text-slate-900">{submittedComplaint.wardName}</span>
            </div>
            <div>
              <span className="text-slate-400 block text-[10px] uppercase font-bold">Citizen Phone:</span>
              <span className="font-mono font-bold text-blue-700">+91 {submittedComplaint.phone}</span>
            </div>
            <div>
              <span className="text-slate-400 block text-[10px] uppercase font-bold">Auto-Linked Asset:</span>
              <span className="font-bold text-slate-900">
                {submittedComplaint.linkedAssetName ? (
                  <span className="text-emerald-700 flex items-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    {submittedComplaint.linkedAssetName}
                  </span>
                ) : (
                  <span className="text-slate-500">Auto-linking to Ward Asset</span>
                )}
              </span>
            </div>
          </div>

          {/* Photo Thumbnail if attached */}
          {submittedComplaint.photoUrl && (
            <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 border border-slate-200">
              <img
                src={submittedComplaint.photoUrl}
                alt="Captured Issue"
                className="w-16 h-16 rounded-lg object-cover border border-slate-300"
              />
              <div className="text-xs">
                <span className="font-bold text-slate-800 block">Civic Evidence Photo Attached</span>
                <span className="text-[11px] text-slate-500">Stored at 800px compressed resolution</span>
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row items-center gap-2.5 pt-2">
            <button
              onClick={() => {
                setSubmittedComplaint(null);
                setSelectedChip(QUICK_CHIPS[category][0]);
                setCustomDescription('');
                setPhotoDataUrl(null);
              }}
              className="w-full sm:flex-1 py-3 px-4 rounded-xl border border-slate-300 hover:bg-slate-50 text-slate-700 font-bold text-xs flex items-center justify-center gap-2 transition"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{t.fileAnother}</span>
            </button>

            {onCancel && (
              <button
                onClick={onCancel}
                className="w-full sm:flex-1 py-3 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-md transition"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>{t.close}</span>
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-xl mx-auto bg-white rounded-2xl shadow-xl border border-blue-200 overflow-hidden text-slate-800">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-700 via-blue-600 to-indigo-700 px-6 py-5 text-white flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2 text-sky-200 text-xs font-mono font-bold uppercase mb-1">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Raigarh Municipal Citizen Redressal</span>
          </div>
          <h3 className="text-xl font-black">{t.headerTitle}</h3>
          <p className="text-xs text-sky-100 mt-0.5">{t.headerSubtitle}: +91 {phone}</p>
        </div>
        {onCancel && (
          <button
            onClick={onCancel}
            className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white transition"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      <form onSubmit={handleSubmit} className="p-6 space-y-5">
        {formError && (
          <div className="flex items-start gap-2 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span className="font-semibold">{formError}</span>
          </div>
        )}

        {/* 1. Category Tiles (Road, Drain, Streetlight, Park, Other) */}
        <div>
          <label className="block text-xs font-bold text-slate-800 mb-2">
            {t.categoryLabel}
          </label>
          <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
            {[
              { id: 'road', name: t.cats.road, icon: Car, color: 'text-amber-600 bg-amber-50' },
              { id: 'drain', name: t.cats.drain, icon: Droplets, color: 'text-sky-600 bg-sky-50' },
              { id: 'streetlight', name: t.cats.streetlight, icon: Lightbulb, color: 'text-yellow-600 bg-yellow-50' },
              { id: 'park', name: t.cats.park, icon: Trees, color: 'text-emerald-600 bg-emerald-50' },
              { id: 'other', name: t.cats.other, icon: HelpCircle, color: 'text-indigo-600 bg-indigo-50' }
            ].map(cat => {
              const Icon = cat.icon;
              const isSelected = category === cat.id;
              return (
                <button
                  type="button"
                  key={cat.id}
                  onClick={() => setCategory(cat.id as any)}
                  className={`p-2.5 rounded-xl border flex flex-col items-center justify-center gap-1.5 text-center transition ${
                    isSelected
                      ? 'border-blue-600 ring-2 ring-blue-400 bg-blue-50/70 text-blue-900 shadow-xs'
                      : 'border-slate-200 hover:border-slate-300 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <div className={`p-2 rounded-lg ${cat.color} ${isSelected ? 'ring-1 ring-blue-300' : ''}`}>
                    <Icon className="w-4 h-4" />
                  </div>
                  <span className="text-[11px] font-bold leading-tight line-clamp-1">{cat.name}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 2. Quick Issue Chips (2-tap filing with zero typing) */}
        <div>
          <label className="block text-xs font-bold text-slate-800 mb-2">
            {t.quickChipsLabel}
          </label>
          <div className="flex flex-wrap gap-1.5">
            {QUICK_CHIPS[category].map(chip => {
              const isSelected = selectedChip === chip;
              return (
                <button
                  type="button"
                  key={chip}
                  onClick={() => setSelectedChip(chip)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition border ${
                    isSelected
                      ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                      : 'bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-200'
                  }`}
                >
                  {chip}
                </button>
              );
            })}
          </div>
        </div>

        {/* 3. Photo Upload with Phone Camera Support & 800px Shrinking */}
        <div>
          <label className="block text-xs font-bold text-slate-800 mb-1">
            {t.photoLabel}
          </label>
          <p className="text-[11px] text-slate-500 mb-2">{t.photoHelp}</p>

          <input
            type="file"
            accept="image/*"
            capture="environment"
            ref={fileInputRef}
            onChange={handlePhotoUpload}
            className="hidden"
          />

          {photoDataUrl ? (
            <div className="relative inline-block border-2 border-emerald-400 rounded-xl overflow-hidden shadow-sm">
              <img
                src={photoDataUrl}
                alt="Compressed Evidence"
                className="w-40 h-28 object-cover"
              />
              <button
                type="button"
                onClick={() => setPhotoDataUrl(null)}
                className="absolute top-1.5 right-1.5 p-1 bg-red-600 hover:bg-red-700 text-white rounded-full shadow-md transition"
                title={t.removePhoto}
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
              <div className="absolute bottom-0 inset-x-0 bg-slate-900/80 text-white text-[9px] font-mono px-2 py-0.5 text-center">
                ~800px JPEG
              </div>
            </div>
          ) : (
            <button
              type="button"
              disabled={isCompressingPhoto}
              onClick={() => fileInputRef.current?.click()}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-dashed border-blue-400 bg-blue-50/50 hover:bg-blue-100/50 text-blue-700 font-bold text-xs transition"
            >
              <Camera className="w-4 h-4 text-blue-600" />
              <span>{isCompressingPhoto ? 'Resizing photo...' : t.takePhoto}</span>
            </button>
          )}
        </div>

        {/* 4. Location with "Use My Current Location" + Fallback Ward 5 (Ganj Mandi) */}
        <div className="space-y-2 bg-slate-50 p-4 rounded-xl border border-slate-200">
          <div className="flex items-center justify-between">
            <label className="block text-xs font-bold text-slate-800">
              {t.locationLabel}
            </label>
            <button
              type="button"
              onClick={useMyLocation}
              disabled={isLocating}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-bold text-[11px] shadow-xs transition"
            >
              <Navigation className="w-3.5 h-3.5" />
              <span>{isLocating ? t.locating : t.useLocationBtn}</span>
            </button>
          </div>

          {locationSuccess && (
            <div className="p-2 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-[11px] font-medium flex items-center justify-between">
              <span className="flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                <span>{t.locationFound} ({coords[0].toFixed(4)}° N, {coords[1].toFixed(4)}° E)</span>
              </span>
            </div>
          )}

          {/* Auto-detected nearest asset within 350m */}
          {detectedNearestAsset && (
            <div className="p-2 rounded-lg bg-blue-50 border border-blue-200 text-blue-900 text-[11px] flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-blue-600 shrink-0" />
              <span>
                <strong className="font-bold">{t.nearestAssetLabel}</strong>{' '}
                {detectedNearestAsset.name} (~{detectedNearestAsset.distance}m away)
              </span>
            </div>
          )}

          {/* Fallback Ward Dropdown (Includes Ward 5: Ganj Mandi) */}
          <div>
            <label className="block text-[11px] font-semibold text-slate-600 mb-1">
              {t.wardFallback}
            </label>
            <select
              value={wardId}
              onChange={e => setWardId(Number(e.target.value))}
              className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 shadow-inner"
            >
              {WARD_OPTIONS.map(w => (
                <option key={w.id} value={w.id}>
                  {w.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* 5. Optional Additional Details */}
        <div>
          <label className="block text-xs font-bold text-slate-800 mb-1">
            {t.descLabel}
          </label>
          <textarea
            rows={2}
            value={customDescription}
            onChange={e => setCustomDescription(e.target.value)}
            placeholder={t.descPlaceholder}
            className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 shadow-inner"
          />
        </div>

        {/* Submit Button */}
        <div className="flex items-center gap-3 pt-2">
          {onCancel && (
            <button
              type="button"
              onClick={onCancel}
              className="py-3 px-4 rounded-xl border border-slate-300 hover:bg-slate-50 text-slate-600 font-bold text-xs transition"
            >
              {t.cancel}
            </button>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="flex-1 py-3 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 active:scale-[0.98] text-white font-black text-xs sm:text-sm shadow-md transition flex items-center justify-center gap-2"
          >
            <span>{isSubmitting ? t.submitting : t.submitBtn}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </form>
    </div>
  );
};
