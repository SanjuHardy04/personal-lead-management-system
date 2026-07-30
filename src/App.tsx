// FILE: src/App.tsx
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import React, { Suspense, lazy } from 'react';
import { Analytics as VercelAnalytics } from '@vercel/analytics/react';
import { SpeedInsights } from '@vercel/speed-insights/react';
import { AppShell } from './components/layout/AppShell';
import { ErrorBoundary } from './components/ui/ErrorBoundary';
import { useKeyboard } from './hooks/useKeyboard';
import { useDailyBriefing } from './hooks/useDailyBriefing';
import { useEveningReport } from './hooks/useEveningReport';
import { useWeeklyReview } from './hooks/useWeeklyReview';
import { BossAlert } from './components/documents/BossAlert';
import { DocumentReview } from './components/documents/DocumentReview';
import { useDocumentGenerator } from './hooks/useDocumentGenerator';
import { AuthProvider, useAuth } from './context/AuthContext';
import { useSettingsStore } from './store/settingsStore';
import { useLeadsStore } from './store/leadsStore';

// Lazy load pages
const Dashboard = lazy(() => import('./pages/Dashboard').then(m => ({ default: m.Dashboard })));
const Leads = lazy(() => import('./pages/Leads').then(m => ({ default: m.Leads })));
const Kanban = lazy(() => import('./pages/Kanban').then(m => ({ default: m.Kanban })));
const Projects = lazy(() => import('./pages/Projects').then(m => ({ default: m.Projects })));
const Revenue = lazy(() => import('./pages/Revenue').then(m => ({ default: m.Revenue })));
const Analytics = lazy(() => import('./pages/Analytics').then(m => ({ default: m.Analytics })));
const Cities = lazy(() => import('./pages/Cities').then(m => ({ default: m.Cities })));
const Referrals = lazy(() => import('./pages/Referrals').then(m => ({ default: m.Referrals })));
const Waitlist = lazy(() => import('./pages/Waitlist').then(m => ({ default: m.Waitlist })));
const Archive = lazy(() => import('./pages/Archive').then(m => ({ default: m.Archive })));
const Alerts = lazy(() => import('./pages/Alerts').then(m => ({ default: m.Alerts })));
const ColdCalls = lazy(() => import('./pages/ColdCalls').then(m => ({ default: m.ColdCalls })));
const ColdCallLeads = lazy(() => import('./pages/ColdCallLeads').then(m => ({ default: m.ColdCallLeads })));
const CallLogPage = lazy(() => import('./pages/CallLog').then(m => ({ default: m.CallLog })));
const CallRejections = lazy(() => import('./pages/CallRejections').then(m => ({ default: m.CallRejections })));
const Calendar = lazy(() => import('./pages/Calendar').then(m => ({ default: m.Calendar })));
const Settings = lazy(() => import('./pages/Settings').then(m => ({ default: m.Settings })));
const PortalsHub = lazy(() => import('./pages/PortalsHub').then(m => ({ default: m.PortalsHub })));
const PortalPage = lazy(() => import('./pages/PortalPage').then(m => ({ default: m.PortalPage })));
const Login = lazy(() => import('./pages/Login').then(m => ({ default: m.Login })));
const BookingPage = lazy(() => import('./pages/BookingPage').then(m => ({ default: m.BookingPage })));
const NotFound = lazy(() => import('./pages/NotFound').then(m => ({ default: m.NotFound })));
const LoadingSpinner = () => (
  <div className="min-h-screen bg-bg-app flex items-center justify-center">
    <div className="h-12 w-12 border-4 border-accent border-t-transparent rounded-full animate-spin" />
  </div>
);

const AppContent = () => {
  useKeyboard();
  useDailyBriefing();
  useEveningReport();
  useWeeklyReview();
  const { user, loading } = useAuth();
  const loadFromFirestore = useSettingsStore((state) => state.loadFromFirestore);
  const pendingRequest = useLeadsStore((state) => state.pendingDocumentRequest);
  const clearPendingRequest = useLeadsStore((state) => state.setPendingDocumentRequest);
  
  const {
    isGenerating,
    currentDocument,
    showReview,
    generateDocument,
    editDocument,
    approveDocument,
    saveDraft,
    cancelGeneration
  } = useDocumentGenerator();

  React.useEffect(() => {
    if (user) {
      loadFromFirestore();
    }
  }, [user, loadFromFirestore]);

  if (loading) {
    return <LoadingSpinner />;
  }

  if (!user) {
    return (
      <Routes>
        <Route path="/book" element={<BookingPage />} />
        <Route path="/login" element={<Login />} />
        <Route path="/portal/:token" element={<PortalPage />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    );
  }

  return (
    <>
      <Routes>
        <Route path="/login" element={<Navigate to="/" replace />} />
        <Route path="/book" element={<BookingPage />} />
        <Route path="/portal/:token" element={<PortalPage />} />
        <Route element={<AppShell />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/leads" element={<Leads />} />
          <Route path="/portals" element={<PortalsHub />} />
          <Route path="/kanban" element={<Kanban />} />
          <Route path="/projects" element={<Projects />} />
          <Route path="/revenue" element={<Revenue />} />
          <Route path="/analytics" element={<Analytics />} />
          <Route path="/cities" element={<Cities />} />
          <Route path="/referrals" element={<Referrals />} />
          <Route path="/waitlist" element={<Waitlist />} />
          <Route path="/archive" element={<Archive />} />
          <Route path="/alerts" element={<Alerts />} />
          <Route path="/cold-calls" element={<ColdCalls />} />
          <Route path="/cold-call-leads" element={<ColdCallLeads />} />
          <Route path="/call-log" element={<CallLogPage />} />
          <Route path="/cold-call-rejections" element={<CallRejections />} />
          <Route path="/calendar" element={<Calendar />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
      
      <BossAlert
        isOpen={!!pendingRequest && !showReview}
        request={pendingRequest}
        onConfirm={async () => {
          if (pendingRequest) {
            await generateDocument(pendingRequest.leadId, pendingRequest.documentType);
          }
        }}
        onSkip={() => clearPendingRequest(null)}
        onClose={() => clearPendingRequest(null)}
      />
      
      <DocumentReview
        isOpen={showReview}
        documentType={pendingRequest?.documentType || 'proposal'}
        clinicName={pendingRequest?.clinicName || ''}
        generatedAt={currentDocument?.generatedAt || new Date()}
        content={currentDocument?.content || ''}
        onEdit={editDocument}
        onApprove={approveDocument}
        onSaveDraft={saveDraft}
        onClose={cancelGeneration}
        isGenerating={isGenerating}
      />
    </>
  );
};

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <BrowserRouter>
          <Suspense fallback={<LoadingSpinner />}>
            <AppContent />
          </Suspense>
        </BrowserRouter>
      </AuthProvider>
      <VercelAnalytics />
      <SpeedInsights />
    </ErrorBoundary>
  );
}
