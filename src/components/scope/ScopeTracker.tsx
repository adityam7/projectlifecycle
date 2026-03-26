import { useState } from 'react';
import { useStore } from '../../store/rootStore';

export default function ScopeTracker() {
  const { scopeChanges, createScopeChange, updateScopeChange } = useStore();
  const [description, setDescription] = useState('');
  const [impact, setImpact] = useState<'TIME' | 'COST' | 'BOTH' | 'NONE'>('TIME');

  const pending = scopeChanges.filter(s => s.status === 'PENDING');
  const processed = scopeChanges.filter(s => s.status !== 'PENDING');

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!description.trim()) return;
    await createScopeChange({
      description,
      impact,
      status: 'PENDING'
    });
    setDescription('');
  };

  return (
    <div className="flex flex-col h-full gap-6 pb-12 max-w-6xl mx-auto w-full">
      <header>
        <h1 className="font-display text-3xl font-bold text-on-background">Scope Tracker</h1>
        <p className="font-body text-sm text-on-surface-variant mt-1">Monitor boundary fluctuations and active change requests.</p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-surface-container p-6 rounded-xl border border-outline-variant/15 flex flex-col gap-4 ambient-shadow">
          <h2 className="font-display text-lg font-bold">Request Scope Change</h2>
          <form onSubmit={handleAdd} className="flex flex-col gap-4 h-full">
            <textarea 
              value={description}
              onChange={e=>setDescription(e.target.value)}
              placeholder="Describe the requested feature or boundary shift in detail..." 
              required
              className="bg-surface-container-lowest p-4 rounded text-sm text-on-surface border border-outline-variant/30 resize-none flex-1 min-h-[160px] focus:ring-1 focus:ring-primary outline-none" 
            />
            <div className="flex justify-between items-center bg-surface-container-high rounded p-3">
              <select value={impact} onChange={e=>setImpact(e.target.value as any)} className="bg-surface-container-lowest p-2 rounded text-sm text-on-surface border border-outline-variant/30 focus:outline-none focus:ring-1 focus:ring-primary">
                <option value="TIME">Time Impact</option>
                <option value="COST">Cost Impact</option>
                <option value="BOTH">Time & Cost Impact</option>
                <option value="NONE">No Impact</option>
              </select>
              <button type="submit" className="btn-primary">Submit Request</button>
            </div>
          </form>
        </div>

        <div className="bg-surface-container p-6 rounded-xl flex flex-col ambient-shadow">
          <h2 className="font-display text-lg font-bold mb-4">Pending Review</h2>
          <div className="flex-1 overflow-y-auto flex flex-col gap-3 max-h-[400px]">
            {pending.length === 0 ? (
              <div className="text-on-surface-variant text-sm text-center py-12 border border-outline-variant/15 border-dashed rounded bg-surface-container-lowest">No pending requests in staging.</div>
            ) : (
              pending.map(s => (
                <div key={s.id} className="bg-surface-container-high p-5 rounded-lg flex flex-col gap-4 border-l-[3px] border-tertiary">
                  <p className="text-sm text-on-background leading-relaxed">{s.description}</p>
                  <div className="flex justify-between items-center border-t border-outline-variant/15 pt-3">
                    <span className="text-[10px] font-bold bg-surface-container-lowest px-2 py-1 rounded tracking-widest text-on-surface-variant">{s.impact}</span>
                    <div className="flex gap-4">
                      <button onClick={() => updateScopeChange(s.id, {status: 'REJECTED'})} className="text-xs text-error-container font-medium hover:underline tracking-wide">Decline</button>
                      <button onClick={() => updateScopeChange(s.id, {status: 'APPROVED'})} className="text-xs text-secondary font-medium hover:underline tracking-wide">Authorize</button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      <div className="bg-surface-container p-6 rounded-xl mt-2 ambient-shadow">
         <h2 className="font-display text-lg font-bold mb-4">Processed Scope Logs</h2>
         <div className="flex flex-col gap-2 max-h-[300px] overflow-y-auto pr-2">
            {processed.length === 0 ? (
              <div className="text-on-surface-variant text-sm py-4">No historical records.</div>
            ) : (
              processed.map(s => (
                <div key={s.id} className="flex justify-between items-center bg-surface-container-lowest p-4 rounded border border-outline-variant/10">
                  <p className="text-sm text-on-background line-clamp-1 flex-1 pr-4">{s.description}</p>
                  <span className={`text-[10px] font-bold px-3 py-1 rounded tracking-widest uppercase ${s.status === 'APPROVED' ? 'bg-secondary/10 text-secondary' : 'bg-error-container/10 text-error-container'}`}>{s.status}</span>
                </div>
              ))
            )}
         </div>
      </div>
    </div>
  );
}
