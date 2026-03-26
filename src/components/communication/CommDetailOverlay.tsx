import { useStore } from '../../store/rootStore';
import type { LogEntry } from '../../types';
import TaskItem from '../tasks/TaskItem';

export default function CommDetailOverlay({ log, onClose }: { log: LogEntry; onClose: () => void }) {
  const { tasks, updateLogEntry, spawnTaskFromCommLog } = useStore();

  const relatedTasks = tasks.filter(t => t.sourceId === log.id);

  const handleSpawnAction = async () => {
    const actionTitle = prompt("Enter short action title from this communication:");
    if (!actionTitle?.trim()) return;
    await spawnTaskFromCommLog(log.id, actionTitle.trim());
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end items-stretch bg-surface/50 glass-panel animate-in fade-in duration-200">
      <div className="w-full max-w-xl h-full bg-surface-container shadow-2xl flex flex-col border-l border-outline-variant/20 animate-in slide-in-from-right-8 duration-300">
        
        <header className="px-6 py-4 border-b border-outline-variant/15 flex justify-between items-center bg-surface-container-low shrink-0">
          <h2 className="font-display font-bold text-lg text-on-background truncate flex-1 pr-4">Communication Detail</h2>
          <button onClick={onClose} className="p-2 text-on-surface-variant hover:text-error-container hover:bg-error-container/10 rounded-full transition-colors">✕</button>
        </header>

        <div className="flex-1 overflow-y-auto p-6 flex flex-col gap-6">
          <div>
            <div className="flex items-center gap-3 mb-4">
              <input 
                type="date"
                value={log.date}
                onChange={(e) => updateLogEntry(log.id, { date: e.target.value })}
                className="text-xs font-bold text-on-surface-variant bg-surface-container-highest px-3 py-1 rounded tracking-widest outline-none border-none focus:ring-1 focus:ring-primary cursor-pointer"
                style={{ colorScheme: 'dark' }}
              />
              <select
                value={log.type}
                onChange={(e) => updateLogEntry(log.id, { type: e.target.value as any })}
                className={`text-[10px] font-bold uppercase tracking-widest px-2 py-1 rounded-full cursor-pointer outline-none border-none appearance-none focus:ring-1 focus:ring-primary ${
                  log.type === 'CALL' ? 'bg-primary/20 text-primary' :
                  log.type === 'FEEDBACK' ? 'bg-tertiary/20 text-tertiary' :
                  'bg-secondary/20 text-secondary'
                }`}
              >
                <option value="CALL">Call</option>
                <option value="UPDATE">Update</option>
                <option value="FEEDBACK">Feedback</option>
              </select>
            </div>
            
            <h4 className="text-sm font-label uppercase tracking-widest text-on-surface-variant mb-2">Summary & Insights</h4>
            <textarea
              value={log.summary}
              onChange={(e) => updateLogEntry(log.id, { summary: e.target.value })}
              placeholder="Record communication insights..."
              className="w-full bg-surface-container-lowest p-5 rounded-xl border border-outline-variant/20 text-sm text-on-surface whitespace-pre-wrap min-h-[160px] leading-relaxed outline-none focus:border-primary/50 resize-y"
            />
          </div>

          <div className="border-t border-outline-variant/10 pt-6 flex-1 flex flex-col">
            <div className="flex justify-between items-center mb-4">
              <h4 className="text-sm font-label uppercase tracking-widest text-on-surface-variant">Action Vectors (Tasks)</h4>
              <button onClick={handleSpawnAction} className="text-xs bg-primary/10 text-primary hover:bg-primary/20 px-3 py-1.5 rounded transition-colors font-medium border border-primary/20">
                + Spawn Action
              </button>
            </div>
            
            <div className="flex flex-col gap-2 flex-1">
              {relatedTasks.length === 0 ? (
                <div className="text-center py-8 text-sm text-on-surface-variant bg-surface-container-lowest border border-outline-variant/15 border-dashed rounded-lg">
                  No action items assigned for this communication.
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
