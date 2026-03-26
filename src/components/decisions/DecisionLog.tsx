import { useState } from 'react';
import { useStore } from '../../store/rootStore';

export default function DecisionLog() {
  const { decisions, createDecision } = useStore();
  
  const [isModalOpen, setModalOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [context, setContext] = useState('');
  const [optionsConsidered, setOptions] = useState('');
  const [finalChoice, setChoice] = useState('');
  const [reasoning, setReasoning] = useState('');

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !finalChoice.trim()) return;
    await createDecision({
      title, context, optionsConsidered, finalChoice, reasoning
    });
    setModalOpen(false);
    setTitle(''); setContext(''); setOptions(''); setChoice(''); setReasoning('');
  };

  return (
    <div className="flex flex-col h-full gap-6 pb-12">
      <header className="flex justify-between items-center">
        <div>
          <h1 className="font-display text-3xl font-bold text-on-background">Decision Log</h1>
          <p className="font-body text-sm text-on-surface-variant mt-1">Immutable registry of technical and business agreements.</p>
        </div>
        <button onClick={() => setModalOpen(true)} className="btn-primary">Log Decision</button>
      </header>

      <div className="bg-surface-container rounded-xl flex-1 p-6 ambient-shadow overflow-y-auto">
        {decisions.length === 0 ? (
          <div className="text-center text-sm text-on-surface-variant py-12 border border-outline-variant/15 border-dashed rounded bg-surface-container-lowest">No structural decisions archived.</div>
        ) : (
          <div className="flex flex-col gap-6">
            {decisions.map(d => (
              <div key={d.id} className="bg-surface-container-low p-6 rounded-xl border border-outline-variant/15 flex flex-col md:flex-row gap-6 hover:border-outline-variant/30 transition-colors">
                <div className="md:w-1/3 flex flex-col gap-2 border-b md:border-b-0 md:border-r border-outline-variant/15 pb-4 md:pb-0 md:pr-4">
                  <h3 className="font-display font-bold text-on-background text-lg leading-tight">{d.title}</h3>
                  <p className="text-xs text-on-surface-variant font-label uppercase tracking-widest">{new Date(d.createdAt).toLocaleDateString()}</p>
                  
                  <div className="mt-4 bg-primary-container/20 border border-primary/20 p-4 rounded text-center">
                    <span className="font-label text-xs text-primary uppercase tracking-widest block mb-1">Final Selection</span>
                    <p className="text-base font-bold text-on-background">{d.finalChoice}</p>
                  </div>
                </div>

                <div className="md:w-2/3 flex flex-col gap-5 text-sm font-body bg-surface-container-highest/10 p-4 rounded border border-outline-variant/5">
                  {d.context && (
                    <div>
                      <span className="font-label text-[10px] text-on-surface-variant uppercase tracking-widest block mb-1">Context Outline</span>
                      <p className="text-on-surface opacity-90 leading-relaxed">{d.context}</p>
                    </div>
                  )}
                  {d.optionsConsidered && (
                    <div>
                      <span className="font-label text-[10px] text-on-surface-variant uppercase tracking-widest block mb-1">Options Evaluated</span>
                      <p className="text-on-surface opacity-90 leading-relaxed whitespace-pre-wrap">{d.optionsConsidered}</p>
                    </div>
                  )}
                  {d.reasoning && (
                    <div>
                      <span className="font-label text-[10px] text-on-surface-variant uppercase tracking-widest block mb-1">Execution Reasoning</span>
                      <p className="text-on-surface opacity-90 leading-relaxed border-l-[3px] border-primary/40 pl-3">{d.reasoning}</p>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex justify-center items-center bg-surface/80 glass-panel p-4">
          <form onSubmit={handleAdd} className="bg-surface-container p-8 rounded-xl w-full max-w-2xl shadow-2xl flex flex-col gap-4 border border-outline-variant/20 max-h-[90vh] overflow-y-auto">
            <h2 className="text-xl font-display font-bold text-on-background mb-2">Compile Immutable Decision</h2>
            
            <input placeholder="Decision Title..." value={title} onChange={e=>setTitle(e.target.value)} className="bg-surface-container-lowest p-3 rounded text-sm text-on-surface border border-outline-variant/30 focus:ring-1 focus:ring-primary outline-none" required autoFocus/>
            
            <textarea placeholder="Context (Why are we making this decision right now?)" value={context} onChange={e=>setContext(e.target.value)} className="bg-surface-container-lowest p-3 rounded text-sm text-on-surface border border-outline-variant/30 resize-y min-h-[80px] focus:ring-1 focus:ring-primary outline-none" required/>
            <textarea placeholder="Options Considered (List tradeoffs)" value={optionsConsidered} onChange={e=>setOptions(e.target.value)} className="bg-surface-container-lowest p-3 rounded text-sm text-on-surface border border-outline-variant/30 resize-y min-h-[80px] focus:ring-1 focus:ring-primary outline-none"/>
            <input placeholder="Final Selected Path..." value={finalChoice} onChange={e=>setChoice(e.target.value)} className="bg-surface-container-lowest p-3 rounded text-sm text-secondary font-bold border border-secondary/50 focus:ring-1 focus:ring-secondary outline-none bg-secondary/10" required/>
            <textarea placeholder="Reasoning (Why did we map to this?)" value={reasoning} onChange={e=>setReasoning(e.target.value)} className="bg-surface-container-lowest p-3 rounded text-sm text-on-surface border border-outline-variant/30 resize-y min-h-[100px] focus:ring-1 focus:ring-primary outline-none"/>

            <div className="flex justify-end gap-3 mt-4 pt-4 border-t border-outline-variant/15">
              <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary">Cancel</button>
              <button type="submit" className="btn-primary">Finalize Ledger</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
