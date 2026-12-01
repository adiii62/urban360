import React from 'react';
import { useMunicipal } from '../context/MunicipalContext';
import { CitizenLogin } from './CitizenLogin';

export const CitizenAuthModal: React.FC = () => {
  const { isCitizenAuthModalOpen, closeCitizenAuthModal, onCitizenAuthSuccess } = useMunicipal();

  if (!isCitizenAuthModalOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fadeIn">
      <CitizenLogin
        onCancel={closeCitizenAuthModal}
        onSuccess={() => {
          closeCitizenAuthModal();
          if (onCitizenAuthSuccess) onCitizenAuthSuccess();
        }}
      />
    </div>
  );
};
