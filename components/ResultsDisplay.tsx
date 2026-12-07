import React, { useEffect, useState } from 'react';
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
  const [page, setPage] = useState(0);
  const CARDS_PER_PAGE = 2;
  const totalPages = Math.max(1, Math.ceil(ideas.length / CARDS_PER_PAGE));
  const safePage = Math.min(page, totalPages - 1);
  const visibleIdeas = ideas.slice(
    safePage * CARDS_PER_PAGE,
    safePage * CARDS_PER_PAGE + CARDS_PER_PAGE
  );

  useEffect(() => {
    setPage(0);
  }, [ideas.length, title]);

  if (ideas.length === 0) {
    return (
      <section className="h-full min-h-0 bg-[#090D16] border border-[#1E293B] rounded-xl p-6 flex flex-col items-center justify-center text-center text-[#CBD5E1]">
        <h2 className="text-xl font-bold text-white mb-2">{title}</h2>
        <p className="text-sm text-[#94A3B8] max-w-md">
          Your Hook Vault is empty. Click &quot;Save to Vault&quot; on any generated concept to pin it here.
        </p>
      </section>
    );
  }

  return (
    <section className="h-full min-h-0 bg-[#090D16] border border-[#1E293B] rounded-xl p-4 flex flex-col gap-3 overflow-hidden">
      <div className="shrink-0 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <h2 className="text-base sm:text-lg font-extrabold text-white">{title}</h2>
          <span className="text-xs font-mono font-bold text-[#34D399] bg-[#05070B] border border-[#1E293B] px-2.5 py-0.5 rounded-full">
            {ideas.length} Concepts
          </span>
        </div>

        {totalPages > 1 && (
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={safePage <= 0}
              onClick={() => setPage((p) => Math.max(0, p - 1))}
              data-guide="Show the previous pair of generated video concepts."
              className="px-2.5 py-1 rounded-lg bg-[#131B2E] border border-[#1E293B] text-xs font-bold text-[#CBD5E1] disabled:opacity-40 hover:enabled:border-[#34D399]"
            >
              &lt; Prev
            </button>
            <span className="text-xs font-mono text-[#94A3B8]">
              {safePage + 1} / {totalPages}
            </span>
            <button
              type="button"
              disabled={safePage >= totalPages - 1}
              onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
              data-guide="Show the next pair of generated video concepts."
              className="px-2.5 py-1 rounded-lg bg-[#131B2E] border border-[#1E293B] text-xs font-bold text-[#CBD5E1] disabled:opacity-40 hover:enabled:border-[#34D399]"
            >
              Next &gt;
            </button>
          </div>
        )}
      </div>

      <div className="flex-1 min-h-0 grid grid-cols-1 xl:grid-cols-2 gap-3 overflow-hidden">
        {visibleIdeas.map((idea, localIdx) => {
          const index = safePage * CARDS_PER_PAGE + localIdx;
          return (
            <div key={`${idea.title}-${index}`} className="h-full min-h-0 overflow-hidden">
              <IdeaCard
                idea={idea}
                index={index}
                isSaved={savedIdeasMap.has(idea.title)}
                onSave={onSave}
                onRemove={onRemove}
                onExpand={onExpand}
                onSendToStoryboard={onSendToStoryboard}
              />
            </div>
          );
        })}
      </div>
    </section>
  );
};

export default ResultsDisplay;
