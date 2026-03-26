import { useRef, useState } from 'react';
import { exportJSON, importJSON } from '../../utils/backupUtils';

export default function DataManagementModal({ onClose }: { onClose: () => void }) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleExport = async () => {
    try {
      await exportJSON();
      setSuccess('Data successfully exported to your device.');
      setTimeout(() => setSuccess(''), 3000);
    } catch (e: any) {
      setError(e.message || 'Export failed.');
    }
  };

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    try {
      setIsLoading(true);
      setError(null);
      await importJSON(file);
      setSuccess('Data successfully imported and merged. Rebooting execution engine...');
      setTimeout(() => {
        window.location.reload(); 
      }, 1500);
    } catch (err: any) {
      setError(err.message || 'Import failed. Validate JSON parameter integrity.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex justify-center items-center bg-surface/80 glass-panel p-4">
      <div className="bg-surface-container p-8 rounded-xl w-full max-w-md shadow-2xl flex flex-col gap-6 border border-[#40485d]/20 animate-in fade-in zoom-in-95 duration-200">
        <div className="flex justify-between items-center border-b border-[#40485d]/15 pb-4">
          <h2 className="text-xl font-display font-bold text-on-background">System Data Sync</h2>
          <button onClick={onClose} className="text-on-surface-variant hover:text-error-container transition-colors text-xl leading-none">✕</button>
        </div>

        <div className="flex flex-col gap-4">
          <div className="bg-surface-container-high p-5 rounded-lg border-l-[3px] border-primary space-y-2 ambient-shadow">
            <h3 className="font-bold text-sm text-on-background">Export Node Database</h3>
            <p className="text-xs text-on-surface-variant leading-relaxed mb-4">
              Extract an offline `.json` payload mirroring the entire execution workspace (Task schemas, Logs, Config, Architecture).
            </p>
            <button onClick={handleExport} className="btn-primary w-full text-sm">Download Backup Matrix</button>
          </div>

          <div className="bg-surface-container-high p-5 rounded-lg border-l-[3px] border-secondary space-y-2 ambient-shadow">
            <h3 className="font-bold text-sm text-on-background">Upsert JSON Payload</h3>
            <p className="text-xs text-on-surface-variant leading-relaxed mb-4">
              Transmit an external configuration matrix. The system maps IDs defensively updating state identical to the imported payload without losing external edits.
            </p>
            <input 
              type="file" 
              accept=".json" 
              ref={fileInputRef} 
              onChange={handleImport}
              className="hidden" 
            />
            <button 
              disabled={isLoading}
              onClick={() => fileInputRef.current?.click()} 
              className="w-full text-center py-2.5 bg-secondary text-secondary-container font-bold rounded hover:brightness-110 text-sm transition-all shadow-[0_0_15px_rgba(105,246,184,0.15)] disabled:opacity-50"
            >
              {isLoading ? 'Injecting Payload...' : 'Select Sync File...'}
            </button>
          </div>
        </div>

        {error && <div className="text-xs text-on-error-container bg-error-container p-3 rounded font-body text-center">{error}</div>}
        {success && <div className="text-xs text-secondary bg-secondary/10 p-3 rounded font-body text-center border border-secondary/30 font-bold">{success}</div>}
      </div>
    </div>
  );
}
