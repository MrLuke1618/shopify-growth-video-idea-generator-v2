import React from 'react';
import { BoltIcon } from './icons/BoltIcon';

interface EmptyStateProps {
  modeLabel: string;
}

const EmptyState: React.FC<EmptyStateProps> = ({ modeLabel }) => {
  return (
    <div className="h-full min-h-0 flex flex-col items-center justify-center gap-5 text-[#CBD5E1] bg-[#090D16] border border-[#1E293B] rounded-xl p-6">
      <div className="flex flex-col sm:flex-row items-center gap-4">
        <div className="relative flex-shrink-0 w-14 h-14 bg-[#131B2E] rounded-2xl flex items-center justify-center border border-[#34D399]/50 shadow-lg shadow-[#34D399]/10">
          <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-[#34D399] animate-ping" />
          <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-[#34D399]" />
          <BoltIcon className="h-7 w-7 text-[#34D399] animate-pulse" />
        </div>
        <div className="text-center sm:text-left">
          <p className="text-lg font-extrabold text-white">
            Growth Matrix Ready · <span className="text-[#34D399]">{modeLabel}</span>
          </p>
          <p className="mt-1 text-xs sm:text-sm text-[#94A3B8] max-w-md">
            Enter a topic on the left, pick a one-click prompt, or press{' '}
            <kbd className="px-1.5 py-0.5 rounded bg-[#05070B] border border-[#1E293B] text-xs font-mono text-[#34D399]">
              P
            </kbd>{' '}
            for presets.
          </p>
        </div>
      </div>

      {/* Live Preview Concept Cards */}
      <div className="w-full max-w-lg grid grid-cols-3 gap-2.5">
        {['01 · HOOK ANGLE', '02 · PAIN POINT', '03 · CTA SCRIPT'].map((label, idx) => (
          <div
            key={label}
            className="rounded-lg bg-[#05070B] border border-[#1E293B] p-3 space-y-2"
          >
            <div className="flex items-center justify-between">
              <span className="font-mono text-[10px] font-bold text-[#34D399]">{label}</span>
              <span
                className="w-1.5 h-1.5 rounded-full bg-[#34D399] animate-pulse"
                style={{ animationDelay: `${idx * 200}ms` }}
              />
            </div>
            <div className="h-1.5 rounded bg-[#131B2E] w-full animate-pulse" />
            <div className="h-1.5 rounded bg-[#131B2E] w-3/4" />
          </div>
        ))}
      </div>
    </div>
  );
};

export default EmptyState;
