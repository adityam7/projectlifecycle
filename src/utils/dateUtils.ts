import type { Task } from '../types';

export function getPrioritizedUrgentTasks(tasks: Task[]): Task[] {
  const endOfToday = new Date();
  endOfToday.setHours(23, 59, 59, 999);
  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);

  const urgent = tasks.filter(
    t => t.status !== 'DONE' && t.dueDate && new Date(t.dueDate) <= endOfToday
  );

  return urgent.sort((a, b) => {
    const aOverdue = new Date(a.dueDate!) < startOfToday;
    const bOverdue = new Date(b.dueDate!) < startOfToday;
    
    if (aOverdue && !bOverdue) return -1;
    if (!aOverdue && bOverdue) return 1;

    const priorityWeight: Record<string, number> = { HIGH: 3, MEDIUM: 2, LOW: 1 };
    return priorityWeight[b.priority] - priorityWeight[a.priority];
  });
}
