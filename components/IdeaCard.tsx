import React, { useState } from 'react';
import type { VideoIdea, BlogPost } from '../types';
import { BoltIcon } from './icons/BoltIcon';
import { ClipboardIcon } from './icons/ClipboardIcon';
import { DownloadIcon } from './icons/DownloadIcon';
import { CheckIcon } from './icons/CheckIcon';
import { MarkdownIcon } from './icons/MarkdownIcon';
import { TextFileIcon } from './icons/TextFileIcon';

interface IdeaCardProps {
  idea: VideoIdea;
  index: number;
  isSaved: boolean;
  onSave: (idea: VideoIdea) => void;
  onRemove: (idea: VideoIdea) => void;
  onExpand: (idea: VideoIdea) => void;
  onSendToStoryboard?: (idea: VideoIdea) => void;
}

const blogPostToString = (blog: BlogPost | string): string => {
  if (typeof blog === 'string') return blog;
  let content = `Title: ${blog.title}\n\nIntroduction: ${blog.introduction}\n\n`;
  blog.sections.forEach((section) => {
    content += `${section.heading}\n${section.points.map((p) => `- ${p}`).join('\n')}\n\n`;
  });
  content += `Conclusion: ${blog.conclusion}`;
  return content;
};

function computeCtrScore(idea: VideoIdea): number {
  let score = 78;
  if (idea.hook.length > 35 && idea.hook.length < 150) score += 7;
  if (idea.keyPoints.length >= 4) score += 5;
  if (idea.script) score += 5;
  if (idea.thumbnails && idea.thumbnails.length > 0) score += 3;
  if (/\d/.test(idea.title)) score += 2;
  return Math.min(99, score);
}

