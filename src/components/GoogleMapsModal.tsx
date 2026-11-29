import React, { useState } from 'react';
import {
  X,
  ExternalLink,
  Navigation,
  Layers,
  MapPin,
  Compass,
  Copy,
  Check
} from 'lucide-react';

interface GoogleMapsModalProps {
  isOpen: boolean;
  onClose: () => void;
  coordinates: [number, number];
  title?: string;
  subtitle?: string;
}

export const GoogleMapsIcon: React.FC<{ className?: string }> = ({ className = "w-4 h-4" }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M12 2C8.13 2 5 5.13 5 9C5 14.25 12 22 12 22C12 22 19 14.25 19 9C19 5.13 15.87 2 12 2Z" fill="#EA4335" />
    <path d="M12 2C10.5 2 9.1 2.5 8 3.3L12 9L16 3.3C14.9 2.5 13.5 2 12 2Z" fill="#4285F4" />
    <path d="M5 9C5 10.3 5.5 11.5 6.3 12.5L12 9L8 3.3C6.2 4.7 5 6.7 5 9Z" fill="#34A853" />
    <path d="M12 9L17.7 12.5C18.5 11.5 19 10.3 19 9C19 6.7 17.8 4.7 16 3.3L12 9Z" fill="#FBBC04" />
    <circle cx="12" cy="9" r="3" fill="white" />
    <circle cx="12" cy="9" r="1.8" fill="#1A73E8" />
  </svg>
);

export const GoogleMapsModal: React.FC<GoogleMapsModalProps> = ({
  isOpen,
  onClose,
  coordinates,
  title = "Municipal Coordinate Inspection",
  subtitle = "Raigarh Municipal Corporation (Ward 1–4)"
}) => {
  const [mapType, setMapType] = useState<'m' | 'k'>('m'); // 'm' for Roadmap, 'k' for Satellite
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const [lat, lng] = coordinates;
  const embedUrl = `https://maps.google.com/maps?q=${lat},${lng}&t=${mapType}&z=17&ie=UTF8&iwloc=&output=embed`;
  const googleMapsUrl = `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;
  const directionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;
  const streetViewUrl = `https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=${lat},${lng}`;

  const handleCopyCoords = () => {
    navigator.clipboard.writeText(`${lat.toFixed(6)}, ${lng.toFixed(6)}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/70 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white border border-slate-200 rounded-2xl shadow-2xl w-full max-w-4xl h-[90vh] max-h-[750px] flex flex-col overflow-hidden animate-slideUp">
        {/* Header Bar */}
        <div className="px-4 py-3 border-b border-slate-200 bg-white flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="p-1.5 rounded-xl bg-slate-50 border border-slate-200 shadow-xs shrink-0">
              <GoogleMapsIcon className="w-6 h-6" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-sm sm:text-base text-slate-900 truncate">
                  {title}
                </h3>
                <span className="hidden sm:inline-block bg-blue-50 text-blue-700 text-[10px] font-mono font-bold px-2 py-0.5 rounded border border-blue-200">
                  Google Maps Live View
                </span>
              </div>
              <div className="text-[11px] text-slate-500 flex items-center gap-2 mt-0.5 font-mono">
                <span>{subtitle}</span>
                <span>•</span>
                <span className="text-blue-700 font-bold">{lat.toFixed(5)}° N, {lng.toFixed(5)}° E</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {/* Map Type Switcher */}
            <div className="flex items-center bg-slate-100 p-0.5 rounded-lg border border-slate-200 text-xs">
              <button
                onClick={() => setMapType('m')}
                className={`px-2.5 py-1 rounded-md text-xs font-semibold transition ${
                  mapType === 'm'
                    ? 'bg-white text-blue-700 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Roadmap
              </button>
              <button
                onClick={() => setMapType('k')}
                className={`px-2.5 py-1 rounded-md text-xs font-semibold transition ${
                  mapType === 'k'
                    ? 'bg-white text-blue-700 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Satellite
              </button>
            </div>

            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition"
              title="Close Modal"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Embedded Google Maps Canvas */}
        <div className="flex-1 w-full relative bg-slate-100 overflow-hidden">
          <iframe
            title="Google Maps Live Frame"
            src={embedUrl}
            width="100%"
            height="100%"
            style={{ border: 0 }}
            allowFullScreen={false}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            className="w-full h-full"
          />

          {/* Floating Control Badge */}
          <div className="absolute top-3 left-3 bg-white/95 border border-slate-200 rounded-xl px-3 py-1.5 shadow-md backdrop-blur-md flex items-center gap-2 text-xs font-mono">
            <GoogleMapsIcon className="w-4 h-4" />
            <span className="font-bold text-slate-800">
              {mapType === 'm' ? 'Google Roads & Streets' : 'Google Satellite Imagery'}
            </span>
          </div>
        </div>

        {/* Footer Actions Strip */}
        <div className="p-3 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2.5 shrink-0 text-xs">
          <div className="flex items-center gap-2">
            <button
              onClick={handleCopyCoords}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-white hover:bg-slate-100 text-slate-700 font-semibold rounded-lg border border-slate-200 transition text-xs shadow-xs"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5 text-slate-500" />}
              <span>{copied ? 'Copied Coordinates!' : 'Copy Lat/Lng'}</span>
            </button>
          </div>

          <div className="flex items-center gap-2">
            <a
              href={directionsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition shadow-xs"
            >
              <Navigation className="w-3.5 h-3.5" />
              <span>Turn-by-Turn Directions</span>
            </a>

            <a
              href={streetViewUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-white font-semibold rounded-lg transition shadow-xs"
            >
              <Compass className="w-3.5 h-3.5 text-sky-400" />
              <span>360° Street View</span>
            </a>

            <a
              href={googleMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 px-3 py-1.5 bg-white hover:bg-slate-100 text-blue-700 font-semibold rounded-lg border border-blue-200 transition shadow-xs"
            >
              <ExternalLink className="w-3.5 h-3.5 text-blue-600" />
              <span>Open in Google Maps App</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};
