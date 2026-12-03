import React from 'react';
import type { VideoIdea } from '../types';
import IdeaCard from './IdeaCard';

interface ResultsDisplayProps {
  title: string;
  ideas: VideoIdea[];
  savedIdeasMap: Set<string>;
  onSave: (idea: VideoIdea) => void;
  onRemove: (idea: VideoIdea) => void;
  onExpand: (idea: VideoIdea) => void;
  onSendToStoryboard?: (idea: VideoIdea) => void;
}

const ResultsDisplay: React.FC<ResultsDisplayProps> = ({
  title,
  ideas,
  savedIdeasMap,
  onSave,
  onRemove,
  onExpand,
  onSendToStoryboard,
}) => {
  if (ideas.length === 0) {
    return (
      <section className="mt-6 bg-panel border border-panel-border rounded-xl p-8 text-center text-slate-300">
        <h2 className="text-xl font-bold text-slate-100 mb-2">{title}</h2>
        <p className="text-sm text-slate-400">
          Your Hook Vault is empty. Click "Save to Vault" on any generated concept to pin it here.
        </p>
      </section>
    );
  }

  return (
    <section className="mt-5">
      <div className="flex items-center justify-between gap-2 mb-4">
        <h2 className="text-lg md:text-xl font-extrabold text-slate-100">{title}</h2>
        <span className="text-xs font-bold text-cyan-signal bg-panel border border-panel-border px-2.5 py-1 rounded-full">
          {ideas.length} Concepts
        </span>
      </div>
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        {ideas.map((idea, index) => (
          <IdeaCard
            key={`${idea.title}-${index}`}
            idea={idea}
            index={index}
            isSaved={savedIdeasMap.has(idea.title)}
            onSave={onSave}
            onRemove={onRemove}
            onExpand={onExpand}
            onSendToStoryboard={onSendToStoryboard}
          />
        ))}
      </div>
    </section>
  );
};

export default ResultsDisplay;
