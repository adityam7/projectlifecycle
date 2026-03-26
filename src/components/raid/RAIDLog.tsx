import { useState } from 'react';
import { useStore } from '../../store/rootStore';
import type { Risk } from '../../types';
import RAIDDetailOverlay from './RAIDDetailOverlay';

export default function RAIDLog() {
  const { risks, createRisk, updateRisk } = useStore();
  
  const [selectedRisk, setSelectedRisk] = useState<Risk | null>(null);
  const [isModalOpen, setModalOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [severity, setSeverity] = useState<Risk['severity']>('MEDIUM');
  const [type, setType] = useState<Risk['type']>('RISK');
  const [mitigationPlan, setMitplan] = useState('');

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    await createRisk({
      title,
      description,
      severity,
      type,
      mitigationPlan,
      status: 'OPEN'
    });
    setModalOpen(false);
    setTitle('');
    setDescription('');
    setMitplan('');
  };

  return (
    <div className="flex flex-col h-full gap-6 pb-12">
      <header className="flex justify-between items-center">
        <div>
          <h1 className="font-display text-3xl font-bold text-on-background">RAID Log</h1>
          <p className="font-body text-sm text-on-surface-variant mt-1">Risks, Actions, Issues, Decisions</p>
        </div>
        <button onClick={() => setModalOpen(true)} className="btn-primary">Log Entry</button>
      </header>

      <div className="bg-surface-container rounded-xl flex-1 flex flex-col overflow-hidden">
        <div className="overflow-x-auto min-h-[500px]">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-outline-variant/15 text-xs font-label uppercase tracking-wider text-on-surface-variant bg-surface-container-low">
                <th className="p-4 font-normal">Type</th>
                <th className="p-4 font-normal">Title</th>
                <th className="p-4 font-normal">Severity</th>
                <th className="p-4 font-normal">Status</th>
                <th className="p-4 font-normal text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {risks.length === 0 ? (
                <tr>
                  <td colSpan={5} className="p-8 text-center text-sm text-on-surface-variant border-dashed border border-outline-variant/15 m-4">No RAID items logged.</td>
                </tr>
              ) : (
                risks.map(r => (
                  <tr key={r.id} onClick={() => setSelectedRisk(r)} className="border-b border-outline-variant/5 bg-surface-container-highest/20 hover:bg-surface-container-highest/50 transition-colors group cursor-pointer">
                    <td className="p-4 text-xs font-bold text-on-surface-variant">{r.type}</td>
                    <td className="p-4 max-w-sm">
                      <p className="font-medium text-sm text-on-background">{r.title}</p>
                      {r.description && <p className="text-xs text-on-surface-variant mt-1 line-clamp-1">{r.description}</p>}
                    </td>
                    <td className="p-4">
                      <span className={`text-[10px] font-bold px-2 py-1 rounded uppercase tracking-widest ${
                        r.severity === 'CRITICAL' ? 'bg-error-container text-on-error-container' : 
                        r.severity === 'HIGH' ? 'bg-error-container/50 text-error-container' :
                        'bg-surface-container-lowest text-on-surface-variant'
                      }`}>{r.severity}</span>
                    </td>
                    <td className="p-4">
                      <select 
                        value={r.status}
                        onChange={(e) => updateRisk(r.id, { status: e.target.value as any })}
                        className="bg-surface-container border border-outline-variant/30 text-xs px-2 py-1 rounded focus:outline-none focus:ring-1 focus:ring-primary text-on-surface"
                      >
                        <option value="OPEN">Open</option>
                        <option value="MITIGATED">Mitigated</option>
                        <option value="CLOSED">Closed</option>
                      </select>
                    </td>
                    <td className="p-4 text-right flex justify-end gap-2">
                      <button className="text-xs bg-surface-container-low hover:bg-surface-container-highest px-3 py-1.5 rounded transition-all text-primary border border-primary/20">
                        View Details
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex justify-center items-center bg-surface/80 glass-panel p-4">
          <form onSubmit={handleAdd} className="bg-surface-container p-8 rounded-xl w-full max-w-lg shadow-2xl flex flex-col gap-4 border border-outline-variant/20">
            <h2 className="text-xl font-display font-bold text-on-background mb-2">Log New RAID Item</h2>
            
            <input placeholder="Title" value={title} onChange={e=>setTitle(e.target.value)} className="bg-surface-container-lowest p-3 rounded text-sm text-on-surface border border-outline-variant/30 focus:outline-none focus:ring-1 focus:ring-primary" required autoFocus/>
            
            <div className="flex gap-4">
              <select value={type} onChange={e=>setType(e.target.value as any)} className="bg-surface-container-lowest p-3 rounded text-sm text-on-surface border border-outline-variant/30 flex-1 focus:outline-none focus:ring-1 focus:ring-primary">
                <option value="RISK">Risk</option>
                <option value="ACTION">Action</option>
                <option value="ISSUE">Issue</option>
                <option value="DECISION">Decision</option>
              </select>
              <select value={severity} onChange={e=>setSeverity(e.target.value as any)} className="bg-surface-container-lowest p-3 rounded text-sm text-on-surface border border-outline-variant/30 flex-1 focus:outline-none focus:ring-1 focus:ring-primary">
                <option value="LOW">Low</option>
                <option value="MEDIUM">Medium</option>
                <option value="HIGH">High</option>
                <option value="CRITICAL">Critical</option>
              </select>
            </div>

            <textarea placeholder="Description detail..." value={description} onChange={e=>setDescription(e.target.value)} className="bg-surface-container-lowest p-3 rounded text-sm text-on-surface border border-outline-variant/30 resize-y min-h-[100px] focus:outline-none focus:ring-1 focus:ring-primary"/>
            <textarea placeholder="Mitigation Plan / Next Steps" value={mitigationPlan} onChange={e=>setMitplan(e.target.value)} className="bg-surface-container-lowest p-3 rounded text-sm text-on-surface border border-outline-variant/30 resize-y h-[80px] focus:outline-none focus:ring-1 focus:ring-primary"/>

            <div className="flex justify-end gap-3 mt-4">
              <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary">Cancel</button>
              <button type="submit" className="btn-primary">Save Entry</button>
            </div>
          </form>
        </div>
      )}

      {selectedRisk && <RAIDDetailOverlay risk={selectedRisk} onClose={() => setSelectedRisk(null)} />}
    </div>
  );
}
