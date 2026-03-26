import type { ChecklistItem, Task } from '../types';

export function calculatePhaseProgress(
  phaseId: string,
  checklists: ChecklistItem[],
  tasks: Task[]
): number {
  const phaseChecks = checklists.filter(c => c.phaseId === phaseId);
  const phaseTasks = tasks.filter(t => t.phaseId === phaseId);

  const checkVal = phaseChecks.length
    ? phaseChecks.filter(c => c.isCompleted).length / phaseChecks.length
    : 0;

  if (phaseTasks.length === 0) {
    return Math.round(checkVal * 100);
  }

  const taskVal = phaseTasks.filter(t => t.status === 'DONE').length / phaseTasks.length;

  return Math.round((checkVal * 0.7 + taskVal * 0.3) * 100);
}
