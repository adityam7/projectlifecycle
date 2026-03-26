import { useState } from 'react';
import { useStore } from '../../store/rootStore';

export default function ChecklistView({ phaseId }: { phaseId: string }) {
  const { checklists, toggleChecklistItem, completePhase } = useStore();
  const [completeError, setCompleteError] = useState('');
  
  const phaseChecks = checklists.filter(c => c.phaseId === phaseId);
  const allCompleted = phaseChecks.length > 0 && phaseChecks.every(c => c.isCompleted);

  const handleComplete = async () => {
    try {
      setCompleteError('');
      await completePhase(phaseId);
    } catch (err: any) {
      setCompleteError(err.message || 'Validation failed. Have you ticked all mandatory checks?');
    }
  };

  return (
    <div className="bg-surface-container p-6 rounded-xl flex flex-col">
      <div className="flex justify-between items-end border-b border-[#40485d]/15 pb-4 mb-4">
        <h2 className="font-display text-lg font-bold text-on-background">Mandatory Protocol</h2>
        <span className="font-label text-xs uppercase text-on-surface-variant tracking-widest">{phaseChecks.filter(c => c.isCompleted).length} / {phaseChecks.length}</span>
      </div>

      <div className="flex flex-col gap-2 mb-6">
        {phaseChecks.map(item => (
          <label key={item.id} className="flex items-start gap-4 p-3 rounded-lg hover:bg-surface-container-low cursor-pointer transition-colors group">
            <input 
              type="checkbox" 
              checked={item.isCompleted}
              onChange={(e) => toggleChecklistItem(item.id, e.target.checked)}
              className="mt-1 w-4 h-4 rounded-sm border-outline-variant text-secondary focus:ring-secondary/50 bg-surface transition-all cursor-pointer accent-secondary origin-top-left focus:ring-offset-surface-container flex-shrink-0"
              style={{ accentColor: 'var(--secondary)' }}
            />
            <span className={`text-sm font-body transition-colors mt-0.5 ${item.isCompleted ? 'text-on-surface-variant line-through' : 'text-on-background group-hover:text-primary-fixed'}`}>
              {item.label}
            </span>
          </label>
        ))}
      </div>

      {completeError && (
        <p className="text-error-container text-xs font-body mb-3 px-1">{completeError}</p>
      )}

      <button 
        onClick={handleComplete}
        disabled={!allCompleted}
        className={`w-full py-3 rounded-lg font-medium tracking-wide transition-all ${allCompleted ? 'bg-secondary text-secondary-container hover:brightness-110 shadow-[0_0_15px_rgba(105,246,184,0.15)]' : 'bg-surface-container-lowest text-on-surface-variant opacity-50 cursor-not-allowed border border-outline-variant/15'}`}
      >
        Execute Phase Transition
      </button>
    </div>
  );
}
