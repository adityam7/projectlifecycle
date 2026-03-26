import { type StateCreator } from 'zustand';
import { db } from '../db/dexie';
import type { LogEntry } from '../types';
import type { RootState } from './storeTypes';
import { generateUUID } from '../utils/ids';

export interface CommunicationSlice {
  logEntries: LogEntry[];
  loadLogEntries: () => Promise<void>;
  createLogEntry: (payload: Omit<LogEntry, 'id' | 'actionItems'>) => Promise<void>;
  updateLogEntry: (id: string, updates: Partial<LogEntry>) => Promise<void>;
  deleteLogEntry: (id: string) => Promise<void>;
}

export const createCommunicationSlice: StateCreator<RootState, [], [], CommunicationSlice> = (set) => ({
  logEntries: [],

  loadLogEntries: async () => {
    try {
      const logEntries = await db.logEntries.toArray();
      set({ logEntries: logEntries.sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime()) });
    } catch (error) {
      console.error('Failed to load log entries:', error);
    }
  },

  createLogEntry: async (payload) => {
    try {
      const newLogEntry: LogEntry = {
        ...payload,
        id: generateUUID(),
        actionItems: []
      };
      await db.logEntries.add(newLogEntry);
      set((state) => ({ 
        logEntries: [newLogEntry, ...state.logEntries].sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime()) 
      }));
    } catch (error) {
      console.error('Failed to create log entry:', error);
    }
  },

  updateLogEntry: async (id, updates) => {
    try {
      await db.logEntries.update(id, updates);
      set((state) => ({
        logEntries: state.logEntries.map(l => l.id === id ? { ...l, ...updates } : l).sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      }));
    } catch (error) {
      console.error('Failed to update log entry:', error);
    }
  },

  deleteLogEntry: async (id) => {
    try {
      await db.logEntries.delete(id);
      set((state) => ({
        logEntries: state.logEntries.filter(l => l.id !== id)
      }));
    } catch (error) {
      console.error('Failed to delete log entry:', error);
    }
  }
});
