import React, { Suspense } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Sidebar from './components/Layout/Sidebar';
import Header from './components/Layout/Header';
import ToastContainer from './components/UI/Toast';
import { useAutoBackup } from './hooks/useAutoBackup';
import { useAppStore } from './store/useAppStore';

// Marketing pages (no sidebar/header)
import LandingPage from './pages/LandingPage';
import ContactPage from './pages/ContactPage';

// Eager-loaded pages (core navigation)
import Dashboard from './pages/Dashboard';
import Reconciliation from './pages/Reconciliation';
import Templates from './pages/Templates';
import Reports from './pages/Reports';
import Accounts from './pages/Accounts';
import Settings from './pages/Settings';

// Lazy-loaded pages (new features)
const JournalEntries = React.lazy(() => import('./pages/JournalEntries'));
const GeneralLedger = React.lazy(() => import('./pages/GeneralLedger'));
const TrialBalance = React.lazy(() => import('./pages/TrialBalance'));
const Financials = React.lazy(() => import('./pages/Financials'));
const Budgets = React.lazy(() => import('./pages/Budgets'));
const AgingReport = React.lazy(() => import('./pages/AgingReport'));
const FixedAssets = React.lazy(() => import('./pages/FixedAssets'));
const WorkingPapers = React.lazy(() => import('./pages/WorkingPapers'));
const UserManagement = React.lazy(() => import('./pages/UserManagement'));
const AuditLog = React.lazy(() => import('./pages/AuditLog'));
const Documents = React.lazy(() => import('./pages/Documents'));

const PageLoader: React.FC = () => (
  <div className="flex items-center justify-center h-64">
    <div className="w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
  </div>
);

const AppContent: React.FC = () => {
  useAutoBackup();
  const sidebarCollapsed = useAppStore((s) => s.sidebarCollapsed);

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      <Sidebar />
      <div
        className={`flex-1 flex flex-col min-w-0 overflow-hidden transition-all duration-300 ${
          sidebarCollapsed ? 'ml-16' : 'ml-60'
        }`}
      >
        <Header />
        <main className="flex-1 overflow-y-auto">
          <div className="page-enter">
            <Suspense fallback={<PageLoader />}>
              <Routes>
                {/* Core */}
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/accounts" element={<Accounts />} />

                {/* Transactions */}
                <Route path="/journal" element={<JournalEntries />} />
                <Route path="/ledger" element={<GeneralLedger />} />
                <Route path="/reconciliation" element={<Reconciliation />} />

                {/* Reporting */}
                <Route path="/trial-balance" element={<TrialBalance />} />
                <Route path="/financials" element={<Financials />} />
                <Route path="/budgets" element={<Budgets />} />
                <Route path="/reports" element={<Reports />} />

                {/* Management */}
                <Route path="/aging" element={<AgingReport />} />
                <Route path="/fixed-assets" element={<FixedAssets />} />
                <Route path="/working-papers" element={<WorkingPapers />} />
                <Route path="/templates" element={<Templates />} />
                <Route path="/documents" element={<Documents />} />

                {/* Admin */}
                <Route path="/users" element={<UserManagement />} />
                <Route path="/audit-log" element={<AuditLog />} />
                <Route path="/settings" element={<Settings />} />

                <Route path="*" element={<Navigate to="/dashboard" replace />} />
              </Routes>
            </Suspense>
          </div>
        </main>
      </div>
      <ToastContainer />
    </div>
  );
};

const App: React.FC = () => (
  <Routes>
    {/* Marketing pages — full screen, no sidebar/header */}
    <Route path="/" element={<LandingPage />} />
    <Route path="/contact" element={<ContactPage />} />
    {/* App shell — sidebar + header layout */}
    <Route path="/*" element={<AppContent />} />
  </Routes>
);

export default App;
