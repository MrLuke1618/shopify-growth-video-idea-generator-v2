import React from 'react';
import type { AppInfo } from '../types';

interface FooterProps {
    recommendedApps: AppInfo[];
    isLoading: boolean;
}

const Footer: React.FC<FooterProps> = ({ recommendedApps, isLoading }) => {
  const currentYear = new Date().getFullYear();
  const yearString = currentYear > 2025 ? `2025 - ${currentYear}` : '2025';

  return (
    <footer className="w-full bg-gray-950 text-gray-400 py-6">
      <div className="container mx-auto px-4 border-t border-gray-700/50 pt-6 flex flex-col md:flex-row justify-between items-center gap-6">
        <div className="text-center md:text-left">
          <p className="text-sm font-semibold text-gray-300 mb-2">
             {isLoading ? "Finding recommendations..." : "Recommended Avada Apps:"}
          </p>
          {isLoading ? (
               <div className="flex justify-center md:justify-start">
                 <div className="w-5 h-5 border-2 border-t-purple-400 border-gray-600 rounded-full animate-spin"></div>
               </div>
            ) : (
                <div className="grid grid-cols-2 gap-x-6 gap-y-1 justify-items-center md:justify-items-start">
                    {recommendedApps.map((app) => (
                        <a
                        key={app.id}
                        href={app.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sm text-gray-300 hover:text-purple-400 hover:underline transition-colors"
                        aria-label={`Link to ${app.name} on Shopify App Store`}
                        >
                        {app.name}
                        </a>
                    ))}
                </div>
            )}
        </div>
        <div className="text-center md:text-right flex-shrink-0 flex flex-col items-center md:items-end gap-3">
            <div className="flex justify-center gap-x-4 text-sm">
                <a href="https://www.youtube.com/@luke1618gamer" target="_blank" rel="noopener noreferrer" aria-label="YouTube" className="text-gray-400 hover:text-purple-400 hover:underline transition-colors">
                    YouTube
                </a>
                <a href="https://www.tiktok.com/@hoangcao2704" target="_blank" rel="noopener noreferrer" aria-label="TikTok" className="text-gray-400 hover:text-purple-400 hover:underline transition-colors">
                    TikTok
                </a>
                <a href="https://www.linkedin.com/in/hoangminhcao" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn" className="text-gray-400 hover:text-purple-400 hover:underline transition-colors">
                    LinkedIn
                </a>
            </div>
            <p className="text-sm text-gray-200">
            © {yearString} Developed by MrLuke1618. All rights reserved.
            </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;