
import { useStore } from '../../store/rootStore';

export default function RiskHighlights() {
  const { risks } = useStore();
  
  const topRisks = risks
    .filter(r => r.status !== 'CLOSED')
    .sort((a, b) => {
      const weights: Record<string, number> = { CRITICAL: 4, HIGH: 3, MEDIUM: 2, LOW: 1 };
      return weights[b.severity] - weights[a.severity];
    })
    .slice(0, 3);

  return (
    <div className="bg-surface-container rounded-xl ambient-shadow flex flex-col border-t-2 border-tertiary">
      <div className="p-6 pb-4 border-b border-[#40485d]/15">
        <h2 className="font-display text-lg font-bold text-on-background">Top Active Risks</h2>
      </div>
      
      <div className="p-6 flex flex-col gap-3">
        {topRisks.length === 0 ? (
          <div className="text-center py-4 text-on-surface-variant font-body text-sm">
            No active risks logged.
          </div>
        ) : (
          topRisks.map(risk => (
            <div key={risk.id} className="bg-surface-container-high p-4 rounded-lg flex flex-col gap-2">
              <div className="flex justify-between items-start gap-4">
                <span className="font-medium text-sm text-on-background leading-tight">{risk.title}</span>
                <span className={`text-[10px] shrink-0 font-bold px-2 py-0.5 rounded-full uppercase tracking-wider ${
                  risk.severity === 'CRITICAL' || risk.severity === 'HIGH' ? 'bg-error-container text-on-error-container' : 'bg-surface-container-lowest text-on-surface-variant'
                }`}>
                  {risk.severity}
                </span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
