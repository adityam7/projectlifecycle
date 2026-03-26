import { useEffect } from 'react';
import MarkdownRenderer from '../shared/MarkdownRenderer';

export default function FullGuideOverlay({ fullMarkdown, onClose }: { fullMarkdown: string; onClose: () => void }) {
  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, []);

  return (
    <div className="fixed inset-0 z-50 flex justify-center items-center bg-surface/90 glass-panel p-4 md:p-8">
      <div className="w-full max-w-4xl h-full bg-surface-container shadow-2xl flex flex-col rounded-2xl overflow-hidden animate-in fade-in slide-in-from-bottom-8 duration-200">
        
        <div className="flex justify-between items-center p-6 border-b border-outline-variant/20 bg-surface-container-low shrink-0">
          <h2 className="font-display text-xl font-bold text-on-background">System Knowledge Base</h2>
          <button 
            onClick={onClose}
            className="w-8 h-8 flex justify-center items-center rounded-full bg-surface text-on-surface-variant hover:text-error-container hover:bg-error-container/20 transition-all font-body"
          >
            ✕
          </button>
        </div>
        
        <div className="p-8 md:p-12 overflow-y-auto flex-1 relative bg-surface-container">
          <div className="max-w-3xl mx-auto pb-20">
            <MarkdownRenderer content={fullMarkdown} />
          </div>
        </div>
        
      </div>
    </div>
  );
}
