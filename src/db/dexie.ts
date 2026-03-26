import Dexie, { type Table } from 'dexie';
import type { Project, Phase, Task, Risk, ChecklistItem, LogEntry, ScopeChange, Decision } from '../types';

export class DashboardDB extends Dexie {
  projects!: Table<Project, string>;
  phases!: Table<Phase, string>;
  tasks!: Table<Task, string>;
  risks!: Table<Risk, string>;
  checklists!: Table<ChecklistItem, string>;
  logEntries!: Table<LogEntry, string>;
  scopeChanges!: Table<ScopeChange, string>;
  decisions!: Table<Decision, string>;

  constructor() {
    super('ProjectExecutionDB');
    this.version(1).stores({
      projects: 'id',
      phases: 'id, orderIndex',
      tasks: 'id, phaseId, sourceType, sourceId, status, priority, dueDate',
      risks: 'id, severity, status, type',
      checklists: 'id, phaseId',
      logEntries: 'id',
      scopeChanges: 'id, status, impact',
      decisions: 'id, createdAt'
    });
  }
}

export const db = new DashboardDB();
