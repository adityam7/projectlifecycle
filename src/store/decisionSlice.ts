import { type StateCreator } from 'zustand';
import { db } from '../db/dexie';
import type { Decision } from '../types';
import type { RootState } from './storeTypes';
import { generateUUID } from '../utils/ids';

export interface DecisionSlice {
  decisions: Decision[];
  loadDecisions: () => Promise<void>;
  createDecision: (payload: Omit<Decision, 'id' | 'createdAt'>) => Promise<void>;
  updateDecision: (id: string, updates: Partial<Decision>) => Promise<void>;
  deleteDecision: (id: string) => Promise<void>;
}

export const createDecisionSlice: StateCreator<RootState, [], [], DecisionSlice> = (set) => ({
  decisions: [],

  loadDecisions: async () => {
    try {
      const decisions = await db.decisions.toArray();
      set({ decisions: decisions.sort((a,b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()) });
    } catch (error) {
      console.error('Failed to load decisions:', error);
    }
  },

  createDecision: async (payload) => {
    try {
      const newDecision: Decision = {
        ...payload,
        id: generateUUID(),
        createdAt: new Date().toISOString()
      };
      await db.decisions.add(newDecision);
      set((state) => ({ 
        decisions: [newDecision, ...state.decisions].sort((a,b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()) 
      }));
    } catch (error) {
      console.error('Failed to create decision:', error);
    }
  },

  updateDecision: async (id, updates) => {
    try {
      await db.decisions.update(id, updates);
      set((state) => ({
        decisions: state.decisions.map(d => d.id === id ? { ...d, ...updates } : d).sort((a,b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      }));
    } catch (error) {
      console.error('Failed to update decision:', error);
    }
  },

  deleteDecision: async (id) => {
    try {
      await db.decisions.delete(id);
      set((state) => ({
        decisions: state.decisions.filter(d => d.id !== id)
      }));
    } catch (error) {
      console.error('Failed to delete decision:', error);
    }
  }
});
