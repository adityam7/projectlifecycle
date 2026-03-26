
import { useStore } from '../../store/rootStore';
import { calculatePhaseProgress } from '../../utils/progress';

export default function PhaseHeader({ phaseId }: { phaseId: string }) {
  const { phases, checklists, tasks } = useStore();
  const phase = phases.find(p => p.id === phaseId);
  
  if (!phase) return null;

  const progress = calculatePhaseProgress(phaseId, checklists, tasks);

  return (
    <header className="bg-surface-container p-6 rounded-xl border-l-[3px] flex flex-col md:flex-row justify-between md:items-center gap-4 transition-all" 
      style={{ borderLeftColor: phase.status === 'COMPLETED' ? 'var(--secondary)' : 'var(--primary)' }}>
      <div>
        <div className="flex items-center gap-3 mb-1">
          <span className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-widest ${
            phase.status === 'ACTIVE' ? 'bg-primary-container text-on-background' :
            phase.status === 'COMPLETED' ? 'bg-secondary-container text-secondary' :
            'bg-surface-container-high text-on-surface-variant'
          }`}>
            {phase.status}
          </span>
        </div>
        <h1 className="font-display text-3xl font-bold text-on-background">{phase.name}</h1>
      </div>
      
      <div className="flex items-center gap-4 text-right">
        <div className="hidden md:block">
          <span className="font-label text-xs uppercase text-on-surface-variant tracking-wider block">Progression</span>
          <span className="font-display text-2xl font-bold text-primary">{progress}%</span>
        </div>
      </div>
    </header>
  );
}
