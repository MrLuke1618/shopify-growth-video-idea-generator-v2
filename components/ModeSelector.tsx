import React from 'react';
import type { GenerationMode } from '../types';

interface Mode {
  id: GenerationMode;
  label: string;
  description: string;
}

interface ModeGroup {
  title: string;
  modes: Mode[];
}

export const modeGroups: ModeGroup[] = [
  {
    title: 'Core',
    modes: [
      {
        id: 'General',
        label: 'General',
        description: 'A balanced mix of all content types for wide Shopify merchant reach.',
      },
    ],
  },
  {
    title: 'Education',
    modes: [
      {
        id: 'SEO Tutorial',
        label: 'SEO Tutorial',
        description: 'Step-by-step guides and how-to videos for Shopify optimization.',
      },
      {
        id: 'App Deep Dive',
        label: 'App Deep Dive',
        description: 'In-depth tutorials and hidden feature showcases for Avada apps.',
      },
    ],
  },
  {
    title: 'Trust',
    modes: [
      {
        id: 'Success Story',
        label: 'Success Story',
        description: 'Narrative-driven merchant transformations and verified growth results.',
      },
      {
        id: 'Q&A / Myth Busting',
        label: 'Q&A / Myth Busting',
        description: 'Answer merchant objections and debunk common SEO myths.',
      },
    ],
  },
  {
    title: 'Angles',
    modes: [
      {
        id: 'Pain Point Agitator',
        label: 'Pain Point Agitator',
        description: 'Spotlight a costly merchant bottleneck, then present the crisp fix.',
      },
      {
        id: 'Competitive Angle',
        label: 'Competitive Angle',
        description: 'Position Avada as the streamlined choice over manual workflows.',
      },
      {
        id: 'Comparison',
        label: 'Comparison',
        description: 'Compare Avada apps side-by-side or against legacy stacks.',
      },
    ],
  },
  {
    title: 'Timely',
    modes: [
      {
        id: 'Feature Update',
        label: 'Feature Update',
        description: 'Timely breakdowns of new AI/AEO capabilities and product launches.',
      },
      {
        id: 'Seasonal Hooks',
        label: 'Seasonal Hooks',
        description: 'High-urgency BFCM and seasonal traffic sprint video hooks.',
      },
    ],
  },
];

interface ModeSelectorProps {
  currentMode: GenerationMode;
  onModeChange: (mode: GenerationMode) => void;
  disabled: boolean;
}

const ModeSelector: React.FC<ModeSelectorProps> = ({ currentMode, onModeChange, disabled }) => {
  const allModes = modeGroups.flatMap((group) =>
    group.modes.map((m) => ({ ...m, groupTitle: group.title }))
  );

  return (
    <section
      aria-label="Generation Mode Command Ribbon"
      className="shrink-0 bg-[#090D16] border border-[#1E293B] rounded-xl p-3"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
        <div className="flex items-center gap-2">
          <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#34D399]">
            Pipeline A · Step 2 / 5 · Ideation Angle
          </span>
        </div>
        <span className="text-xs font-semibold text-[#34D399]">
          {currentMode}
        </span>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {allModes.map((mode) => {
          const isActive = currentMode === mode.id;
          return (
            <button
              key={mode.id}
              type="button"
              onClick={() => onModeChange(mode.id)}
              disabled={disabled}
              data-guide={mode.description}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all border inline-flex items-center gap-1.5 hover:-translate-y-0.5 ${
                isActive
                  ? 'bg-[#34D399]/20 text-[#34D399] border-[#34D399]/60 shadow-sm'
                  : 'bg-[#131B2E] text-[#CBD5E1] border-[#1E293B] hover:border-[#34D399]/50 hover:text-white'
              } ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
            >
              {isActive && <span className="w-1.5 h-1.5 rounded-full bg-[#34D399] animate-pulse" />}
              <span>{mode.label}</span>
            </button>
          );
        })}
      </div>
    </section>
  );
};

export default ModeSelector;
