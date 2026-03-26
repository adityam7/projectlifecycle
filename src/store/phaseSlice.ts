import { type StateCreator } from 'zustand';
import { db } from '../db/dexie';
import type { Project, Phase, ChecklistItem } from '../types';
import type { RootState } from './storeTypes';

export interface PhaseSlice {
  currentProject: Project | null;
  phases: Phase[];
  checklists: ChecklistItem[];
  loadInitialData: () => Promise<void>;
  initializeProject: (name: string) => Promise<void>;
  toggleChecklistItem: (id: string, isCompleted: boolean) => Promise<void>;
  completePhase: (phaseId: string) => Promise<void>;
  updatePhaseNotes: (phaseId: string, notes: string) => Promise<void>;
}

export const createPhaseSlice: StateCreator<RootState, [], [], PhaseSlice> = (set, get) => ({
  currentProject: null,
  phases: [],
  checklists: [],

  loadInitialData: async () => {
    try {
      const [projects, phases, checklists] = await Promise.all([
        db.projects.toArray(),
        db.phases.toArray(),
        db.checklists.toArray()
      ]);
      set({ 
        currentProject: projects[0] || null,
        phases: phases.sort((a, b) => a.orderIndex - b.orderIndex),
        checklists
      });
      
      // Load all other slices from Dexie
      await Promise.all([
        get().loadTasks(),
        get().loadRisks(),
        get().loadDecisions(),
        get().loadScopeChanges(),
        get().loadLogEntries()
      ]);
    } catch (error) {
      console.error('Failed to load initial data from Dexie:', error);
    }
  },

  initializeProject: async (name: string) => {
    try {
      const resp = await fetch('/src/assets/default-seeds.json');
      const seeds = await resp.json();

      const projectId = crypto.randomUUID();
      const newProject: Project = {
        id: projectId,
        title: name,
        currentPhaseId: seeds.phases[0].id
      };

      const newPhases: Phase[] = seeds.phases.map((p: any) => ({
        id: p.id,
        name: p.name,
        orderIndex: p.orderIndex,
        status: p.orderIndex === 0 ? 'ACTIVE' : 'LOCKED',
        notes: ''
      }));

      const newChecklists: ChecklistItem[] = [];
      seeds.phases.forEach((p: any) => {
        p.checklist_bullets.forEach((bullet: string) => {
          newChecklists.push({
            id: crypto.randomUUID(),
            phaseId: p.id,
            label: bullet,
            isCompleted: false
          });
        });
      });

      await db.transaction('rw', db.projects, db.phases, db.checklists, async () => {
        await db.projects.add(newProject);
        await db.phases.bulkAdd(newPhases);
        await db.checklists.bulkAdd(newChecklists);
      });

      await get().loadInitialData();
    } catch (error) {
      console.error('Failed to initialize project:', error);
      throw error;
    }
  },

  toggleChecklistItem: async (id: string, isCompleted: boolean) => {
    try {
      await db.checklists.update(id, { isCompleted });
      set((state) => ({
        checklists: state.checklists.map(c => c.id === id ? { ...c, isCompleted } : c)
      }));
    } catch (error) {
      console.error('Failed to toggle checklist item:', error);
    }
  },

  completePhase: async (phaseId: string) => {
    try {
      const state = get();
      const phaseChecks = state.checklists.filter(c => c.phaseId === phaseId);
      if (!phaseChecks.every(c => c.isCompleted)) {
        throw new Error('All checklist items must be completed');
      }

      const currentPhase = state.phases.find(p => p.id === phaseId);
      if (!currentPhase) return;

      const nextPhase = state.phases.find(p => p.orderIndex === currentPhase.orderIndex + 1);

      await db.transaction('rw', db.projects, db.phases, async () => {
        await db.phases.update(phaseId, { status: 'COMPLETED', completedAt: new Date().toISOString() });
        if (nextPhase) {
          await db.phases.update(nextPhase.id, { status: 'ACTIVE' });
          const project = await db.projects.toCollection().first();
          if (project) {
            await db.projects.update(project.id, { currentPhaseId: nextPhase.id });
          }
        }
      });

      await get().loadInitialData();
    } catch (error) {
      console.error('Failed to complete phase:', error);
      throw error;
    }
  },

  updatePhaseNotes: async (phaseId: string, notes: string) => {
    try {
      await db.phases.update(phaseId, { notes });
      set((state) => ({
        phases: state.phases.map(p => p.id === phaseId ? { ...p, notes } : p)
      }));
    } catch (error) {
      console.error('Failed to update phase notes:', error);
    }
  }
});
