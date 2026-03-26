import { useState, useEffect } from 'react';
import MarkdownRenderer from '../shared/MarkdownRenderer';

export default function ClientGuide() {
  const [content, setContent] = useState('');

  useEffect(() => {
    fetch('/src/assets/guide-content.json')
      .then(res => res.json())
      .then(data => {
        if (data['client-management']) setContent(data['client-management'].fullGuide);
      })
      .catch(err => console.error("Failed to load client guide", err));
  }, []);

  return (
    <div className="flex flex-col h-full gap-6 pb-12 max-w-4xl mx-auto w-full">
      <header>
        <h1 className="font-display text-3xl font-bold text-on-background">Client Management Doctrine</h1>
        <p className="font-body text-sm text-on-surface-variant mt-1">Foundational execution mechanics and pushback guidelines.</p>
      </header>

      <div className="bg-surface-container rounded-xl flex-1 p-8 md:p-12 ambient-shadow overflow-y-auto border border-outline-variant/15">
        {content ? (
          <MarkdownRenderer content={content} />
        ) : (
          <div className="animate-pulse flex flex-col gap-4 opacity-50">
            <div className="h-6 bg-surface-container-high rounded w-1/4"></div>
            <div className="h-4 bg-surface-container-high rounded w-full"></div>
            <div className="h-4 bg-surface-container-high rounded w-5/6"></div>
          </div>
        )}
      </div>
    </div>
  );
}
