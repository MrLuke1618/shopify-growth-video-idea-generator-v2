import React, { useState, useEffect, useRef, useCallback } from 'react';
import InputForm from './components/InputForm';
import ResultsDisplay from './components/ResultsDisplay';
import LoadingSpinner from './components/LoadingSpinner';
import HelpModal from './components/HelpModal';
import ApiKeyModal from './components/ApiKeyModal';
import ModeSelector, { modeGroups } from './components/ModeSelector';
import ExpandIdeaModal from './components/ExpandIdeaModal';
import EmptyState from './components/EmptyState';
import { EcosystemHudShell } from './components/hud/EcosystemHudShell';
import { BoltIcon } from './components/icons/BoltIcon';
import {
  generateVideoIdeas,
  repurposeVideoIdea,
  generateThumbnailIdeas,
  generateScript,
  generateThumbnailImage,
  generateAppRecommendations,
  researchKeywords,
  subscribeAiFallbackNotice,
} from './services/geminiService';
import type {
  VideoIdea,
  GenerationMode,
  AppInfo,
  ScriptTemplateId,
  KeywordResearchResult,
} from './types';
import {
  getSavedIdeas,
  saveIdea,
  removeIdea,
  createSavedIdeasMap,
  getYoutubeChannelHandle,
  saveYoutubeChannelHandle,
} from './utils/localStorage';
import { audienceOptions, allApps } from './data/apps';
import {
  EcosystemBar,
  DevSandboxModal,
  useDevSandboxHotkey,
  emitEcosystemXp,
  getEcosystemApp,
  createHandoffEnvelope,
  buildHandoffUrl,
  downloadMissionCartridge,
  BYOK_STORAGE_KEY,
  XP_UPDATED_EVENT,
  type HandoffEnvelope,
  type DevSandboxPreset,
} from './bridge';

function snapshotNonByokLocalStorage(): Record<string, string> {
  const snapshot: Record<string, string> = {};
  if (typeof window === 'undefined') return snapshot;
  try {
    for (let i = 0; i < window.localStorage.length; i += 1) {
      const key = window.localStorage.key(i);
      if (key && key !== BYOK_STORAGE_KEY) {
        const val = window.localStorage.getItem(key);
        if (val !== null) {
          snapshot[key] = val;
        }
      }
    }
  } catch {
    // Ignore storage access errors
  }
  return snapshot;
}

function restoreNonByokLocalStorage(snapshot: Record<string, string>): void {
  if (typeof window === 'undefined') return;
  try {
    const keysToRemove: string[] = [];
    for (let i = 0; i < window.localStorage.length; i += 1) {
      const key = window.localStorage.key(i);
      if (key && key !== BYOK_STORAGE_KEY && !Object.prototype.hasOwnProperty.call(snapshot, key)) {
        keysToRemove.push(key);
      }
    }
    keysToRemove.forEach((key) => window.localStorage.removeItem(key));
    Object.entries(snapshot).forEach(([key, val]) => {
      window.localStorage.setItem(key, val);
    });
    window.dispatchEvent(new CustomEvent(XP_UPDATED_EVENT));
  } catch {
    // Ignore storage access errors
  }
}

interface SandboxSnapshot {
  videoIdeas: VideoIdea[];
  savedIdeas: VideoIdea[];
  view: 'generated' | 'saved';
  mode: GenerationMode;
  audience: string;
  audienceMode: 'select' | 'custom';
  topicDraft: string;
  activeMissionTitle: string | null;
  storage: Record<string, string>;
}