const IdeaCard: React.FC<IdeaCardProps> = ({
  idea,
  index,
  isSaved,
  onSave,
  onRemove,
  onExpand,
  onSendToStoryboard,
}) => {
  const [isCopied, setIsCopied] = useState(false);
  const ctrScore = computeCtrScore(idea);
  const keywordTags = idea.keywords
    .split(',')
    .map((k) => k.trim())
    .filter(Boolean)
    .slice(0, 5);

  const handleSaveClick = () => {
    if (isSaved) {
      onRemove(idea);
    } else {
      onSave(idea);
    }
  };

  const formatIdeaForCopy = (target: VideoIdea, includeExpansions = true): string => {
    let output = `Idea #${index + 1}\n\nVideo Title:\n${target.title}\n\nHook:\n"${target.hook}"\n\nKey Points:\n${target.keyPoints
      .map((p, i) => `${i + 1}) ${p}`)
      .join('\n')}\n\nVisuals/B-roll:\n${target.visuals}\n\nKeywords:\n${target.keywords}\n\nCTA:\n${target.cta}\n\n`;

    if (includeExpansions) {
      if (target.repurposed) {
        output += `--- REPURPOSED ---\n${blogPostToString(target.repurposed.blog)}\n\nTikTok:\n${target.repurposed.tiktok}\n\n`;
      }
      if (target.thumbnails) {
        output += `--- THUMBNAILS ---\n${target.thumbnails
          .map((t, i) => `Thumbnail ${i + 1}: ${t.text} (${t.style})`)
          .join('\n')}\n\n`;
      }
      if (target.script) {
        output += `--- SCRIPT: ${target.script.title} ---\n${target.script.scenes
          .map((s) => `Scene ${s.scene} (${s.timestamp}): ${s.visuals}\nDialogue: ${s.dialogue}`)
          .join('\n\n')}`;
      }
    }
    return output;
  };

  const formatIdeaForMarkdown = (target: VideoIdea): string => {
    let output = `# Idea #${index + 1}: ${target.title}\n\n## Hook\n> ${target.hook}\n\n## Key Points\n${target.keyPoints
      .map((p) => `- ${p}`)
      .join('\n')}\n\n## Visuals/B-roll\n${target.visuals}\n\n## Keywords\n\`${target.keywords}\`\n\n## CTA\n**${target.cta}**\n\n`;
    if (target.script) {
      output += `## Script: ${target.script.title}\n\n${target.script.scenes
        .map((s) => `**Scene ${s.scene} (${s.timestamp}):** ${s.visuals}\n\n*${s.dialogue}*`)
        .join('\n\n')}`;
    }
    return output;
  };

  const handleCopyToClipboard = () => {
    navigator.clipboard
      .writeText(formatIdeaForCopy(idea))
      .then(() => {
        setIsCopied(true);
        setTimeout(() => setIsCopied(false), 2200);
      })
      .catch((err) => console.error('Failed to copy:', err));
  };

  const createDownload = (content: string, mimeType: string, extension: string) => {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    const safeTitle = idea.title.toLowerCase().replace(/[^a-z0-9]/g, '-').substring(0, 50);
    a.download = `video-idea-${safeTitle}.${extension}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <article className="bg-panel border border-panel-border hover:border-amber-signal/60 rounded-xl shadow-lg transition-colors flex flex-col">
      <div className="p-5 flex-grow space-y-4">
        {/* Card Header + Badges + Export */}
        <div className="flex flex-wrap items-start justify-between gap-2 pb-3 border-b border-panel-border">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="px-2.5 py-0.5 rounded-full text-xs font-extrabold bg-amber-signal/15 text-amber-signal border border-amber-signal/40">
              CONCEPT #{index + 1}
            </span>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-cyan-signal/15 text-cyan-signal border border-cyan-signal/40">
              CTR {ctrScore}/100
            </span>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <button
              type="button"
              onClick={handleCopyToClipboard}
              className="p-1.5 rounded-md text-slate-300 hover:text-white hover:bg-panel-elevated transition-colors"
              title={isCopied ? 'Copied!' : 'Copy Idea'}
              aria-label="Copy idea"
            >
              {isCopied ? <CheckIcon /> : <ClipboardIcon />}
            </button>
            <button
              type="button"
              onClick={() => createDownload(formatIdeaForCopy(idea), 'text/plain', 'txt')}
              className="p-1.5 rounded-md text-slate-300 hover:text-white hover:bg-panel-elevated transition-colors"
              title="Download TXT"
              aria-label="Download TXT"
            >
              <TextFileIcon />
            </button>
            <button
              type="button"
              onClick={() => createDownload(formatIdeaForMarkdown(idea), 'text/markdown', 'md')}
              className="p-1.5 rounded-md text-slate-300 hover:text-white hover:bg-panel-elevated transition-colors"
              title="Download Markdown"
              aria-label="Download Markdown"
            >
              <MarkdownIcon />
            </button>
            <button
              type="button"
              onClick={() => createDownload(JSON.stringify(idea, null, 2), 'application/json', 'json')}
              className="p-1.5 rounded-md text-slate-300 hover:text-white hover:bg-panel-elevated transition-colors"
              title="Download JSON"
              aria-label="Download JSON"
            >
              <DownloadIcon />
            </button>
            <button
              type="button"
              onClick={handleSaveClick}
              className={`px-3 py-1 text-xs font-bold rounded-full transition-colors border ${
                isSaved
                  ? 'bg-cyan-signal text-obsidian border-cyan-signal'
                  : 'bg-panel-elevated text-slate-200 border-panel-border hover:border-cyan-signal'
              }`}
              aria-label={isSaved ? 'Remove from Hook Vault' : 'Save to Hook Vault'}
            >
              {isSaved ? '✓ In Vault' : 'Save to Vault'}
            </button>
          </div>
        </div>

        {/* Title & Hook */}
        <div>
          <h3 className="text-lg font-extrabold text-slate-50 leading-snug">{idea.title}</h3>
          <div className="mt-2.5 p-3 rounded-lg bg-obsidian border-l-4 border-amber-signal">
            <span className="text-[11px] font-bold uppercase tracking-wider text-amber-signal block mb-0.5">
              3-Second Opening Hook
            </span>
            <p className="text-sm text-slate-100 italic">"{idea.hook}"</p>
          </div>
        </div>

        {/* Talking Points */}
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Key Talking Points</span>
          <ul className="mt-1.5 space-y-1 text-sm text-slate-200 list-disc list-inside">
            {idea.keyPoints.map((point, i) => (
              <li key={i}>{point}</li>
            ))}
          </ul>
        </div>

        {/* Visuals & CTA */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div className="p-2.5 rounded-lg bg-obsidian border border-panel-border">
            <span className="font-bold text-cyan-signal block mb-1">Visuals / B-Roll</span>
            <p className="text-slate-300 leading-relaxed">{idea.visuals}</p>
          </div>
          <div className="p-2.5 rounded-lg bg-obsidian border border-panel-border">
            <span className="font-bold text-amber-signal block mb-1">Conversion CTA</span>
            <p className="text-slate-300 leading-relaxed">{idea.cta}</p>
          </div>
        </div>

        {/* Keyword Chips */}
        <div className="flex flex-wrap gap-1.5">
          {keywordTags.map((tag) => (
            <span
              key={tag}
              className="px-2 py-0.5 rounded bg-panel-elevated border border-panel-border text-[11px] font-mono text-cyan-signal"
            >
              {tag}
            </span>
          ))}
        </div>
      </div>

      {/* Card Footer Actions */}
      <div className="bg-obsidian/70 mt-auto p-3.5 rounded-b-xl border-t border-panel-border flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 flex-wrap">
          {idea.repurposed && (
            <span className="text-[11px] font-bold bg-emerald-500/15 text-emerald-300 border border-emerald-500/40 px-2 py-0.5 rounded-full">
              Blog/TikTok
            </span>
          )}
          {idea.thumbnails && (
            <span className="text-[11px] font-bold bg-cyan-signal/15 text-cyan-signal border border-cyan-signal/40 px-2 py-0.5 rounded-full">
              Thumbnails
            </span>
          )}
          {idea.script && (
            <span className="text-[11px] font-bold bg-amber-signal/15 text-amber-signal border border-amber-signal/40 px-2 py-0.5 rounded-full">
              Script Ready
            </span>
          )}
        </div>

        <div className="flex items-center gap-2 ml-auto">
          {onSendToStoryboard && (
            <button
              type="button"
              onClick={() => onSendToStoryboard(idea)}
              className="px-3 py-1.5 rounded-lg text-xs font-bold bg-panel-elevated border border-cyan-signal/50 text-cyan-signal hover:bg-cyan-signal hover:text-obsidian transition-colors"
            >
              Send to Step 3 →
            </button>
          )}
          <button
            type="button"
            onClick={() => onExpand(idea)}
            data-testid={`expand-idea-btn-${index}`}
            className="flex items-center justify-center gap-1.5 bg-amber-signal hover:brightness-110 text-obsidian font-extrabold py-1.5 px-3.5 rounded-lg text-xs transition-all"
          >
            <BoltIcon />
            <span>Expand &amp; Script</span>
          </button>
        </div>
      </div>
    </article>
  );
};

export default IdeaCard;
