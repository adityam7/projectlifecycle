import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { useStore } from '../../store/rootStore';
import PhaseHeader from './PhaseHeader';
import GuideContentPanel from './GuideContentPanel';
import ChecklistView from './ChecklistView';
import TaskList from '../tasks/TaskList';

export default function PhaseView() {
  const { phaseId } = useParams();
  const { phases, updatePhaseNotes } = useStore();
  const [localNotes, setLocalNotes] = useState('');

  const currentPhase = phases.find(p => p.id === phaseId);

  useEffect(() => {
    if (currentPhase) {
      setLocalNotes(currentPhase.notes || '');
    }
  }, [currentPhase?.id]);

  useEffect(() => {
    if (!currentPhase) return;
    const timeout = setTimeout(() => {
      if (localNotes !== currentPhase.notes) {
        updatePhaseNotes(currentPhase.id, localNotes);
      }
    }, 500);
    return () => clearTimeout(timeout);
  }, [localNotes, currentPhase?.id]);

  if (!currentPhase) return <div className="text-on-surface font-body p-8 text-center bg-surface-container rounded-xl">Phase not found</div>;

  return (
    <div className="flex flex-col h-full gap-6">
      <PhaseHeader phaseId={currentPhase.id} />
      
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 flex-1 pb-12">
        <div className="lg:col-span-5 h-full flex flex-col gap-6">
          <GuideContentPanel phaseId={currentPhase.id} />
        </div>
        
        <div className="lg:col-span-7 h-full flex flex-col gap-6">
          <TaskList phaseId={currentPhase.id} />
          
          <ChecklistView phaseId={currentPhase.id} />
          
          <div className="bg-surface-container p-6 rounded-xl flex flex-col flex-1">
            <h2 className="font-label text-xs tracking-wider uppercase text-on-surface-variant mb-4">Phase Notes</h2>
            <textarea 
              value={localNotes}
              onChange={(e) => setLocalNotes(e.target.value)}
              placeholder="Jot down ad-hoc thoughts or scratchpad calculations here... Auto-saves locally."
              className="flex-1 w-full min-h-[200px] bg-surface-container-lowest text-on-surface p-4 rounded-lg resize-y font-body text-sm focus:outline-none focus:ring-1 focus:ring-primary transition-all"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
