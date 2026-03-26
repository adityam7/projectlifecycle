import { useState } from 'react';
import { useStore } from '../../store/rootStore';
import type { LogEntry } from '../../types';
import CommDetailOverlay from './CommDetailOverlay';

export default function CommunicationLog() {
  const { logEntries, createLogEntry } = useStore();
  
  const [selectedLog, setSelectedLog] = useState<LogEntry | null>(null);
  const [isModalOpen, setModalOpen] = useState(false);
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [type, setType] = useState<LogEntry['type']>('CALL');
  const [summary, setSummary] = useState('');

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!summary.trim()) return;
    await createLogEntry({ date, type, summary });
    setModalOpen(false);
    setSummary('');
  };

  return (
    <div className="flex flex-col h-full gap-6 pb-12">
      <header className="flex justify-between items-center">
        <div>
          <h1 className="font-display text-3xl font-bold text-on-background">Communication Log</h1>
          <p className="font-body text-sm text-on-surface-variant mt-1">Client calls, status updates, and feedback trails.</p>
        </div>
        <button onClick={() => setModalOpen(true)} className="btn-primary">Record Log</button>
      </header>

      <div className="bg-surface-container rounded-xl flex-1 flex flex-col p-6 ambient-shadow">
        <div className="flex flex-col gap-6 overflow-y-auto pr-2">
          {logEntries.length === 0 ? (
            <div className="text-center text-sm text-on-surface-variant py-12 border border-outline-variant/15 border-dashed rounded bg-surface-container-lowest">No communications tracked.</div>
          ) : (
            logEntries.map(log => (
              <div key={log.id} onClick={() => setSelectedLog(log)} className="flex gap-4 p-5 bg-surface-container-low rounded-xl border border-outline-variant/15 group hover:border-outline-variant/30 transition-colors cursor-pointer">
                <div className="flex flex-col items-center shrink-0 w-24">
                  <span className="text-xs font-bold text-on-surface-variant bg-surface-container-highest px-2 py-1 rounded w-full text-center">{log.date}</span>
                  <span className={`text-[10px] mt-2 font-bold uppercase tracking-widest px-2 py-0.5 rounded-full ${
                    log.type === 'CALL' ? 'bg-primary/20 text-primary' :
                    log.type === 'FEEDBACK' ? 'bg-tertiary/20 text-tertiary' :
                    'bg-secondary/20 text-secondary'
                  }`}>{log.type}</span>
                </div>
                
                <div className="flex-1 border-l border-outline-variant/10 pl-5">
                  <p className="text-sm font-body text-on-background whitespace-pre-wrap">{log.summary}</p>
                  
                  <div className="mt-4 pt-3 border-t border-outline-variant/10 flex justify-between items-center">
                    <span className="text-xs text-on-surface-variant">
                      {log.actionItems?.length || 0} Derived Actions
                    </span>
                    <button className="text-xs font-medium text-primary hover:text-primary-fixed transition-colors flex items-center gap-1 bg-primary/10 px-2 py-1 rounded border border-primary/20">
                      View Details
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex justify-center items-center bg-surface/80 glass-panel p-4">
          <form onSubmit={handleAdd} className="bg-surface-container p-8 rounded-xl w-full max-w-lg shadow-2xl flex flex-col gap-4 border border-outline-variant/20">
            <h2 className="text-xl font-display font-bold text-on-background mb-2">Initialize Communication Record</h2>
            
            <div className="flex gap-4">
              <input type="date" value={date} onChange={e=>setDate(e.target.value)} className="bg-surface-container-lowest p-3 rounded text-sm text-on-surface border border-outline-variant/30 focus:ring-1 focus:ring-primary outline-none flex-1" required/>
              <select value={type} onChange={e=>setType(e.target.value as any)} className="bg-surface-container-lowest p-3 rounded text-sm text-on-surface border border-outline-variant/30 focus:ring-1 focus:ring-primary outline-none flex-1">
                <option value="CALL">Sync Call</option>
                <option value="UPDATE">Async Update</option>
                <option value="FEEDBACK">Client Feedback</option>
              </select>
            </div>

            <textarea placeholder="Summarize communication insights logically..." value={summary} onChange={e=>setSummary(e.target.value)} required className="bg-surface-container-lowest p-3 rounded text-sm text-on-surface border border-outline-variant/30 resize-y min-h-[160px] focus:ring-1 focus:ring-primary outline-none"/>

            <div className="flex justify-end gap-3 mt-4">
              <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary">Cancel</button>
              <button type="submit" className="btn-primary">Compile Record</button>
            </div>
          </form>
        </div>
      )}

      {selectedLog && <CommDetailOverlay log={selectedLog} onClose={() => setSelectedLog(null)} />}
    </div>
  );
}
