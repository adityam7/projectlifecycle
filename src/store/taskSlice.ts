import { type StateCreator } from 'zustand';
import { db } from '../db/dexie';
import type { Task } from '../types';
import type { RootState } from './storeTypes';
import { generateUUID } from '../utils/ids';

export interface TaskSlice {
  tasks: Task[];
  loadTasks: () => Promise<void>;
  createTask: (payload: Omit<Task, 'id' | 'createdAt'>) => Promise<void>;
  updateTask: (taskId: string, updates: Partial<Task>) => Promise<void>;
  updateTaskStatus: (taskId: string, status: Task['status']) => Promise<void>;
  deleteTask: (taskId: string) => Promise<void>;
  spawnTaskFromCommLog: (logId: string, title: string) => Promise<string>;
  spawnTaskFromRisk: (riskId: string, title: string) => Promise<string>;
}

export const createTaskSlice: StateCreator<RootState, [], [], TaskSlice> = (set, get) => ({
  tasks: [],

  loadTasks: async () => {
    try {
      const tasks = await db.tasks.toArray();
      set({ tasks });
    } catch (error) {
      console.error('Failed to load tasks:', error);
    }
  },

  createTask: async (payload) => {
    try {
      const newTask: Task = {
        ...payload,
        id: generateUUID(),
        createdAt: new Date().toISOString()
      };
      await db.tasks.add(newTask);
      set((state) => ({ tasks: [...state.tasks, newTask] }));
    } catch (error) {
      console.error('Failed to create task:', error);
    }
  },

  updateTask: async (taskId, updates) => {
    try {
      await db.tasks.update(taskId, updates);
      set((state) => ({
        tasks: state.tasks.map(t => t.id === taskId ? { ...t, ...updates } : t)
      }));
    } catch (error) {
      console.error('Failed to update task:', error);
    }
  },
  
  updateTaskStatus: async (taskId, status) => {
    await get().updateTask(taskId, { status });
  },

  deleteTask: async (taskId) => {
    try {
      await db.tasks.delete(taskId);
      set((state) => ({
        tasks: state.tasks.filter(t => t.id !== taskId)
      }));
    } catch (error) {
      console.error('Failed to delete task:', error);
    }
  },

  spawnTaskFromCommLog: async (logId, title) => {
    const taskId = generateUUID();
    const newTask: Task = {
      id: taskId,
      sourceType: 'COMMUNICATION',
      sourceId: logId,
      title,
      description: '',
      status: 'TODO',
      priority: 'MEDIUM',
      dueDate: new Date().toISOString().split('T')[0],
      createdAt: new Date().toISOString()
    };

    try {
      await db.transaction('rw', db.tasks, db.logEntries, async () => {
        await db.tasks.add(newTask);
        const log = await db.logEntries.get(logId);
        if (log) {
          const actionItems = [...(log.actionItems || []), taskId];
          await db.logEntries.update(logId, { actionItems });
        }
      });
      set((state) => ({ tasks: [...state.tasks, newTask] }));
      await get().loadLogEntries(); 
      return taskId;
    } catch (error) {
      console.error('Failed to spawn task from comm log:', error);
      throw error;
    }
  },

  spawnTaskFromRisk: async (riskId, title) => {
    const taskId = generateUUID();
    const newTask: Task = {
      id: taskId,
      sourceType: 'RAID',
      sourceId: riskId,
      title,
      description: '',
      status: 'TODO',
      priority: 'MEDIUM',
      dueDate: new Date().toISOString().split('T')[0],
      createdAt: new Date().toISOString()
    };

    try {
      await db.tasks.add(newTask);
      set((state) => ({ tasks: [...state.tasks, newTask] }));
      return taskId;
    } catch (error) {
      console.error('Failed to spawn task from risk:', error);
      throw error;
    }
  }
});
