import React, { useState, useRef, useEffect } from 'react';
import { BoltIcon } from './icons/BoltIcon';
import { SwitchHorizontalIcon } from './icons/SwitchHorizontalIcon';
import { UploadIcon } from './icons/UploadIcon';
import { DownloadIcon } from './icons/DownloadIcon';
import { generateTopicSuggestion } from '../services/geminiService';
import type { GenerationMode } from '../types';
import { audienceOptions } from '../data/apps';
import { modeSuggestions } from '../data/suggestions';

interface InputFormProps {
  onSubmit: (topic: string) => void;
  isLoading: boolean;
  audience: string;
  onAudienceChange: (audience: string) => void;
  mode: GenerationMode;
  audienceMode: 'select' | 'custom';
  onAudienceModeChange: (mode: 'select' | 'custom') => void;
  topicValue?: string;
  onTopicChange?: (topic: string) => void;
}

const getPlaceholderForMode = (mode: GenerationMode): string => {
  const placeholders: Record<GenerationMode, string> = {
    'General': 'e.g., "how to write product descriptions that sell"',
    'SEO Tutorial': 'e.g., "step-by-step guide to image ALT text on Shopify"',
    'App Deep Dive': 'e.g., "hidden features of Avada SEO Image Optimizer"',
    'Success Story': 'e.g., "how a store doubled traffic with AI blogs"',
    'Q&A / Myth Busting': 'e.g., "is Shopify SEO really that complicated?"',
    'Pain Point Agitator': 'e.g., "why your Shopify store is slow and losing sales"',
    'Competitive Angle': 'e.g., "Avada SEO vs. manual SEO for new stores"',
    'Comparison': 'e.g., "AI product descriptions vs. hiring a copywriter"',
    'Feature Update': 'e.g., "what is LLMs.txt and why you need it now"',
    'Seasonal Hooks': 'e.g., "how to prep your Shopify SEO for Black Friday"',
  };
  return placeholders[mode] || placeholders['General'];
};

