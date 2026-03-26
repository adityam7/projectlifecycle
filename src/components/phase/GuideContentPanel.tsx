import { useState, useEffect } from 'react';
import MarkdownRenderer from '../shared/MarkdownRenderer';
import FullGuideOverlay from './FullGuideOverlay';

export default function GuideContentPanel({ phaseId }: { phaseId: string }) {
  const [content, setContent] = useState<{ summary: string; fullGuide: string } | null>(null);
  const [isOverlayOpen, setOverlayOpen] = useState(false);

  useEffect(() => {
    fetch('/src/assets/guide-content.json')
      .then(res => res.json())
      .then(data => {
        if (data[phaseId]) setContent(data[phaseId]);
      })
      .catch(err => console.error("Failed to load guide content", err));
  }, [phaseId]);

  return (
    <>
      <div className="bg-surface-container p-6 rounded-xl flex flex-col h-full relative group transition-all">
        <h2 className="font-label text-xs uppercase tracking-wider text-on-surface-variant mb-4 border-b border-[#40485d]/15 pb-2 shrink-0">
          Strategic Objectives
        </h2>
        
        <div className="flex-1 overflow-y-auto pr-2 pb-4">
          {content ? (
            <MarkdownRenderer content={content.summary} />
          ) : (
            <div className="animate-pulse flex flex-col gap-3 opacity-50">
              <div className="h-4 bg-surface-container-high rounded w-1/3"></div>
              <div className="h-4 bg-surface-container-high rounded w-full"></div>
              <div className="h-4 bg-surface-container-high rounded w-5/6"></div>
            </div>
          )}
        </div>

        <button 
          onClick={() => setOverlayOpen(true)}
          className="mt-2 shrink-0 w-full py-3 bg-surface-container-low hover:bg-surface-container-highest border border-outline-variant/15 text-primary text-sm font-medium rounded-lg transition-colors flex items-center justify-center gap-2"
        >
          <span>Expand Full Phase Guide</span>
          <span className="opacity-70">↗</span>
        </button>
      </div>

      {isOverlayOpen && content && (
        <FullGuideOverlay 
          fullMarkdown={content.fullGuide} 
          onClose={() => setOverlayOpen(false)} 
        />
      )}
    </>
  );
}
