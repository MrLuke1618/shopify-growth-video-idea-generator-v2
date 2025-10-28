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

const Header: React.FC<HeaderProps> = ({ activeView, onViewChange, savedIdeasCount, onOpenHelpModal, onOpenApiKeyModal, modeDescription }) => {
  const feedbackSubject = encodeURIComponent("Feedback for Shopify Growth Video Idea Generator");
  const feedbackBody = encodeURIComponent("Hi, I have some feedback about the app:\n\n");
  const mailtoLink = `mailto:hoangcm@avadagroup.com?subject=${feedbackSubject}&body=${feedbackBody}`;
  
  return (
    <header className="text-center mb-4 md:mb-6">
      <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight text-purple-500">
        Shopify Growth Video Idea Generator
      </h1>
      
      <p className="mt-3 text-lg md:text-xl text-balance text-gray-300 max-w-4xl mx-auto">
        {modeDescription}
      </p>

      <div className="mt-8 flex flex-col md:flex-row items-center justify-center gap-y-4 gap-x-8">
        {/* View Tabs */}
        <div className="flex justify-center gap-4">
            <button
                onClick={() => onViewChange('generated')}
                className={`px-4 py-2 rounded-md font-semibold transition-colors ${
                    activeView === 'generated'
                    ? 'bg-purple-600 text-white'
                    : 'bg-gray-700 hover:bg-gray-600 text-gray-100'
                }`}
            >
                Generated Ideas
            </button>
            <button
                onClick={() => onViewChange('saved')}
                className={`relative px-4 py-2 rounded-md font-semibold transition-colors ${
                    activeView === 'saved'
                    ? 'bg-purple-600 text-white'
                    : 'bg-gray-700 hover:bg-gray-600 text-gray-100'
                }`}
            >
                Saved Ideas
                {savedIdeasCount > 0 && (
                    <span className="absolute -top-2 -right-2 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-xs font-bold text-white">
                        {savedIdeasCount}
                    </span>
                )}
            </button>
        </div>
        
        {/* Action Icons */}
        <div className="flex items-center gap-3">
            <a 
              href={mailtoLink}
              className="text-gray-300 hover:text-purple-400 transition-colors bg-gray-700/50 p-2 rounded-full"
              aria-label="Send feedback"
              title="Send Feedback"
            >
               <EmailIcon />
            </a>
             <button 
              onClick={onOpenApiKeyModal}
              className="text-gray-300 hover:text-purple-400 transition-colors bg-gray-700/50 p-2 rounded-full"
              aria-label="Open settings"
              title="Settings"
            >
               <SettingsIcon />
            </button>
            <button 
              onClick={onOpenHelpModal}
              className="text-gray-300 hover:text-purple-400 transition-colors bg-gray-700/50 p-2 rounded-full"
              aria-label="Open help"
              title="Help"
            >
              <QuestionMarkCircleIcon />
            </button>
        </div>
      </div>
    </header>
  );
};

export default Header;