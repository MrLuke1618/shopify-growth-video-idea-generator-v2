import React from 'react';
import { QuestionMarkCircleIcon } from './icons/QuestionMarkCircleIcon';
import { SettingsIcon } from './icons/SettingsIcon';
import { EmailIcon } from './icons/EmailIcon';

interface HeaderProps {
  activeView: 'generated' | 'saved';
  onViewChange: (view: 'generated' | 'saved') => void;
  savedIdeasCount: number;
  onOpenHelpModal: () => void;
  onOpenApiKeyModal: () => void;
  modeDescription: string;
}

const Header: React.FC<HeaderProps> = ({
  activeView,
  onViewChange,
  savedIdeasCount,
  onOpenHelpModal,
  onOpenApiKeyModal,
  modeDescription,
}) => {
  const feedbackSubject = encodeURIComponent('Feedback for Shopify Growth Video Idea Generator');
  const feedbackBody = encodeURIComponent('Hi, I have some feedback about the app:\n\n');
  const mailtoLink = `mailto:hoangcm@avadagroup.com?subject=${feedbackSubject}&body=${feedbackBody}`;

  return (
    <header className="w-full border-b border-panel-border bg-panel/75 backdrop-blur-sm">
      <div className="max-w-[1440px] mx-auto px-4 py-3 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2.5 flex-wrap">
            <h1 className="text-xl md:text-2xl font-extrabold tracking-tight text-slate-50">
              Shopify Growth Video Idea Gen
            </h1>
            <span className="text-[11px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-amber-signal/15 text-amber-signal border border-amber-signal/40">
              Growth Matrix &amp; Hook Vault
            </span>
          </div>
          <p className="mt-0.5 text-xs md:text-sm text-slate-300 truncate">{modeDescription}</p>
        </div>

        <div className="flex flex-wrap items-center justify-between lg:justify-end gap-2.5">
          {/* View Tabs */}
          <div className="flex items-center bg-obsidian p-1 rounded-lg border border-panel-border gap-1">
            <button
              type="button"
              onClick={() => onViewChange('generated')}
              className={`px-3 py-1.5 rounded-md text-xs font-bold transition-colors ${
                activeView === 'generated'
                  ? 'bg-amber-signal text-obsidian'
                  : 'text-slate-300 hover:text-white hover:bg-panel-elevated'
              }`}
            >
              Growth Matrix
            </button>
            <button
              type="button"
              onClick={() => onViewChange('saved')}
              className={`relative flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-bold transition-colors ${
                activeView === 'saved'
                  ? 'bg-cyan-signal text-obsidian'
                  : 'text-slate-300 hover:text-white hover:bg-panel-elevated'
              }`}
            >
              <span>Hook Vault</span>
              <span
                className={`px-1.5 py-0.5 rounded-full text-[10px] font-extrabold ${
                  activeView === 'saved'
                    ? 'bg-obsidian text-cyan-signal'
                    : 'bg-panel-elevated text-cyan-signal border border-panel-border'
                }`}
              >
                {savedIdeasCount}
              </span>
            </button>
          </div>

          {/* Action Icons */}
          <div className="flex items-center gap-1.5">
            <a
              href={mailtoLink}
              className="text-slate-300 hover:text-amber-signal transition-colors bg-panel-elevated border border-panel-border p-2 rounded-lg"
              aria-label="Send feedback"
              title="Send Feedback"
            >
              <EmailIcon />
            </a>
            <button
              type="button"
              onClick={onOpenApiKeyModal}
              className="text-slate-300 hover:text-amber-signal transition-colors bg-panel-elevated border border-panel-border p-2 rounded-lg"
              aria-label="Open BYOK API key settings"
              title="Gemini BYOK Settings"
            >
              <SettingsIcon />
            </button>
            <button
              type="button"
              onClick={onOpenHelpModal}
              className="text-slate-300 hover:text-cyan-signal transition-colors bg-panel-elevated border border-panel-border p-2 rounded-lg"
              aria-label="Open help guide"
              title="Guide"
            >
              <QuestionMarkCircleIcon />
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