const App: React.FC = () => {
  const [videoIdeas, setVideoIdeas] = useState<VideoIdea[]>([]);
  const [savedIdeas, setSavedIdeas] = useState<VideoIdea[]>([]);
  const [savedIdeasMap, setSavedIdeasMap] = useState<Set<string>>(new Set());
  const [view, setView] = useState<'generated' | 'saved'>('generated');
  const [loadingMessage, setLoadingMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [aiNotice, setAiNotice] = useState<string | null>(null);
  const [mode, setMode] = useState<GenerationMode>('General');
  const [audience, setAudience] = useState(audienceOptions[0].value);
  const [audienceMode, setAudienceMode] = useState<'select' | 'custom'>('select');
  const [topicDraft, setTopicDraft] = useState<string>('');
  const [activeMissionTitle, setActiveMissionTitle] = useState<string | null>(null);
  const [recommendedApps, setRecommendedApps] = useState<AppInfo[]>(allApps);
  const [isRecommendationLoading, setIsRecommendationLoading] = useState(false);
  const [youtubeChannel, setYoutubeChannel] = useState<string | null>(null);

  const [isHelpModalOpen, setIsHelpModalOpen] = useState(false);
  const [isApiKeyModalOpen, setIsApiKeyModalOpen] = useState(false);
  const [expandingIdea, setExpandingIdea] = useState<VideoIdea | null>(null);

  // [P] DEV-00 Sandbox state + clean snapshot/restore
  const [isSandboxOpen, setIsSandboxOpen] = useState(false);
  const sandboxSnapshotRef = useRef<SandboxSnapshot | null>(null);

  const openSandbox = useCallback(() => {
    if (!sandboxSnapshotRef.current) {
      sandboxSnapshotRef.current = {
        videoIdeas: JSON.parse(JSON.stringify(videoIdeas)),
        savedIdeas: JSON.parse(JSON.stringify(savedIdeas)),
        view,
        mode,
        audience,
        audienceMode,
        topicDraft,
        activeMissionTitle,
        storage: snapshotNonByokLocalStorage(),
      };
    }
    setIsSandboxOpen(true);
  }, [videoIdeas, savedIdeas, view, mode, audience, audienceMode, topicDraft, activeMissionTitle]);

  const restoreFromSandbox = useCallback(() => {
    const snap = sandboxSnapshotRef.current;
    if (snap) {
      setVideoIdeas(snap.videoIdeas);
      setSavedIdeas(snap.savedIdeas);
      setView(snap.view);
      setMode(snap.mode);
      setAudience(snap.audience);
      setAudienceMode(snap.audienceMode);
      setTopicDraft(snap.topicDraft);
      setActiveMissionTitle(snap.activeMissionTitle);
      setAiNotice(null);
      setError(null);
      restoreNonByokLocalStorage(snap.storage);
      sandboxSnapshotRef.current = null;
    }
  }, []);

  const handleToggleSandbox = useCallback(
    (nextOpen: boolean) => {
      if (nextOpen) {
        openSandbox();
      } else {
        restoreFromSandbox();
        setIsSandboxOpen(false);
      }
    },
    [openSandbox, restoreFromSandbox]
  );

  useDevSandboxHotkey(isSandboxOpen, handleToggleSandbox);

  useEffect(() => {
    return subscribeAiFallbackNotice((notice) => {
      setAiNotice(notice);
    });
  }, []);

  useEffect(() => {
    const ideasFromStorage = getSavedIdeas();
    setSavedIdeas(ideasFromStorage);
    const channelFromStorage = getYoutubeChannelHandle();
    setYoutubeChannel(channelFromStorage);
  }, []);

  useEffect(() => {
    setSavedIdeasMap(createSavedIdeasMap(savedIdeas));
  }, [savedIdeas]);

  useEffect(() => {
    if (audienceMode === 'select') {
      setIsRecommendationLoading(false);
      if (audience === 'all' || !audience) {
        setRecommendedApps(allApps);
      } else {
        const filtered = allApps.filter((app) => app.tags.includes(audience));
        setRecommendedApps(filtered);
      }
      return;
    }

    if (audience.trim().length < 5) {
      setRecommendedApps(allApps);
      return;
    }

    setIsRecommendationLoading(true);
    const handler = setTimeout(async () => {
      try {
        const recommendedIds = await generateAppRecommendations(audience);
        const newRecommendedApps = allApps.filter((app) => recommendedIds.includes(app.id));
        setRecommendedApps(newRecommendedApps.length > 0 ? newRecommendedApps : allApps);
      } catch (e) {
        console.error('Failed to get AI recommendations:', e);
        setRecommendedApps(allApps);
      } finally {
        setIsRecommendationLoading(false);
      }
    }, 800);

    return () => clearTimeout(handler);
  }, [audience, audienceMode]);

  const handleGenerate = async (topic: string) => {
    if (!topic.trim()) {
      setError('Please enter a topic.');
      return;
    }

    setTopicDraft(topic);
    setLoadingMessage('Synthesizing Growth Matrix concepts...');
    setError(null);
    setAiNotice(null);
    setVideoIdeas([]);
    setView('generated');

    try {
      const audienceToSubmit = audience === 'all' ? '' : audience;
      const ideas = await generateVideoIdeas(topic, mode, audienceToSubmit);
      setVideoIdeas(ideas);
      emitEcosystemXp('shopify-growth-video-idea-generator-v2', 45, `Generated ${ideas.length} video ideas`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unknown error occurred.');
      console.error(err);
    } finally {
      setLoadingMessage(null);
    }
  };

  const handleSaveIdea = (idea: VideoIdea) => {
    const updatedIdeas = saveIdea(idea);
    setSavedIdeas(updatedIdeas);
    emitEcosystemXp('shopify-growth-video-idea-generator-v2', 15, `Saved "${idea.title.slice(0, 40)}"`);
  };

  const handleRemoveIdea = (idea: VideoIdea) => {
    const updatedIdeas = removeIdea(idea);
    setSavedIdeas(updatedIdeas);
  };

  const updateIdeaInState = (updatedIdea: VideoIdea, updateData: Partial<VideoIdea>) => {
    const finalIdea = { ...updatedIdea, ...updateData };
    const updateList = (list: VideoIdea[]) =>
      list.map((idea) => (idea.title === finalIdea.title ? finalIdea : idea));

    setVideoIdeas((current) => updateList(current));

    if (savedIdeasMap.has(finalIdea.title)) {
      const updatedSavedIdeas = updateList(savedIdeas);
      setSavedIdeas(updatedSavedIdeas);
      saveIdea(finalIdea);
    }

    setExpandingIdea(finalIdea);
  };

  const handleRepurpose = async (idea: VideoIdea) => {
    const content = await repurposeVideoIdea(idea);
    updateIdeaInState(idea, { repurposed: content });
    emitEcosystemXp('shopify-growth-video-idea-generator-v2', 20, `Repurposed "${idea.title.slice(0, 40)}"`);
  };

  const handleGenerateThumbnails = async (idea: VideoIdea) => {
    const thumbnails = await generateThumbnailIdeas(idea);
    updateIdeaInState(idea, { thumbnails });
    emitEcosystemXp('shopify-growth-video-idea-generator-v2', 20, `Generated thumbnails`);
  };

  const handleGenerateScript = async (
    idea: VideoIdea,
    isFaceless: boolean,
    scriptLength: string,
    customLength: string,
    scriptTemplate: ScriptTemplateId
  ) => {
    const script = await generateScript(idea, false, isFaceless, scriptLength, customLength, scriptTemplate);
    updateIdeaInState(idea, { script });
    emitEcosystemXp('shopify-growth-video-idea-generator-v2', 25, `Wrote video script`);
  };

  const handleGenerateThumbnailImage = async (idea: VideoIdea, thumbnailIndex: number) => {
    if (!idea.thumbnails || !idea.thumbnails[thumbnailIndex]) return;
    const targetThumbnail = idea.thumbnails[thumbnailIndex];
    const imageUrl = await generateThumbnailImage(targetThumbnail, false);

    const updatedThumbnails = idea.thumbnails.map((thumb, index) =>
      index === thumbnailIndex ? { text: thumb.text, style: thumb.style, imageUrl } : thumb
    );
    updateIdeaInState(idea, { thumbnails: updatedThumbnails });
  };

  const handleRetryThumbnailImage = async (idea: VideoIdea, thumbnailIndex: number) => {
    if (!idea.thumbnails || !idea.thumbnails[thumbnailIndex]) return;

    const clearedThumbnails = idea.thumbnails.map((thumb, index) =>
      index === thumbnailIndex ? { text: thumb.text, style: thumb.style } : thumb
    );
    updateIdeaInState(idea, { thumbnails: clearedThumbnails });

    const targetThumbnail = clearedThumbnails[thumbnailIndex];
    const imageUrl = await generateThumbnailImage(targetThumbnail, true);

    const updatedThumbnails = clearedThumbnails.map((thumb, index) =>
      index === thumbnailIndex ? { ...thumb, imageUrl } : thumb
    );
    updateIdeaInState(idea, { thumbnails: updatedThumbnails });
  };

  const handleRegenerateAll = async (
    idea: VideoIdea,
    isFaceless: boolean,
    scriptLength: string,
    customLength: string,
    scriptTemplate: ScriptTemplateId
  ) => {
    const [repurposed, thumbnails, script] = await Promise.all([
      repurposeVideoIdea(idea, true),
      generateThumbnailIdeas(idea, true),
      generateScript(idea, true, isFaceless, scriptLength, customLength, scriptTemplate),
    ]);
    const thumbnailsWithoutImages = thumbnails.map(({ text, style }) => ({ text, style }));
    updateIdeaInState(idea, { repurposed, thumbnails: thumbnailsWithoutImages, script });
  };

  const handleKeywordResearch = async (topic: string): Promise<KeywordResearchResult[]> => {
    return await researchKeywords(topic, youtubeChannel);
  };

  const handleSetYoutubeChannel = (handle: string) => {
    const sanitizedHandle = handle.trim().startsWith('@') ? handle.trim() : `@${handle.trim()}`;
    if (sanitizedHandle === '@') {
      saveYoutubeChannelHandle('');
      setYoutubeChannel(null);
    } else {
      saveYoutubeChannelHandle(sanitizedHandle);
      setYoutubeChannel(sanitizedHandle);
    }
  };

  const buildVideoConceptEnvelopePayload = useCallback(
    (selectedIdea?: VideoIdea) => {
      const targetIdea = selectedIdea ?? expandingIdea ?? videoIdeas[0] ?? savedIdeas[0];
      const fallbackTopic = topicDraft || 'Shopify Store Speed & SEO Optimization';

      if (!targetIdea) {
        return {
          title: `${mode} Concept: ${fallbackTopic.slice(0, 50)}`,
          missionType: 'video-concept' as const,
          xpEarned: 50,
          payload: {
            title: fallbackTopic,
            hook: 'Most Shopify stores lose high intent buyers before the product page even renders.',
            keyPoints: ['Diagnose mobile speed leak', 'Compress assets cleanly', 'Verify JSON LD schema'],
            visuals: 'Shopify Admin screen recording + Core Web Vitals overlay',
            keywords: '#shopifyseo, #avadacommerce, #cro',
            cta: 'Run your free storefront audit today',
            mode,
            audience,
            scriptText: `Scene 1: Most Shopify stores lose high intent buyers before the product page even renders. Scene 2: Audit mobile speed and compress hero assets cleanly. Scene 3: Run your free storefront audit today.`,
          },
        };
      }

      const scriptLines = targetIdea.script
        ? targetIdea.script.scenes
            .map((s) => `Scene ${s.scene} (${s.timestamp}): ${s.visuals} | VO: ${s.dialogue}`)
            .join('\n')
        : `Scene 1: ${targetIdea.hook}\nScene 2: ${targetIdea.keyPoints.join('. ')}\nScene 3: ${targetIdea.cta}`;

      return {
        title: targetIdea.title,
        missionType: 'video-concept' as const,
        xpEarned: 50,
        payload: {
          title: targetIdea.title,
          hook: targetIdea.hook,
          keyPoints: targetIdea.keyPoints,
          visuals: targetIdea.visuals,
          keywords: targetIdea.keywords,
          cta: targetIdea.cta,
          mode,
          audience,
          script: targetIdea.script ?? null,
          scriptText: scriptLines,
          thumbnails: targetIdea.thumbnails ?? [],
        },
      };
    },
    [audience, expandingIdea, mode, savedIdeas, topicDraft, videoIdeas]
  );

  const handleSendIdeaToStoryboard = (idea: VideoIdea) => {
    const nextApp = getEcosystemApp('storyboard-ai');
    if (!nextApp) return;
    const built = buildVideoConceptEnvelopePayload(idea);
    const envelope = createHandoffEnvelope({
      sourceApp: 'shopify-growth-video-idea-generator-v2',
      targetApp: nextApp.id,
      pipeline: 'A',
      missionType: 'video-concept',
      title: built.title,
      payload: built.payload,
      xpEarned: 50,
    });
    const { url, exceededLimit } = buildHandoffUrl(nextApp.liveUrl, envelope);
    emitEcosystemXp('shopify-growth-video-idea-generator-v2', 35, `Sent concept to ${nextApp.title}`);
    if (exceededLimit) {
      downloadMissionCartridge(envelope);
    }
    window.open(url, '_blank');
  };

  const handleApplyInboundHandoff = useCallback((envelope: HandoffEnvelope) => {
    const p = envelope.payload || {};
    const topicFromBrief = String(
      p.suggestedTopic ?? p.campaignGoal ?? p.usp ?? p.title ?? envelope.title ?? ''
    ).trim();
    const audienceFromBrief = String(p.targetAudience ?? p.audience ?? '').trim();

    if (topicFromBrief) {
      setTopicDraft(topicFromBrief);
    }
    if (audienceFromBrief) {
      setAudienceMode('custom');
      setAudience(audienceFromBrief);
    }
    setActiveMissionTitle(envelope.title || `Mission from ${envelope.sourceApp}`);
    setAiNotice(`Mission Brief "${envelope.title}" loaded into Topic & Audience controls.`);
  }, []);

  const sandboxPresets: DevSandboxPreset[] = [
    {
      id: 'shopify-speed-hooks',
      label: 'Shopify Speed & Image SEO Sprint',
      description: 'Loads a high-converting SEO Tutorial scenario and generates 5 Matrix concepts.',
      onApply: () => {
        setMode('SEO Tutorial');
        setAudienceMode('select');
        setAudience('scaling');
        setTopicDraft('How to boost Shopify mobile speed to 95+ without breaking theme visuals');
        void handleGenerate('How to boost Shopify mobile speed to 95+ without breaking theme visuals');
      },
    },
    {
      id: 'bfcm-pain-agitator',
      label: 'BFCM Checkout Recovery Hooks',
      description: 'Switches to Seasonal Hooks & generates Black Friday video ideas immediately.',
      onApply: () => {
        setMode('Seasonal Hooks');
        setAudienceMode('custom');
        setAudience('DTC fashion merchants preparing for BFCM traffic');
        setTopicDraft('Pre-BFCM Shopify SEO & page speed checklist');
        void handleGenerate('Pre-BFCM Shopify SEO & page speed checklist');
      },
    },
  ];

  const getCurrentModeInfo = (): { label: string; description: string } => {
    for (const group of modeGroups) {
      const foundMode = group.modes.find((m) => m.id === mode);
      if (foundMode) return { label: foundMode.label, description: foundMode.description };
    }
    return {
      label: 'General',
      description: 'Turn Pipeline A Strategy Briefs into high-CTR Shopify growth video concepts and scripts.',
    };
  };

  const { label: currentModeLabel, description: currentModeDescription } = getCurrentModeInfo();

  const headerCenter = (
    <nav className="flex items-center gap-1 rounded-xl border border-[#1E293B] bg-[#05070B] p-1">
      <button
        type="button"
        onClick={() => setView('generated')}
        data-guide="View freshly generated Shopify video concepts and send any card to Storyboard AI (Step 3)."
        className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
          view === 'generated'
            ? 'bg-[#34D399]/20 text-[#34D399] border border-[#34D399]/50'
            : 'text-[#CBD5E1] hover:text-white border border-transparent'
        }`}
      >
        Growth Matrix ({videoIdeas.length})
      </button>
      <button
        type="button"
        onClick={() => setView('saved')}
        data-guide="Open your Hook Vault to review, expand, or export saved video concepts."
        className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
          view === 'saved'
            ? 'bg-[#34D399]/20 text-[#34D399] border border-[#34D399]/50'
            : 'text-[#CBD5E1] hover:text-white border border-transparent'
        }`}
      >
        Hook Vault ({savedIdeas.length})
      </button>
    </nav>
  );

  const headerRight = (
    <div className="flex items-center gap-1.5">
      <button
        type="button"
        onClick={() => setIsApiKeyModalOpen(true)}
        data-guide="Configure your optional Gemini API key for live custom video ideation."
        className="min-h-[34px] px-2.5 rounded-lg border border-[#1E293B] bg-[#05070B] hover:border-[#34D399]/60 text-xs font-semibold text-[#CBD5E1] hover:text-white transition"
      >
        API Key
      </button>
      <button
        type="button"
        onClick={() => setIsHelpModalOpen(true)}
        data-guide="Open the Ideation Guide modal for Pipeline A Step 2 tips and shortcuts."
        className="min-h-[34px] px-2.5 rounded-lg border border-[#1E293B] bg-[#05070B] hover:border-[#334155] text-xs font-semibold text-[#CBD5E1] hover:text-white transition"
      >
        Guide
      </button>
    </div>
  );

  return (
    <>
      <EcosystemHudShell
        title="Shopify Video Gen"
        wing="growth-ops"
        badgeIcon={<BoltIcon />}
        topStrip={
          <EcosystemBar
            appId="shopify-growth-video-idea-generator-v2"
            pipeline="A"
            onBuildHandoff={() => buildVideoConceptEnvelopePayload()}
            onApplyHandoff={handleApplyInboundHandoff}
            onOpenSandbox={openSandbox}
          />
        }
        headerCenter={headerCenter}
        headerRight={headerRight}
        defaultGuide={currentModeDescription}
      >
        <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-12 gap-3 overflow-hidden">
          {/* Left Command Column: Angle Ribbon + Topic Deck */}
          <div className="lg:col-span-5 h-full min-h-0 flex flex-col gap-2.5 overflow-hidden">
            <ModeSelector currentMode={mode} onModeChange={setMode} disabled={!!loadingMessage} />

            <section className="flex-1 min-h-0 bg-[#090D16] border border-[#1E293B] rounded-xl p-3.5 overflow-hidden flex flex-col">
              <InputForm
                onSubmit={handleGenerate}
                isLoading={!!loadingMessage}
                audience={audience}
                onAudienceChange={setAudience}
                mode={mode}
                audienceMode={audienceMode}
                onAudienceModeChange={setAudienceMode}
                topicValue={topicDraft}
                onTopicChange={setTopicDraft}
              />
            </section>
          </div>

          {/* Right Concept Matrix / Hook Vault Column */}
          <div className="lg:col-span-7 h-full min-h-0 flex flex-col gap-2.5 overflow-hidden">
            {activeMissionTitle && (
              <div className="shrink-0 px-3.5 py-2 rounded-xl bg-[#34D399]/10 border border-[#34D399]/40 flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="px-2 py-0.5 rounded bg-[#34D399] text-[#05070B] font-extrabold text-[10px] uppercase shrink-0">
                    Active Strategy Brief
                  </span>
                  <span className="font-semibold text-white truncate">{activeMissionTitle}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveMissionTitle(null)}
                  data-guide="Clear the active Step 1 Strategy Brief tag from this workspace."
                  className="text-xs text-[#CBD5E1] hover:text-white underline shrink-0"
                >
                  Clear Tag
                </button>
              </div>
            )}

            {aiNotice && (
              <div
                role="status"
                className="shrink-0 px-3.5 py-2 rounded-xl bg-[#34D399]/10 border border-[#34D399]/40 text-[#34D399] text-xs flex items-center justify-between gap-2"
              >
                <span className="truncate">{aiNotice}</span>
                <button
                  type="button"
                  onClick={() => setAiNotice(null)}
                  data-guide="Dismiss this status message."
                  className="text-[#CBD5E1] hover:text-white text-xs font-bold shrink-0"
                >
                  Dismiss
                </button>
              </div>
            )}

            {error && (
              <div className="shrink-0 p-3 rounded-xl bg-rose-950/60 border border-rose-500/70 text-rose-200 text-xs text-center">
                {error}
              </div>
            )}

            <div className="flex-1 min-h-0 overflow-hidden flex flex-col">
              {loadingMessage && (
                <div className="flex-1 min-h-0 bg-[#090D16] border border-[#1E293B] rounded-xl flex items-center justify-center p-6">
                  <LoadingSpinner message={loadingMessage} />
                </div>
              )}

              {!loadingMessage && view === 'generated' && videoIdeas.length > 0 && (
                <ResultsDisplay
                  title="Growth Matrix Concepts"
                  ideas={videoIdeas}
                  savedIdeasMap={savedIdeasMap}
                  onSave={handleSaveIdea}
                  onRemove={handleRemoveIdea}
                  onExpand={setExpandingIdea}
                  onSendToStoryboard={handleSendIdeaToStoryboard}
                />
              )}

              {!loadingMessage && view === 'generated' && videoIdeas.length === 0 && !error && (
                <EmptyState modeLabel={currentModeLabel} />
              )}

              {!loadingMessage && view === 'saved' && (
                <ResultsDisplay
                  title="Hook Vault (Saved Concepts)"
                  ideas={savedIdeas}
                  savedIdeasMap={savedIdeasMap}
                  onSave={handleSaveIdea}
                  onRemove={handleRemoveIdea}
                  onExpand={setExpandingIdea}
                  onSendToStoryboard={handleSendIdeaToStoryboard}
                />
              )}
            </div>
          </div>
        </div>
      </EcosystemHudShell>

      <DevSandboxModal
        appId="shopify-growth-video-idea-generator-v2"
        pipeline="A"
        isOpen={isSandboxOpen}
        onClose={() => setIsSandboxOpen(false)}
        onRestoreState={restoreFromSandbox}
        presets={sandboxPresets}
        onBuildSampleHandoff={() => buildVideoConceptEnvelopePayload().payload}
        onInjectHandoff={handleApplyInboundHandoff}
      />

      <HelpModal isOpen={isHelpModalOpen} onClose={() => setIsHelpModalOpen(false)} />
      <ApiKeyModal isOpen={isApiKeyModalOpen} onClose={() => setIsApiKeyModalOpen(false)} />

      {expandingIdea && (
        <ExpandIdeaModal
          isOpen={!!expandingIdea}
          onClose={() => setExpandingIdea(null)}
          idea={expandingIdea}
          onRepurpose={handleRepurpose}
          onGenerateThumbnails={handleGenerateThumbnails}
          onGenerateScript={handleGenerateScript}
          onGenerateThumbnailImage={handleGenerateThumbnailImage}
          onRetryThumbnailImage={handleRetryThumbnailImage}
          onRegenerateAll={handleRegenerateAll}
          onKeywordResearch={handleKeywordResearch}
          recommendedApps={recommendedApps}
          onOpenSettings={() => setIsApiKeyModalOpen(true)}
          youtubeChannel={youtubeChannel}
          onConnectYoutubeChannel={handleSetYoutubeChannel}
          onSendToStoryboard={handleSendIdeaToStoryboard}
        />
      )}
    </>
  );
};

export default App;