const InputForm: React.FC<InputFormProps> = ({
  onSubmit,
  isLoading,
  audience,
  onAudienceChange,
  mode,
  audienceMode,
  onAudienceModeChange,
  topicValue,
  onTopicChange,
}) => {
  const [localTopic, setLocalTopic] = useState(topicValue ?? '');
  const [isSuggestionLoading, setIsSuggestionLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const currentSuggestions = modeSuggestions[mode] || modeSuggestions['General'];

  useEffect(() => {
    if (typeof topicValue === 'string') {
      setLocalTopic(topicValue);
    }
  }, [topicValue]);

  const setTopic = (next: string) => {
    setLocalTopic(next);
    onTopicChange?.(next);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(localTopic);
  };

  const handleSuggestionClick = (suggestion: string) => {
    setTopic(suggestion);
    onSubmit(suggestion);
  };

  const toggleAudienceMode = () => {
    if (audienceMode === 'select') {
      onAudienceModeChange('custom');
      onAudienceChange('');
    } else {
      onAudienceModeChange('select');
      onAudienceChange(audienceOptions[0].value);
    }
  };

  const handleGenerateSuggestion = async () => {
    setIsSuggestionLoading(true);
    try {
      const audienceToSubmit = audience === 'all' ? '' : audience;
      const suggestion = await generateTopicSuggestion(mode, audienceToSubmit);
      setTopic(suggestion);
    } catch (error) {
      console.error('Failed to generate suggestion:', error);
    } finally {
      setIsSuggestionLoading(false);
    }
  };

  const handleImportClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const validExtensions = ['.txt', '.md'];
    const fileNameParts = file.name.split('.');
    const fileExtension = fileNameParts.length > 1 ? `.${fileNameParts.pop()}` : '';

    if (!validExtensions.includes(fileExtension.toLowerCase())) {
      alert('Invalid file type. Please select a .txt or .md file.');
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target?.result;
      if (typeof text === 'string') {
        setTopic(text);
      }
    };
    reader.readAsText(file);
    if (event.target) event.target.value = '';
  };

  const handleDownloadTemplate = () => {
    const templateContent = `# Video Idea Instruction Template\n\n## Topic\nImprove Shopify speed for fashion stores with large image files.\n\n## Target Audience\nShopify store owners who are new to SEO.`;
    const blob = new Blob([templateContent], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'idea-template.txt';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="w-full space-y-4">
      <form onSubmit={handleSubmit} className="space-y-3">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-stretch">
          <div className="lg:col-span-7">
            <label htmlFor="topic-input" className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1.5">
              Campaign Topic or Strategy Brief Prompt
            </label>
            <textarea
              id="topic-input"
              value={localTopic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder={getPlaceholderForMode(mode)}
              className="w-full p-3 bg-obsidian border border-panel-border rounded-lg text-slate-100 placeholder:text-slate-500 focus:ring-2 focus:ring-amber-signal focus:border-amber-signal transition-colors resize-y"
              rows={2}
              disabled={isLoading}
              aria-label="Main topic input"
            />
          </div>

          <div className="lg:col-span-5 flex flex-col justify-between gap-2">
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="audience-control" className="text-xs font-bold uppercase tracking-wider text-slate-300">
                  Target Merchant Segment
                </label>
                <button
                  type="button"
                  onClick={toggleAudienceMode}
                  disabled={isLoading}
                  className="flex items-center gap-1 text-xs font-semibold text-cyan-signal hover:underline"
                >
                  <SwitchHorizontalIcon />
                  <span>{audienceMode === 'select' ? 'Switch to Custom' : 'Use Preset List'}</span>
                </button>
              </div>
              {audienceMode === 'select' ? (
                <select
                  id="audience-control"
                  value={audience}
                  onChange={(e) => onAudienceChange(e.target.value)}
                  className="w-full p-2.5 bg-obsidian border border-panel-border rounded-lg text-sm text-slate-100 focus:ring-2 focus:ring-cyan-signal focus:border-cyan-signal"
                  disabled={isLoading}
                  aria-label="Select target audience"
                >
                  {audienceOptions.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  id="audience-control"
                  type="text"
                  value={audience}
                  onChange={(e) => onAudienceChange(e.target.value)}
                  placeholder="e.g., handmade jewelry sellers"
                  className="w-full p-2.5 bg-obsidian border border-panel-border rounded-lg text-sm text-slate-100 focus:ring-2 focus:ring-cyan-signal focus:border-cyan-signal"
                  disabled={isLoading}
                  aria-label="Custom target audience"
                />
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleGenerateSuggestion}
                disabled={isLoading || isSuggestionLoading}
                className="flex-1 flex items-center justify-center gap-1.5 py-2.5 px-3 bg-cyan-signal/15 border border-cyan-signal/50 text-cyan-signal hover:bg-cyan-signal hover:text-obsidian rounded-lg text-xs font-bold transition-colors disabled:opacity-50"
              >
                <BoltIcon />
                <span>{isSuggestionLoading ? 'Suggesting...' : 'Suggest Topic'}</span>
              </button>

              <button
                type="submit"
                disabled={isLoading || !localTopic.trim()}
                data-testid="shopify-generate-ideas-btn"
                className="flex-1 flex items-center justify-center gap-1.5 bg-amber-signal hover:brightness-110 disabled:opacity-40 disabled:cursor-not-allowed text-obsidian font-extrabold py-2.5 px-4 rounded-lg transition-all shadow-lg"
              >
                <BoltIcon />
                <span>{isLoading ? 'Generating...' : 'Generate 5 Ideas'}</span>
              </button>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-300 pt-1">
          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={handleImportClick}
              disabled={isLoading}
              className="flex items-center gap-1.5 hover:text-amber-signal transition-colors font-semibold disabled:opacity-50"
            >
              <UploadIcon />
              <span>Import .txt/.md Brief</span>
            </button>
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              className="hidden"
              accept=".txt,.md,text/plain,text/markdown"
            />
            <button
              type="button"
              onClick={handleDownloadTemplate}
              disabled={isLoading}
              className="flex items-center gap-1.5 hover:text-cyan-signal transition-colors font-semibold disabled:opacity-50"
            >
              <DownloadIcon />
              <span>Download Template</span>
            </button>
          </div>
        </div>
      </form>

      <div className="pt-2 border-t border-panel-border">
        <p className="text-xs font-semibold text-slate-400 mb-2">
          Instant One-Click Prompts ({mode}):
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
          {currentSuggestions.map((suggestion) => (
            <button
              key={suggestion}
              type="button"
              onClick={() => handleSuggestionClick(suggestion)}
              disabled={isLoading}
              className="px-3 py-2 bg-obsidian hover:bg-panel-elevated border border-panel-border hover:border-amber-signal/60 rounded-lg text-xs text-slate-200 text-left transition-colors disabled:opacity-50"
            >
              {suggestion}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default InputForm;
