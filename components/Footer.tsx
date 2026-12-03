import React from 'react';
import type { AppInfo } from '../types';

interface FooterProps {
  recommendedApps: AppInfo[];
  isLoading: boolean;
}

const Footer: React.FC<FooterProps> = ({ recommendedApps, isLoading }) => {
  return (
    <section
      aria-label="Recommended Avada Shopify Apps"
      className="w-full bg-panel/70 border-t border-panel-border text-slate-300 py-4"
    >
      <div className="max-w-[1440px] mx-auto px-4 flex flex-col md:flex-row justify-between items-center gap-4">
        <div className="flex flex-wrap items-center justify-center md:justify-start gap-x-5 gap-y-2">
          <span className="text-xs font-bold uppercase tracking-wider text-amber-signal">
            {isLoading ? 'Matching Avada Apps...' : 'Recommended Shopify Apps:'}
          </span>
          {isLoading ? (
            <div className="w-4 h-4 border-2 border-t-amber-signal border-panel-border rounded-full animate-spin" />
          ) : (
            recommendedApps.map((app) => (
              <a
                key={app.id}
                href={app.url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-semibold text-slate-200 hover:text-cyan-signal hover:underline transition-colors"
                aria-label={`Link to ${app.name} on Shopify App Store`}
              >
                {app.name}
              </a>
            ))
          )}
        </div>

        <div className="flex items-center gap-4 text-xs">
          <a
            href="https://www.youtube.com/@luke1618gamer"
            target="_blank"
            rel="noopener noreferrer"
            className="text-slate-300 hover:text-amber-signal transition-colors"
          >
            YouTube
          </a>
          <a
            href="https://www.tiktok.com/@hoangcao2704"
            target="_blank"
            rel="noopener noreferrer"
            className="text-slate-300 hover:text-amber-signal transition-colors"
          >
            TikTok
          </a>
          <a
            href="https://www.linkedin.com/in/hoangminhcao"
            target="_blank"
            rel="noopener noreferrer"
            className="text-slate-300 hover:text-amber-signal transition-colors"
          >
            LinkedIn
          </a>
        </div>
      </div>
    </section>
  );
};

export default Footer;
