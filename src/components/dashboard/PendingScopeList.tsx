
import { useStore } from '../../store/rootStore';

export default function PendingScopeList() {
  const { scopeChanges } = useStore();
  const pending = scopeChanges.filter(s => s.status === 'PENDING');

  return (
    <div className="bg-surface-container rounded-xl ambient-shadow flex flex-col">
      <div className="p-6 pb-4 border-b border-[#40485d]/15">
        <h2 className="font-display text-lg font-bold text-on-background">Pending Scope Changes</h2>
      </div>
      
      <div className="p-6 flex flex-col gap-3">
        {pending.length === 0 ? (
          <div className="text-center py-4 text-on-surface-variant font-body text-sm bg-surface-container-low rounded border border-[#40485d]/15 border-dashed">
            Scope is fully aligned.
          </div>
        ) : (
          pending.map(scope => (
            <div key={scope.id} className="bg-surface-container-low p-4 rounded-lg border border-[#40485d]/15 flex flex-col gap-3">
              <p className="text-sm text-on-background line-clamp-2">{scope.description}</p>
              <div className="flex items-center gap-2 mt-auto">
                <span className="text-[10px] font-bold bg-surface-container-highest text-on-surface-variant px-2 py-1 rounded tracking-widest uppercase">
                  {scope.impact} Impact
                </span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
