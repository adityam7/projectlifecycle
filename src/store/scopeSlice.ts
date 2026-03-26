import { type StateCreator } from 'zustand';
import { db } from '../db/dexie';
import type { ScopeChange } from '../types';
import type { RootState } from './storeTypes';
import { generateUUID } from '../utils/ids';

export interface ScopeSlice {
  scopeChanges: ScopeChange[];
  loadScopeChanges: () => Promise<void>;
  createScopeChange: (payload: Omit<ScopeChange, 'id'>) => Promise<void>;
  updateScopeChange: (id: string, updates: Partial<ScopeChange>) => Promise<void>;
  deleteScopeChange: (id: string) => Promise<void>;
}

export const createScopeSlice: StateCreator<RootState, [], [], ScopeSlice> = (set) => ({
  scopeChanges: [],

  loadScopeChanges: async () => {
    try {
      const scopeChanges = await db.scopeChanges.toArray();
      set({ scopeChanges });
    } catch (error) {
      console.error('Failed to load scope changes:', error);
    }
  },

  createScopeChange: async (payload) => {
    try {
      const newScopeChange: ScopeChange = {
        ...payload,
        id: generateUUID()
      };
      await db.scopeChanges.add(newScopeChange);
      set((state) => ({ scopeChanges: [...state.scopeChanges, newScopeChange] }));
    } catch (error) {
      console.error('Failed to create scope change:', error);
    }
  },

  updateScopeChange: async (id, updates) => {
    try {
      await db.scopeChanges.update(id, updates);
      set((state) => ({
        scopeChanges: state.scopeChanges.map(s => s.id === id ? { ...s, ...updates } : s)
      }));
    } catch (error) {
      console.error('Failed to update scope change:', error);
    }
  },

  deleteScopeChange: async (id) => {
    try {
      await db.scopeChanges.delete(id);
      set((state) => ({
        scopeChanges: state.scopeChanges.filter(s => s.id !== id)
      }));
    } catch (error) {
      console.error('Failed to delete scope change:', error);
    }
  }
});
