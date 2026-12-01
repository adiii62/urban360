import React, { useState, useEffect } from 'react';
import { useMunicipal } from '../context/MunicipalContext';
import { AssetCategory, AssetCondition, LandUseZone } from '../types';
import {
  X,
  MapPin,
  Compass,
  CheckCircle2,
  HardHat,
  Users,
  Navigation,
  FileCheck
} from 'lucide-react';

export const FieldSurveyModal: React.FC = () => {
  const {
    isFieldSurveyModalOpen,
    closeSurveyModal,
    surveyModalType,
    prefilledCoords,
    addAsset,
    addComplaint,
    role,
    wards,
    setActiveTab
  } = useMunicipal();

  const [formType, setFormType] = useState<'field_survey' | 'complaint'>(surveyModalType);
  const [wardId, setWardId] = useState<number>(1);
  const [category, setCategory] = useState<AssetCategory>('road');
  const [assetNameOrTitle, setAssetNameOrTitle] = useState('');
  const [description, setDescription] = useState('');
  const [condition, setCondition] = useState<AssetCondition>('critical');
  const [lat, setLat] = useState<string>('21.8974');
  const [lng, setLng] = useState<string>('83.3950');
  const [zone, setZone] = useState<LandUseZone>('Commercial');
  const [estCost, setEstCost] = useState<number>(120000);
  const [citizenName, setCitizenName] = useState('');
  const [phone, setPhone] = useState('');
  const [formError, setFormError] = useState('');
  const [urgency, setUrgency] = useState<'high' | 'medium' | 'low'>('high');
  const [isGettingGps, setIsGettingGps] = useState(false);

  useEffect(() => {
    setFormType(surveyModalType);
  }, [surveyModalType]);

  useEffect(() => {
    if (prefilledCoords) {
      setLat(prefilledCoords[0].toFixed(5));
      setLng(prefilledCoords[1].toFixed(5));
    }
  }, [prefilledCoords]);

  if (!isFieldSurveyModalOpen) return null;

  const handleUseCurrentLocation = () => {
    setIsGettingGps(true);
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setLat(pos.coords.latitude.toFixed(5));
          setLng(pos.coords.longitude.toFixed(5));
          setIsGettingGps(false);
        },
        () => {
          const demoLat = (21.8950 + Math.random() * 0.015).toFixed(5);
          const demoLng = (83.3900 + Math.random() * 0.018).toFixed(5);
          setLat(demoLat);
          setLng(demoLng);
          setIsGettingGps(false);
        },
        { timeout: 4000 }
      );
    } else {
      setIsGettingGps(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (formType === 'complaint') {
      if (!citizenName.trim()) {
        setFormError('Please enter your full name.');
        return;
      }
      const cleanedPhone = phone.replace(/\D/g, '');
      if (!/^[6-9]\d{9}$/.test(cleanedPhone)) {
        setFormError('Please enter a valid 10-digit Indian mobile number (starting with 6–9).');
        return;
      }
    }

    const latitude = parseFloat(lat);
    const longitude = parseFloat(lng);
    const wardObj = wards.find(w => w.id === wardId);
    const wardName = wardObj ? wardObj.name.split(':')[1]?.trim() || wardObj.name : `Ward ${wardId}`;

    if (formType === 'field_survey') {
      addAsset({
        name: assetNameOrTitle || `${category.toUpperCase()} Infrastructure Asset - Ward ${wardId}`,
        category,
        wardId,
        wardName,
        coordinates: [latitude, longitude],
        landUseZone: zone,
        condition,
        lastSurveyDate: new Date().toISOString().split('T')[0],
        inspectorName: role === 'field_engineer' ? 'Er. Field Engineer' : 'Er. Ramesh Verma (JE Civil)',
        estimatedRepairCost: Number(estCost),
        specifications: {
          "Recorded Condition": condition.toUpperCase(),
          "Logged Via": "Urban360 Mobile Field Audit Engine",
          "Verification Timestamp": new Date().toLocaleString('en-IN')
        },
        notes: description
      });
      setActiveTab('map');
    } else {
      const cleanedPhone = phone.replace(/\D/g, '');
      addComplaint({
        title: assetNameOrTitle || `Citizen Service Grievance (${category.toUpperCase()})`,
        description,
        category,
        wardId,
        wardName,
        citizenName: citizenName.trim(),
        phone: `+91 ${cleanedPhone}`,
        coordinates: [latitude, longitude],
        urgency
      });
      setActiveTab('complaints');
    }

    closeSurveyModal();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-xl shadow-2xl p-5 space-y-4 my-8 animate-scaleUp text-slate-800 bg-map-pattern">
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-slate-200 pb-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 border border-blue-200 flex items-center justify-center">
              <Compass className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-1.5">
                <span>{formType === 'field_survey' ? 'Mobile Field' : 'Citizen Service'}</span>
                <span className="text-blue-600">{formType === 'field_survey' ? 'Asset Audit' : 'Grievance'}</span>
              </h3>
              <p className="text-[11px] text-slate-500 font-medium">
                Geo-tagged submission automatically syncs to GIS Command Map
              </p>
            </div>
          </div>

          <button
            onClick={closeSurveyModal}
            className="text-slate-400 hover:text-slate-700 p-1 rounded-lg hover:bg-slate-100 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Type Selector */}
        <div className="grid grid-cols-2 gap-2 bg-slate-100 p-1 rounded-xl border border-slate-200">
          <button
            type="button"
            onClick={() => setFormType('field_survey')}
            className={`flex items-center justify-center gap-2 py-2 rounded-lg text-xs font-bold transition ${
              formType === 'field_survey'
                ? 'bg-blue-600 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <HardHat className="w-4 h-4" />
            <span>Field Asset Audit (JE / PWD)</span>
          </button>

          <button
            type="button"
            onClick={() => setFormType('complaint')}
            className={`flex items-center justify-center gap-2 py-2 rounded-lg text-xs font-bold transition ${
              formType === 'complaint'
                ? 'bg-blue-600 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Users className="w-4 h-4" />
            <span>Citizen Service Complaint</span>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5 text-xs">
          {/* Ward & Category */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-[11px] font-bold text-slate-700 block mb-1">
                Ward Selection *
              </label>
              <select
                value={wardId}
                onChange={e => setWardId(Number(e.target.value))}
                className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs text-slate-900 focus:border-blue-500 focus:bg-white"
              >
                {wards.map(w => (
                  <option key={w.id} value={w.id}>
                    {w.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-[11px] font-bold text-slate-700 block mb-1">
                Asset Category *
              </label>
              <select
                value={category}
                onChange={e => setCategory(e.target.value as AssetCategory)}
                className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs text-slate-900 focus:border-blue-500 focus:bg-white capitalize"
              >
                <option value="road">Roads & Pavement</option>
                <option value="drain">Stormwater Drains & Culverts</option>
                <option value="streetlight">Streetlights & High-Masts</option>
                <option value="park">Public Parks & Civic Spaces</option>
              </select>
            </div>
          </div>

          {/* Title / Name */}
          <div>
            <label className="text-[11px] font-bold text-slate-700 block mb-1">
              {formType === 'field_survey' ? 'Asset Name / Corridor Title *' : 'Grievance Subject *'}
            </label>
            <input
              type="text"
              required
              placeholder={formType === 'field_survey' ? 'e.g. Shaheed Bhagat Singh Marg Storm Drain' : 'e.g. Open manhole overflow during rains'}
              value={assetNameOrTitle}
              onChange={e => setAssetNameOrTitle(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs text-slate-900 focus:border-blue-500 focus:bg-white"
            />
          </div>

          {/* GPS Coordinates with Quick Pick / Current Location */}
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-slate-700 flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-blue-600" />
                GIS Geo-Tag Coordinates
              </span>
              <button
                type="button"
                onClick={handleUseCurrentLocation}
                disabled={isGettingGps}
                className="flex items-center gap-1 text-[11px] font-bold text-blue-600 hover:text-blue-800 transition"
              >
                <Navigation className={`w-3 h-3 ${isGettingGps ? 'animate-spin' : ''}`} />
                <span>{isGettingGps ? 'Detecting GPS...' : 'Use Current Location'}</span>
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-[10px] text-slate-500 font-medium">Latitude (°N)</label>
                <input
                  type="text"
                  required
                  value={lat}
                  onChange={e => setLat(e.target.value)}
                  className="w-full bg-white border border-slate-200 rounded p-1.5 text-xs text-slate-900 font-mono"
                />
              </div>
              <div>
                <label className="text-[10px] text-slate-500 font-medium">Longitude (°E)</label>
                <input
                  type="text"
                  required
                  value={lng}
                  onChange={e => setLng(e.target.value)}
                  className="w-full bg-white border border-slate-200 rounded p-1.5 text-xs text-slate-900 font-mono"
                />
              </div>
            </div>
          </div>

          {/* Specific fields based on type */}
          {formType === 'field_survey' ? (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="text-[11px] font-bold text-slate-700 block mb-1">
                  Condition Rating *
                </label>
                <select
                  value={condition}
                  onChange={e => setCondition(e.target.value as AssetCondition)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs text-slate-900 capitalize font-bold focus:bg-white"
                >
                  <option value="good" className="text-emerald-700 font-bold">Good (Healthy)</option>
                  <option value="fair" className="text-amber-700 font-bold">Fair (Needs Maintenance)</option>
                  <option value="critical" className="text-red-700 font-bold">Critical (Defect Gap)</option>
                </select>
              </div>

              <div>
                <label className="text-[11px] font-bold text-slate-700 block mb-1">
                  Land-Use Zone
                </label>
                <select
                  value={zone}
                  onChange={e => setZone(e.target.value as LandUseZone)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs text-slate-900 focus:bg-white"
                >
                  <option value="Commercial">Commercial</option>
                  <option value="Residential">Residential</option>
                  <option value="Industrial">Industrial</option>
                  <option value="Public Green">Public Green</option>
                </select>
              </div>

              <div>
                <label className="text-[11px] font-bold text-slate-700 block mb-1">
                  Est. Repair Cost (₹)
                </label>
                <input
                  type="number"
                  value={estCost}
                  onChange={e => setEstCost(Number(e.target.value))}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs text-blue-700 font-bold focus:bg-white"
                />
              </div>
            </div>
          ) : (
            /* Citizen Contact & Urgency Fields (No login required) */
            <div className="space-y-3">
              {formError && (
                <div className="p-2.5 rounded-lg bg-red-50 border border-red-200 text-red-700 text-xs font-semibold">
                  {formError}
                </div>
              )}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-bold text-slate-700 block mb-1">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g., Anil Agrawal"
                    value={citizenName}
                    onChange={e => setCitizenName(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs text-slate-900 focus:border-blue-500 focus:bg-white"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-bold text-slate-700 block mb-1">
                    Mobile Number (10 digits) *
                  </label>
                  <input
                    type="tel"
                    required
                    maxLength={10}
                    placeholder="e.g., 9876543210"
                    value={phone}
                    onChange={e => setPhone(e.target.value.replace(/\D/g, ''))}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs font-mono text-slate-900 focus:border-blue-500 focus:bg-white"
                  />
                </div>
              </div>
              <div>
                <label className="text-[11px] font-bold text-slate-700 block mb-1">
                  Urgency Level *
                </label>
                <select
                  value={urgency}
                  onChange={e => setUrgency(e.target.value as any)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs text-slate-900 capitalize font-bold focus:bg-white"
                >
                  <option value="high" className="text-red-700 font-bold">High (Safety Hazard / Immediate Attention)</option>
                  <option value="medium" className="text-amber-700 font-bold">Medium (Public Inconvenience)</option>
                  <option value="low" className="text-blue-700 font-bold">Low (Routine Maintenance)</option>
                </select>
              </div>
            </div>
          )}

          {/* Description */}
          <div>
            <label className="text-[11px] font-bold text-slate-700 block mb-1">
              Field Observations & Detailed Notes
            </label>
            <textarea
              rows={2}
              required
              placeholder="Detail the defect, approximate dimensions, or severity of hazard..."
              value={description}
              onChange={e => setDescription(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs text-slate-900 focus:border-blue-500 focus:bg-white"
            />
          </div>

          {/* Submit */}
          <div className="pt-2 border-t border-slate-200 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={closeSurveyModal}
              className="px-4 py-2 rounded-xl text-slate-500 hover:text-slate-800 text-xs font-bold"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-md shadow-blue-500/20 transition active:scale-95 flex items-center gap-1.5"
            >
              <FileCheck className="w-4 h-4 text-white" />
              <span>
                {formType === 'field_survey' ? 'Commit Field Audit to GIS' : 'Submit Grievance to ULB'}
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
