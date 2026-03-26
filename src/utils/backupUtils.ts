import { db } from '../db/dexie';

export async function exportJSON(): Promise<void> {
  const data = {
    projects: await db.projects.toArray(),
    phases: await db.phases.toArray(),
    tasks: await db.tasks.toArray(),
    risks: await db.risks.toArray(),
    checklists: await db.checklists.toArray(),
    logEntries: await db.logEntries.toArray(),
    scopeChanges: await db.scopeChanges.toArray(),
    decisions: await db.decisions.toArray()
  };

  const jsonString = JSON.stringify(data, null, 2);
  const blob = new Blob([jsonString], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  
  const a = document.createElement('a');
  a.href = url;
  const dateStr = new Date().toISOString().split('T')[0];
  a.download = `ProjectBackup_${dateStr}.json`;
  a.click();
  
  URL.revokeObjectURL(url);
}

export async function importJSON(file: File): Promise<void> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    
    reader.onload = async (e) => {
      try {
        const text = e.target?.result as string;
        const data = JSON.parse(text);
        
        const requiredKeys = ['projects', 'phases', 'tasks', 'risks', 'checklists', 'logEntries', 'scopeChanges', 'decisions'];
        const missing = requiredKeys.filter(k => !Array.isArray(data[k]));
        if (missing.length > 0) {
          throw new Error(`Invalid backup format. Missing arrays: ${missing.join(', ')}`);
        }

        await db.transaction('rw', 
          [db.projects, db.phases, db.tasks, 
          db.risks, db.checklists, db.logEntries, 
          db.scopeChanges, db.decisions], 
          async () => {
            if (data.projects.length) await db.projects.bulkPut(data.projects);
            if (data.phases.length) await db.phases.bulkPut(data.phases);
            if (data.tasks.length) await db.tasks.bulkPut(data.tasks);
            if (data.risks.length) await db.risks.bulkPut(data.risks);
            if (data.checklists.length) await db.checklists.bulkPut(data.checklists);
            if (data.logEntries.length) await db.logEntries.bulkPut(data.logEntries);
            if (data.scopeChanges.length) await db.scopeChanges.bulkPut(data.scopeChanges);
            if (data.decisions.length) await db.decisions.bulkPut(data.decisions);
        });
        
        resolve();
      } catch (error) {
        reject(error);
      }
    };
    
    reader.onerror = () => reject(new Error('Failed to read backup file'));
    reader.readAsText(file);
  });
}
