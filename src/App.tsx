import { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useStore } from './store/rootStore';
import { db } from './db/dexie';
import AppLayout from './components/layout/AppLayout';
import InitialSetup from './components/setup/InitialSetup';
import { ErrorBoundary } from './components/shared/ErrorBoundary';
import RAIDLog from './components/raid/RAIDLog';
import ScopeTracker from './components/scope/ScopeTracker';
import CommunicationLog from './components/communication/CommunicationLog';
import DecisionLog from './components/decisions/DecisionLog';
import ClientGuide from './components/guide/ClientGuide';

import DashboardHome from './components/dashboard/DashboardHome';
import PhaseView from './components/phase/PhaseView';

export default function App() {
  const [isBooting, setIsBooting] = useState(true);
  const [needsSetup, setNeedsSetup] = useState(false);
  const { loadInitialData, currentProject } = useStore();

  useEffect(() => {
    async function boot() {
      try {
        const count = await db.projects.count();
        if (count === 0) {
          setNeedsSetup(true);
        } else {
          await loadInitialData();
        }
      } catch (e) {
        console.error("Boot error", e);
      } finally {
        setIsBooting(false);
      }
    }
    boot();
  }, [loadInitialData]);

  if (isBooting) {
    return <div className="h-screen w-screen bg-surface flex items-center justify-center font-display text-on-surface-variant text-xl animate-pulse">Initializing Command Center...</div>;
  }

  if (needsSetup && !currentProject) {
    return (
      <ErrorBoundary fallbackMessage="Failed to load project configuration logic. Were the Markdown seeds built?">
        <InitialSetup onComplete={() => setNeedsSetup(false)} />
      </ErrorBoundary>
    );
  }

  return (
    <BrowserRouter>
      <AppLayout>
        <Routes>
          <Route path="/" element={<DashboardHome />} />
          <Route path="/phase/:phaseId" element={<PhaseView />} />
          <Route path="/raid" element={<RAIDLog />} />
          <Route path="/scope" element={<ScopeTracker />} />
          <Route path="/communication" element={<CommunicationLog />} />
          <Route path="/decisions" element={<DecisionLog />} />
          <Route path="/client-guide" element={<ClientGuide />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AppLayout>
    </BrowserRouter>
  );
}
