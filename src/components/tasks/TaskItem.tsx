import { useState } from 'react';
import { useStore } from '../../store/rootStore';
import type { Task } from '../../types';

export default function TaskItem({ 
  task, 
  isExpanded: controlledIsExpanded, 
  onToggle 
}: { 
  task: Task; 
  isExpanded?: boolean; 
  onToggle?: () => void;
}) {
  const { updateTask, updateTaskStatus, deleteTask } = useStore();
  const [localIsExpanded, setLocalIsExpanded] = useState(false);

  const isExpanded = controlledIsExpanded !== undefined ? controlledIsExpanded : localIsExpanded;
  const toggle = onToggle || (() => setLocalIsExpanded(!localIsExpanded));

  return (
    <div className={`bg-surface-container-high p-4 rounded-lg flex flex-col group shrink-0 shadow-sm border transition-all ${isExpanded ? 'border-primary/50' : 'border-[#40485d]/20 hover:border-primary/30'}`}>
      <div className="flex items-center justify-between">
        <div className="flex items-start gap-4 flex-1 cursor-pointer" onClick={toggle}>
          <button 
            onClick={(e) => {
              e.stopPropagation();
              updateTaskStatus(task.id, task.status === 'DONE' ? 'TODO' : 'DONE');
            }}
            className={`mt-1 shrink-0 w-5 h-5 rounded-sm flex items-center justify-center transition-colors ${task.status === 'DONE' ? 'bg-secondary text-secondary-container border-secondary' : 'border border-outline-variant hover:border-secondary text-transparent'}`}
          >
            <span className="text-xs font-bold leading-none">✓</span>
          </button>
          <div className="flex-1">
            <h4 className={`font-medium text-sm transition-all ${task.status === 'DONE' ? 'text-on-surface-variant line-through' : 'text-on-background'}`}>
              {task.title}
            </h4>
            {!isExpanded && (
              <div className="flex gap-2 mt-2 text-[10px] font-label uppercase tracking-wider">
                {task.status === 'IN_PROGRESS' && <span className="text-primary bg-primary/10 px-2 rounded-full border border-primary/20">In Pg</span>}
                
                {task.priority === 'HIGH' && <span className="text-error-container bg-error-container/10 px-2 rounded-full border border-error-container/20">High</span>}
                {task.priority === 'MEDIUM' && <span className="text-primary bg-primary/10 px-2 rounded-full border border-primary/20">Medium</span>}
                {task.priority === 'LOW' && <span className="text-on-surface-variant bg-surface-container-highest px-2 rounded-full border border-outline-variant/30">Low</span>}
                
                {task.dueDate && <span className="text-on-surface-variant bg-surface-container-highest px-2 rounded-full border border-outline-variant/30">{new Date(task.dueDate).toLocaleDateString()}</span>}
              </div>
            )}
          </div>
        </div>
        <button 
          onClick={(e) => {
            e.stopPropagation();
            deleteTask(task.id);
          }}
          className="opacity-0 group-hover:opacity-100 p-2 text-on-surface-variant hover:text-error-container hover:bg-error-container/10 rounded transition-all ml-4"
        >
          ✕
        </button>
      </div>

      {isExpanded && (
        <div className="mt-4 pt-4 border-t border-outline-variant/15 flex flex-col gap-4 animate-in fade-in slide-in-from-top-2 duration-200" onClick={(e) => e.stopPropagation()}>
          <div>
            <label className="block text-xs font-label uppercase tracking-widest text-on-surface-variant mb-1">Title</label>
            <input
              type="text"
              value={task.title}
              onChange={(e) => updateTask(task.id, { title: e.target.value })}
              className="w-full bg-surface-container-lowest border border-outline-variant/30 rounded p-2 text-sm text-on-surface focus:outline-none focus:border-primary font-medium"
            />
          </div>
          <div>
            <label className="block text-xs font-label uppercase tracking-widest text-on-surface-variant mb-1">Description</label>
            <textarea
              value={task.description}
              onChange={(e) => updateTask(task.id, { description: e.target.value })}
              placeholder="Add execution details..."
              className="w-full bg-surface-container-lowest border border-outline-variant/30 rounded p-2 text-sm text-on-surface focus:outline-none focus:border-primary min-h-[80px]"
            />
          </div>
          
          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-label uppercase tracking-widest text-on-surface-variant mb-1">Status</label>
              <select
                value={task.status}
                onChange={(e) => updateTask(task.id, { status: e.target.value as any })}
                className="w-full bg-surface-container-lowest border border-outline-variant/30 rounded p-2 text-sm text-on-surface focus:outline-none focus:border-primary appearance-none"
              >
                <option value="TODO">To Do</option>
                <option value="IN_PROGRESS">In Progress</option>
                <option value="DONE">Done</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-label uppercase tracking-widest text-on-surface-variant mb-1">Priority</label>
              <select
                value={task.priority}
                onChange={(e) => updateTask(task.id, { priority: e.target.value as any })}
                className="w-full bg-surface-container-lowest border border-outline-variant/30 rounded p-2 text-sm text-on-surface focus:outline-none focus:border-primary appearance-none"
              >
                <option value="LOW">Low</option>
                <option value="MEDIUM">Medium</option>
                <option value="HIGH">High</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-label uppercase tracking-widest text-on-surface-variant mb-1">Due Date</label>
              <input
                type="date"
                value={task.dueDate || ''}
                onChange={(e) => updateTask(task.id, { dueDate: e.target.value })}
                className="w-full bg-surface-container-lowest border border-outline-variant/30 rounded p-2 text-sm text-on-surface focus:outline-none focus:border-primary"
                style={{ colorScheme: 'dark' }}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
