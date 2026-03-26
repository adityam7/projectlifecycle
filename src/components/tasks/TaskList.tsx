import { useState } from 'react';
import { useStore } from '../../store/rootStore';
import TaskItem from './TaskItem';

export default function TaskList({ phaseId }: { phaseId: string }) {
  const { tasks, createTask } = useStore();
  const [filter, setFilter] = useState<'ALL' | 'TODO' | 'DONE'>('TODO');
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [expandedTaskId, setExpandedTaskId] = useState<string | null>(null);

  const phaseTasks = tasks.filter(t => t.phaseId === phaseId && t.sourceType === 'PHASE');
  
  const displayedTasks = phaseTasks.filter(t => {
    if (filter === 'TODO') return t.status !== 'DONE';
    if (filter === 'DONE') return t.status === 'DONE';
    return true;
  }).sort((a,b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;
    await createTask({
      phaseId,
      sourceType: 'PHASE',
      sourceId: phaseId,
      title: newTaskTitle.trim(),
      description: '',
      status: 'TODO',
      priority: 'MEDIUM',
      dueDate: new Date().toISOString().split('T')[0],
    });
    setNewTaskTitle('');
  };

  return (
    <div className="bg-surface-container rounded-xl flex flex-col flex-1 h-[500px] mb-6 border border-[#40485d]/15">
      <div className="p-6 pb-4 border-b border-[#40485d]/15 flex justify-between items-center">
        <h2 className="font-display text-lg font-bold text-on-background">Phase Execution Vectors</h2>
      </div>

      <div className="px-6 py-3 border-b border-[#40485d]/15 flex gap-4 text-sm font-label uppercase tracking-widest bg-surface-container-low shrink-0">
        {(['TODO', 'DONE', 'ALL'] as const).map(f => (
          <button 
            key={f}
            onClick={() => setFilter(f)}
            className={`transition-colors ${filter === f ? 'text-primary' : 'text-on-surface-variant hover:text-on-surface'}`}
          >
            {f}
          </button>
        ))}
      </div>

      <div className="flex-1 p-6 overflow-y-auto flex flex-col gap-3">
        {displayedTasks.length === 0 ? (
          <div className="text-center py-6 text-on-surface-variant font-body text-sm bg-surface-container-lowest rounded-lg border border-[#40485d]/15 border-dashed">
            No execution parameters mapped.
          </div>
        ) : (
          displayedTasks.map(task => (
            <TaskItem 
              key={task.id} 
              task={task} 
              isExpanded={expandedTaskId === task.id} 
              onToggle={() => setExpandedTaskId(expandedTaskId === task.id ? null : task.id)} 
            />
          ))
        )}
      </div>

      <form onSubmit={handleAdd} className="p-4 border-t border-[#40485d]/15 shrink-0 bg-surface-container-highest/20 rounded-b-xl flex gap-3">
        <input 
          type="text"
          value={newTaskTitle}
          onChange={e => setNewTaskTitle(e.target.value)}
          placeholder="Map new execution vector..."
          className="flex-1 bg-surface-container-lowest py-2.5 px-4 rounded text-sm text-on-surface focus:outline-none focus:ring-1 focus:ring-primary placeholder:text-on-surface-variant/50 border border-[#40485d]/30"
        />
        <button 
          type="submit"
          disabled={!newTaskTitle.trim()}
          className="btn-primary text-sm tracking-wide disabled:opacity-50 px-6 font-semibold"
        >
          Add Vector
        </button>
      </form>
    </div>
  );
}
