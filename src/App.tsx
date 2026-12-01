import React from 'react';
import { MunicipalProvider, useMunicipal } from './context/MunicipalContext';
import { Header } from './components/Header';
import { SidebarRail } from './components/SidebarRail';
import { GisMap } from './components/GisMap';
import { AssetDrawer } from './components/AssetDrawer';
import { AssetRegistryView } from './components/AssetRegistryView';
import { WorkOrdersView } from './components/WorkOrdersView';
import { CitizenPortalView } from './components/CitizenPortalView';
import { FieldSurveyView } from './components/FieldSurveyView';
import { ImpactDashboard } from './components/ImpactDashboard';
import { CommissionerApprovalQueue } from './components/CommissionerApprovalQueue';
import { ImportHistoryView } from './components/ImportHistoryView';
import { AdminSettingsView } from './components/AdminSettingsView';
import { FieldSurveyModal } from './components/FieldSurveyModal';
import { CitizenAuthModal } from './components/CitizenAuthModal';
import { CommandPalette } from './components/CommandPalette';
import { ImportRecordsModal } from './components/ImportRecordsModal';
import { ToastContainer } from './components/ToastContainer';

const MainLayout: React.FC = () => {
  const { activeTab } = useMunicipal();

  return (
    <div className="flex flex-col h-screen w-screen overflow-hidden bg-slate-900 font-sans text-slate-900">
      {/* 52px Top Operational Header */}
      <Header />

      {/* Main Workspace Split: Sidebar Rail on Left + Active Module on Right */}
      <div className="flex-1 flex overflow-hidden relative bg-slate-100">
        {/* Left Navigation Rail (64px collapsed / 220px expanded) */}
        <SidebarRail />

        {/* Primary Viewport Area */}
        <main className="flex-1 flex overflow-hidden relative">
          {activeTab === 'map' && (
            <div className="flex flex-col lg:flex-row w-full h-full overflow-hidden">
              {/* GIS Interactive Command Map */}
              <div className="flex-1 h-[55vh] lg:h-full relative border-b lg:border-b-0 lg:border-r border-slate-200">
                <GisMap />
              </div>

              {/* Inspector & Priority Drawer (400px) */}
              <AssetDrawer />
            </div>
          )}

          {activeTab === 'registry' && <AssetRegistryView />}

          {activeTab === 'work_orders' && <WorkOrdersView />}

          {activeTab === 'complaints' && <CitizenPortalView />}

          {activeTab === 'approvals' && <CommissionerApprovalQueue />}

          {activeTab === 'field_survey' && <FieldSurveyView />}

          {activeTab === 'analytics' && <ImpactDashboard />}

          {activeTab === 'import_history' && <ImportHistoryView />}

          {activeTab === 'settings' && <AdminSettingsView />}
        </main>
      </div>

      {/* Global Interactive Modals & Overlays */}
      <CommandPalette />
      <ImportRecordsModal />
      <FieldSurveyModal />
      <CitizenAuthModal />
      <ToastContainer />
    </div>
  );
};

export function App() {
  return (
    <MunicipalProvider>
      <MainLayout />
    </MunicipalProvider>
  );
}

export default App;
