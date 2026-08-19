import React, { useState } from 'react';
import { SchoolProvider, useSchool } from './context/SchoolContext';
import { ToastContainer } from './components/common/ToastContainer';
import { LoginView } from './components/auth/LoginView';
import { Navbar } from './components/layout/Navbar';
import { Sidebar, NavTab } from './components/layout/Sidebar';
import { DashboardView } from './components/dashboard/DashboardView';
import { PeopleView } from './components/people/PeopleView';
import { AcademicsView } from './components/academics/AcademicsView';
import { FinanceView } from './components/finance/FinanceView';
import { AttendanceView } from './components/attendance/AttendanceView';
import { TimetableView } from './components/timetable/TimetableView';
import { AdmissionsView } from './components/admissions/AdmissionsView';
import { CommunicationsView } from './components/communications/CommunicationsView';
import { MaterialsView } from './components/materials/MaterialsView';
import { SettingsView } from './components/settings/SettingsView';
import { AiToolsModal } from './components/ai/AiToolsModal';

const MainLayout: React.FC = () => {
  const { currentUser, toasts, removeToast } = useSchool();
  const [activeTab, setActiveTab] = useState<NavTab>('dashboard');
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [showAiModal, setShowAiModal] = useState<boolean>(false);

  if (!currentUser) {
    return (
      <>
        <LoginView />
        <ToastContainer toasts={toasts} onCloseToast={removeToast} />
      </>
    );
  }

  return (
    <div id="smartschool-app" className="min-h-screen bg-slate-100/70 text-slate-800 flex flex-col font-sans antialiased selection:bg-indigo-500 selection:text-white">
      {/* Top Navigation */}
      <Navbar
        onOpenAiTools={() => setShowAiModal(true)}
        searchTerm={searchTerm}
        setSearchTerm={setSearchTerm}
      />

      {/* Main App Body */}
      <div className="flex-1 flex max-w-7xl w-full mx-auto">
        {/* Sidebar */}
        <Sidebar
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          onOpenAiTools={() => setShowAiModal(true)}
        />

        {/* Content Viewport */}
        <main id="main-content-viewport" className="flex-1 p-4 sm:p-6 lg:p-8 min-w-0 overflow-y-auto max-w-full">
          {activeTab === 'dashboard' && (
            <DashboardView
              onNavigate={(tab) => setActiveTab(tab)}
              onOpenAiTools={() => setShowAiModal(true)}
            />
          )}

          {activeTab === 'people' && (
            <PeopleView searchTerm={searchTerm} />
          )}

          {activeTab === 'academics' && (
            <AcademicsView />
          )}

          {activeTab === 'finance' && (
            <FinanceView searchTerm={searchTerm} />
          )}

          {activeTab === 'attendance' && (
            <AttendanceView />
          )}

          {activeTab === 'timetable' && (
            <TimetableView />
          )}

          {activeTab === 'materials' && (
            <MaterialsView />
          )}

          {activeTab === 'admissions' && (
            <AdmissionsView />
          )}

          {activeTab === 'communications' && (
            <CommunicationsView />
          )}

          {activeTab === 'settings' && (
            <SettingsView />
          )}
        </main>
      </div>

      {/* AI Smart Co-Pilot Modal */}
      <AiToolsModal
        isOpen={showAiModal}
        onClose={() => setShowAiModal(false)}
      />

      {/* Toast Notification Container */}
      <ToastContainer toasts={toasts} onCloseToast={removeToast} />
    </div>
  );
};

export default function App() {
  return (
    <SchoolProvider>
      <MainLayout />
    </SchoolProvider>
  );
}
