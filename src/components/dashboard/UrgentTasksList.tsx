
import { useStore } from '../../store/rootStore';
import { getPrioritizedUrgentTasks } from '../../utils/dateUtils';

export default function UrgentTasksList() {
  const { tasks, updateTaskStatus } = useStore();
  const urgentTasks = getPrioritizedUrgentTasks(tasks);

  return (
    <div className="bg-surface-container rounded-xl ambient-shadow flex flex-col">
      <div className="p-6 pb-4 border-b border-[#40485d]/15">
        <h2 className="font-display text-lg font-bold text-on-background">Urgent Tasks</h2>
        <p className="font-body text-sm text-on-surface-variant mt-1">Due today or overdue based on calculated urgency matrix.</p>
      </div>
      
      <div className="p-6 flex flex-col gap-3">
        {urgentTasks.length === 0 ? (
          <div className="text-center py-6 text-on-surface-variant font-body text-sm bg-surface-container-low rounded-lg border border-[#40485d]/15 border-dashed">
            All caught up. No urgent tasks pending.
          </div>
        ) : (
          urgentTasks.map(task => {
            const isOverdue = task.dueDate && new Date(task.dueDate) < new Date(new Date().setHours(0,0,0,0));
            return (
              <div key={task.id} className="bg-surface-container-high p-4 rounded-lg flex items-center justify-between border-l-2 border-primary group">
                <div className="flex items-start gap-4 flex-1">
                  <button 
                    onClick={() => updateTaskStatus(task.id, 'DONE')}
                    className="mt-1 shrink-0 w-5 h-5 rounded-sm border border-outline-variant hover:border-secondary flex items-center justify-center transition-colors"
                  >
                    <span className="opacity-0 hover:opacity-100 text-secondary text-xs">✓</span>
                  </button>
                  <div className="flex-1">
                    <h4 className="font-medium text-on-background text-sm mb-2">{task.title}</h4>
                    <div className="flex flex-wrap items-center gap-2 text-[10px] font-label uppercase tracking-wider">
                      <span className="text-on-surface-variant bg-surface-container-highest px-2 py-0.5 rounded-full border border-outline-variant/30">
                        {task.sourceType === 'COMMUNICATION' ? 'COMM' : task.sourceType}
                      </span>
                      
                      {task.priority === 'HIGH' && <span className="text-error-container bg-error-container/10 px-2 py-0.5 rounded-full border border-error-container/20">High</span>}
                      {task.priority === 'MEDIUM' && <span className="text-primary bg-primary/10 px-2 py-0.5 rounded-full border border-primary/20">Medium</span>}
                      {task.priority === 'LOW' && <span className="text-on-surface-variant bg-surface-container-highest px-2 py-0.5 rounded-full border border-outline-variant/30">Low</span>}
                    </div>
                  </div>
                </div>
                {task.dueDate && (
                  <span className={`px-3 py-1 text-[10px] font-bold uppercase tracking-widest rounded-full border ml-4 shrink-0 ${isOverdue ? 'text-on-error-container bg-error-container border-error-container/50' : 'text-on-surface-variant bg-surface-container-highest border-outline-variant/30'}`}>
                    {isOverdue 
                      ? `Overdue (${new Date(task.dueDate).toLocaleDateString()})` 
                      : new Date(task.dueDate!).toDateString() === new Date().toDateString() 
                        ? 'Today' 
                        : new Date(task.dueDate).toLocaleDateString()
                    }
                  </span>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
