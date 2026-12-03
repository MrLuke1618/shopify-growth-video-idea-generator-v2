import React from 'react';
import { BoltIcon } from './icons/BoltIcon';

interface EmptyStateProps {
  modeLabel: string;
}

const EmptyState: React.FC<EmptyStateProps> = ({ modeLabel }) => {
  return (
    <div className="flex flex-col sm:flex-row items-center justify-center gap-5 mt-5 text-slate-200 bg-panel border border-panel-border rounded-xl p-6 shadow-lg">
      <div className="flex-shrink-0 w-14 h-14 bg-amber-signal/15 rounded-xl flex items-center justify-center border border-amber-signal/40">
        <BoltIcon className="h-7 w-7 text-amber-signal" />
      </div>
      <div className="text-center sm:text-left">
        <p className="text-base font-bold text-slate-100">
          Growth Matrix Ready · <span className="text-amber-signal">{modeLabel}</span>
        </p>
        <p className="mt-1 text-sm text-slate-300">
          Enter a topic above, pick a one-click prompt, or press <kbd className="px-1.5 py-0.5 rounded bg-obsidian border border-panel-border text-xs font-mono text-cyan-signal">P</kbd> for DEV-00 presets.
        </p>
      </div>
    </div>
  );
};

export default EmptyState;
