
import ProgressWidget from './ProgressWidget';
import UrgentTasksList from './UrgentTasksList';
import RiskHighlights from './RiskHighlights';
import PendingScopeList from './PendingScopeList';
import { useStore } from '../../store/rootStore';

export default function DashboardHome() {
  const { currentProject } = useStore();

  return (
    <div className="flex flex-col gap-8 h-full">
      <header>
        <h1 className="font-display text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-on-background to-on-surface-variant">
          Dashboard
        </h1>
        <p className="font-label text-sm text-on-surface-variant uppercase tracking-widest mt-2">
          {currentProject?.title || 'System Core'}
        </p>
      </header>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 pb-12">
        <div className="lg:col-span-2 flex flex-col gap-6">
          <ProgressWidget />
          <UrgentTasksList />
        </div>
        
        <div className="flex flex-col gap-6">
          <RiskHighlights />
          <PendingScopeList />
        </div>
      </div>
    </div>
  );
}
