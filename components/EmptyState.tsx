import React from 'react';
import { BoltIcon } from './icons/BoltIcon';

interface EmptyStateProps {
    modeLabel: string;
}

const EmptyState: React.FC<EmptyStateProps> = ({ modeLabel }) => {
  return (
    <div className="flex items-center justify-center gap-6 mt-12 text-gray-300 bg-gray-800/50 border border-gray-700 rounded-lg p-8 shadow-lg shadow-purple-900/30 transition-all duration-300 hover:scale-[1.02] hover:border-purple-500/50 hover:shadow-2xl hover:shadow-purple-500/40">
      <div className="flex-shrink-0">
        <div className="w-16 h-16 bg-purple-900/50 rounded-full flex items-center justify-center border-2 border-purple-800/50">
          <BoltIcon className="h-8 w-8 text-purple-400" />
        </div>
      </div>
      <div>
        <p className="text-lg text-gray-200">
          Ready to generate <span className="font-bold text-purple-400">{modeLabel}</span> ideas.
        </p>
        <p className="mt-1">Enter a topic above to start!</p>
      </div>
    </div>
  );
};

export default EmptyState;