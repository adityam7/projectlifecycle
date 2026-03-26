import { type StateCreator } from 'zustand';
import { db } from '../db/dexie';
import type { Risk } from '../types';
import type { RootState } from './storeTypes';
import { generateUUID } from '../utils/ids';

export interface RiskSlice {
  risks: Risk[];
  loadRisks: () => Promise<void>;
  createRisk: (payload: Omit<Risk, 'id'>) => Promise<void>;
  updateRisk: (riskId: string, updates: Partial<Risk>) => Promise<void>;
  deleteRisk: (riskId: string) => Promise<void>;
}

export const createRiskSlice: StateCreator<RootState, [], [], RiskSlice> = (set) => ({
  risks: [],

  loadRisks: async () => {
    try {
      const risks = await db.risks.toArray();
      set({ risks });
    } catch (error) {
      console.error('Failed to load risks:', error);
    }
  },

  createRisk: async (payload) => {
    try {
      const newRisk: Risk = {
        ...payload,
        id: generateUUID()
      };
      await db.risks.add(newRisk);
      set((state) => ({ risks: [...state.risks, newRisk] }));
    } catch (error) {
      console.error('Failed to create risk:', error);
    }
  },

  updateRisk: async (riskId, updates) => {
    try {
      await db.risks.update(riskId, updates);
      set((state) => ({
        risks: state.risks.map(r => r.id === riskId ? { ...r, ...updates } : r)
      }));
    } catch (error) {
      console.error('Failed to update risk:', error);
    }
  },

  deleteRisk: async (riskId) => {
    try {
      await db.risks.delete(riskId);
      set((state) => ({
        risks: state.risks.filter(r => r.id !== riskId)
      }));
    } catch (error) {
      console.error('Failed to delete risk:', error);
    }
  }
});
