import { useState } from 'react';
import { useStore } from '../../store/rootStore';

interface Props {
  onComplete: () => void;
}

export default function InitialSetup({ onComplete }: Props) {
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { initializeProject } = useStore();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    setLoading(true);
    setError(null);
    try {
      await initializeProject(name.trim());
      onComplete();
    } catch (err: any) {
      setError(err.message || 'Failed to scaffold the database. Missing seeds?');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-surface flex flex-col items-center justify-center p-6">
      <div className="w-full max-w-md bg-surface-container p-8 rounded-xl ambient-shadow glass-panel">
        <h1 className="font-display text-3xl font-bold mb-2">Project Terminal</h1>
        <p className="font-body text-on-surface-variant text-sm mb-8">
          Initialize your offline project workspace. This action will scaffold 4 execution phases based on your master strategy.
        </p>

        <form onSubmit={handleSubmit} className="flex flex-col gap-6">
          <div className="space-y-2">
            <label className="font-label text-on-surface-variant text-xs uppercase tracking-wider">
              Project Designation
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Project Apollo"
              className="w-full bg-surface-container-lowest text-on-surface p-3 rounded font-body focus:outline-none focus:ring-1 focus:ring-primary transition-all"
              autoFocus
              required
            />
          </div>

          {error && (
            <div className="p-3 bg-error-container text-on-error-container text-sm rounded font-body">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={!name.trim() || loading}
            className="btn-primary w-full py-3 mt-4 text-center tracking-wide"
          >
            {loading ? 'Bootstrapping...' : 'Initialize Workspace'}
          </button>
        </form>
      </div>
    </div>
  );
}
