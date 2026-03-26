
import { useStore } from '../../store/rootStore';
import { calculatePhaseProgress } from '../../utils/progress';

export default function ProgressWidget() {
  const { currentProject, phases, checklists, tasks } = useStore();

  if (!currentProject) return null;

  const currentPhase = phases.find(p => p.id === currentProject.currentPhaseId);
  const progress = currentPhase 
    ? calculatePhaseProgress(currentPhase.id, checklists, tasks) 
    : 0;

  return (
    <div className="bg-surface-container p-6 rounded-xl ambient-shadow border-l-4 border-primary">
      <div className="flex justify-between items-end mb-4">
        <div>
          <h2 className="font-label text-xs uppercase text-on-surface-variant tracking-wider">Current Phase</h2>
          <h3 className="font-display text-2xl font-bold text-on-background mt-1">{currentPhase?.name || 'Unknown Phase'}</h3>
        </div>
        <div className="font-display text-3xl font-bold text-primary">{progress}%</div>
      </div>
      
      <div className="w-full bg-surface-container-low h-3 rounded-full overflow-hidden">
        <div 
          className="h-full bg-gradient-to-r from-primary to-secondary transition-all duration-1000 ease-out" 
          style={{ width: `${progress}%` }} 
        />
      </div>
    </div>
  );
}
