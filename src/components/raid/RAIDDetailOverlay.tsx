import { useStore } from '../../store/rootStore';
import type { Risk } from '../../types';
import TaskItem from '../tasks/TaskItem';

export default function RAIDDetailOverlay({ risk, onClose }: { risk: Risk; onClose: () => void }) {
  const { tasks, updateRisk, spawnTaskFromRisk } = useStore();

  const relatedTasks = tasks.filter(t => t.sourceId === risk.id);

  const handleSpawnAction = async () => {
    if (!risk.mitigationPlan) {
      alert("Please add a Mitigation Plan before spawning tasks.");
      return;
    }
    const title = prompt("Enter short mitigation task title:", `Mitigate: ${risk.title}`);
    if (!title?.trim()) return;
    await spawnTaskFromRisk(risk.id, title.trim());
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end items-stretch bg-surface/50 glass-panel animate-in fade-in duration-200">
      <div className="w-full max-w-xl h-full bg-surface-container shadow-2xl flex flex-col border-l border-outline-variant/20 animate-in slide-in-from-right-8 duration-300">
        
        <header className="px-6 py-4 border-b border-outline-variant/15 flex justify-between items-center bg-surface-container-low shrink-0">
          <h2 className="font-display font-bold text-lg text-on-background truncate flex-1 pr-4">RAID Detail</h2>
          <button onClick={onClose} className="p-2 text-on-surface-variant hover:text-error-container hover:bg-error-container/10 rounded-full transition-colors">✕</button>
        </header>

        <div className="flex-1 overflow-y-auto p-6 flex flex-col gap-6">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <span className="text-xs font-bold text-on-surface-variant bg-surface-container-highest px-2 py-1 rounded tracking-widest">{risk.type}</span>
              <select
                value={risk.severity}
                onChange={(e) => updateRisk(risk.id, { severity: e.target.value as any })}
                className={`text-[10px] font-bold px-2 py-1 rounded uppercase tracking-widest cursor-pointer appearance-none border-none outline-none focus:ring-1 focus:ring-primary ${
                  risk.severity === 'CRITICAL' ? 'bg-error-container text-on-error-container' : 
                  risk.severity === 'HIGH' ? 'bg-error-container/50 text-error-container' :
                  'bg-surface-container-lowest text-on-surface-variant'
                }`}
              >
                <option value="LOW">Low</option>
                <option value="MEDIUM">Medium</option>
                <option value="HIGH">High</option>
                <option value="CRITICAL">Critical</option>
              </select>
              <select
                value={risk.status}
                onChange={(e) => updateRisk(risk.id, { status: e.target.value as any })}
                className="text-xs px-2 py-1 rounded bg-surface-container-lowest border border-outline-variant/30 text-on-surface-variant uppercase tracking-wider cursor-pointer outline-none focus:ring-1 focus:ring-primary appearance-none"
              >
                <option value="OPEN">Open</option>
                <option value="MITIGATED">Mitigated</option>
                <option value="CLOSED">Closed</option>
              </select>
            </div>
            
            <input 
              value={risk.title}
              onChange={(e) => updateRisk(risk.id, { title: e.target.value })}
              className="w-full bg-transparent font-display text-2xl font-bold text-on-background mt-3 mb-4 outline-none border-b border-transparent focus:border-primary/50 transition-colors placeholder:text-on-surface-variant/30"
              placeholder="Risk Title"
            />
            
            <textarea
              value={risk.description}
              onChange={(e) => updateRisk(risk.id, { description: e.target.value })}
              placeholder="Add detailed risk description..."
              className="w-full bg-surface-container-low p-4 rounded-lg border border-outline-variant/10 text-sm text-on-surface whitespace-pre-wrap outline-none focus:border-primary/50 min-h-[100px] resize-y"
            />
          </div>

          <div className="border-t border-outline-variant/10 pt-6">
            <h4 className="text-sm font-label uppercase tracking-widest text-on-surface-variant mb-3">Mitigation Plan</h4>
            <textarea
              value={risk.mitigationPlan}
              onChange={(e) => updateRisk(risk.id, { mitigationPlan: e.target.value })}
              placeholder="Formulate a mitigation plan..."
              className="w-full bg-surface-container-lowest p-4 rounded-lg border border-outline-variant/20 text-sm text-on-surface whitespace-pre-wrap outline-none focus:border-primary/50 min-h-[80px] resize-y"
            />
          </div>

          <div className="border-t border-outline-variant/10 pt-6 flex-1 flex flex-col">
            <div className="flex justify-between items-center mb-4">
              <h4 className="text-sm font-label uppercase tracking-widest text-on-surface-variant">Associated Tasks</h4>
              <button onClick={handleSpawnAction} className="text-xs bg-primary/10 text-primary hover:bg-primary/20 px-3 py-1.5 rounded transition-colors font-medium border border-primary/20">
                + Spawn Task
              </button>
            </div>
            
            <div className="flex flex-col gap-2 flex-1">
              {relatedTasks.length === 0 ? (
                <div className="text-center py-8 text-sm text-on-surface-variant bg-surface-container-lowest border border-outline-variant/15 border-dashed rounded-lg">
                  No tasks spawned for this record.
                </div>
              ) : (
                relatedTasks.map(task => (
                  <TaskItem key={task.id} task={task} />
                ))
              )}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
