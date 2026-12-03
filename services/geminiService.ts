import { GoogleGenAI, Type } from "@google/genai";
import type {
  VideoIdea,
  GenerationMode,
  RepurposedContent,
  ThumbnailSuggestion,
  Script,
  ScriptTemplateId,
  KeywordResearchResult,
  ChannelAnalysis,
} from "../types";
import { getStoredGeminiKey } from "../bridge/byok";
import { scriptTemplates } from "../data/templates";
import { modeSuggestions } from "../data/suggestions";

export type AiFallbackListener = (notice: string) => void;
const fallbackListeners = new Set<AiFallbackListener>();

export function subscribeAiFallbackNotice(listener: AiFallbackListener): () => void {
  fallbackListeners.add(listener);
  return () => {
    fallbackListeners.delete(listener);
  };
}

function notifyFallback(notice: string): void {
  fallbackListeners.forEach((listener) => listener(notice));
}

export const getGenAIClient = (): GoogleGenAI | null => {
  const apiKey = getStoredGeminiKey();
  if (!apiKey) return null;
  return new GoogleGenAI({ apiKey });
};

const sanitizeText = (text: string): string => {
  if (typeof text !== "string") return "";
  return text.replace(/[*#_`]/g, "").trim();
};

export const cleanSpokenDialogue = (text: string): string => {
  if (typeof text !== "string") return "";
  return text
    .replace(/[*#_`]/g, "")
    .replace(/[—–]/g, ", ")
    .replace(/-/g, " ")
    .replace(/\s{2,}/g, " ")
    .trim();
};

const parseJsonResponse = <T>(jsonString: string, context: string): T => {
  try {
    return JSON.parse(jsonString.trim());
  } catch (e) {
    console.error(`Error parsing JSON from ${context}:`, e);
    throw new Error(`Failed to parse response from AI for ${context}.`);
  }
};

function buildDemoVideoIdeas(
  topic: string,
  mode: GenerationMode,
  audience: string
): VideoIdea[] {
  const cleanTopic = topic.trim() || "Shopify Store SEO & Speed Optimization";
  const audienceLabel = audience.trim() || "Shopify Merchants";
  const modeTag = mode.replace(/[^a-zA-Z0-9 ]/g, "").trim();

  const blueprints: Array<{
    titlePrefix: string;
    hookTemplate: string;
    angle: string;
    appFocus: string;
  }> = [
    {
      titlePrefix: `${cleanTopic}: The 5-Minute Fix Most Stores Miss`,
      hookTemplate: `Most ${audienceLabel} leave thirty percent of organic clicks on the table because of one hidden setting.`,
      angle: "Quick-win technical diagnostic",
      appFocus: "Avada SEO Image Optimizer",
    },
    {
      titlePrefix: `How Top ${audienceLabel} Turn "${cleanTopic}" Into Checkout Revenue`,
      hookTemplate: `If your product pages take over three seconds to load, your ad spend is leaking before shoppers even scroll.`,
      angle: "Conversion & speed benchmark teardown",
      appFocus: "Avada SEO Suite",
    },
    {
      titlePrefix: `${modeTag} Playbook: Step-by-Step "${cleanTopic}" Walkthrough`,
      hookTemplate: `Stop guessing which SEO changes actually move rankings. Follow this three step sprint inside Shopify.`,
      angle: "Hands-on tutorial workflow",
      appFocus: "SEO On: AI Blog Post Builder",
    },
    {
      titlePrefix: `Before & After: Fixing "${cleanTopic}" Without Hiring an Agency`,
      hookTemplate: `We audited a live Shopify store struggling with low search traffic and rebuilt its entire foundation in ten minutes.`,
      angle: "Merchant transformation breakdown",
      appFocus: "SEO On: AI Product Description",
    },
    {
      titlePrefix: `The 2026 AI Search Edge for "${cleanTopic}" (LLMs.txt + Schema)`,
      hookTemplate: `Shoppers now ask ChatGPT and Gemini which brands to trust. Here is how your store gets cited first.`,
      angle: "Future-ready AEO & AI visibility",
      appFocus: "SEO On: AEO optimizer llms.txt",
    },
  ];

  const baseTag = cleanTopic
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, "")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 3)
    .join("");

  return blueprints.map((bp, idx) => ({
    title: bp.titlePrefix,
    hook: cleanSpokenDialogue(bp.hookTemplate),
    keyPoints: [
      `Diagnose the #1 bottleneck around ${cleanTopic} for ${audienceLabel}`,
      `Live ${bp.angle} walkthrough inside ${bp.appFocus}`,
      `Measurable before/after checklist to lift CTR and organic conversions`,
      `Common pitfall #${idx + 1} that silently slows mobile checkout`,
    ],
    visuals: `Split-screen Shopify Admin dashboard, animated Core Web Vitals gauge, zoomed cursor highlights on ${bp.appFocus} settings.`,
    keywords: `#shopifyseo, #avadacommerce, #ecommercegrowth, #${baseTag || "shopifytips"}, #cro`,
    cta: `Install ${bp.appFocus} free from the Shopify App Store and run your diagnostic today.`,
  }));
}

function buildDemoRepurposed(idea: VideoIdea, isRetry: boolean): RepurposedContent {
  const variantTag = isRetry ? "Fresh Angle" : "Growth Playbook";
  return {
    blog: {
      title: `${idea.title} (${variantTag})`,
      introduction: `Discover how Shopify merchants turn "${idea.title}" into compounding organic traffic without heavy developer overhead.`,
      sections: [
        {
          heading: "Why This Matters for Store Revenue",
          points: [
            idea.hook,
            "Organic speed and metadata clarity directly protect paid ad ROAS.",
          ],
        },
        {
          heading: "Step-by-Step Implementation Checklist",
          points: idea.keyPoints,
        },
      ],
      conclusion: `${idea.cta} Start with one collection today and benchmark CTR over 14 days.`,
    },
    tiktok: cleanSpokenDialogue(
      `Voiceover: ${idea.hook} Text: Stop losing clicks. Voiceover: First, ${idea.keyPoints[0] ?? "audit your store speed"}. Next, ${idea.keyPoints[1] ?? "optimize your key product pages"}. Text: 3 Step Shopify Fix. Voiceover: ${idea.cta} Text: Link in bio to start free.`
    ),
  };
}

function buildDemoThumbnails(idea: VideoIdea, isRetry: boolean): ThumbnailSuggestion[] {
  const shortTopic = idea.title.split(":")[0].slice(0, 22).toUpperCase();
  if (isRetry) {
    return [
      {
        text: "STOP LOSING SALES",
        style: "Midnight Obsidian background, bold Amber headline, glowing Cyan speed meter jumping from 38 to 96.",
      },
      {
        text: "3X STORE TRAFFIC",
        style: "High-contrast split frame: red sluggish store vs crisp Amber & Cyan optimized Shopify card.",
      },
      {
        text: `${shortTopic} FIX`,
        style: "Clean studio UI zoom with bold white and Amber kinetic typography badge.",
      },
    ];
  }
  return [
    {
      text: "96+ SPEED SCORE",
      style: "Midnight Obsidian dark card with glowing Cyan Lighthouse ring and Amber arrow pointing up.",
    },
    {
      text: "FIX THIS IN 60S",
      style: "Close-up Shopify Admin screen with bright Amber highlight box and clean sans-serif punch text.",
    },
    {
      text: shortTopic || "SHOPIFY SEO EDGE",
      style: "Minimalist studio contrast with bold Amber badge, subtle grid lines, and crisp revenue lift chart.",
    },
  ];
}

function buildDemoScript(
  idea: VideoIdea,
  isRetry: boolean,
  isFaceless: boolean,
  lengthOption: string,
  customLength: string,
  scriptTemplateId: ScriptTemplateId
): Script {
  const templateObj = scriptTemplates.find((t) => t.id === scriptTemplateId);
  const templateLabel = templateObj && templateObj.id !== "none" ? templateObj.name : "Direct Response";
  const prefix = isFaceless ? "[Screen Recording & Motion Graphics] " : "[Host on Camera + UI Cutaway] ";
  const durationNote =
    lengthOption === "custom" && customLength
      ? customLength
      : lengthOption === "long"
      ? "10:15"
      : lengthOption === "medium"
      ? "06:40"
      : "03:20";

  const scenes = [
    {
      scene: 1,
      timestamp: "00:00",
      visuals: `${prefix}Fast zoom on a Shopify storefront dashboard with a glowing Amber alert indicator.`,
      dialogue: cleanSpokenDialogue(
        `${idea.hook} In this ${isRetry ? "updated " : ""}${templateLabel} breakdown we are fixing it step by step.`
      ),
    },
    {
      scene: 2,
      timestamp: "00:35",
      visuals: `${prefix}Side by side comparison showing unoptimized assets vs clean Avada workflow.`,
      dialogue: cleanSpokenDialogue(
        `First priority, ${idea.keyPoints[0] || "audit your core storefront bottlenecks"}. Notice how small delays compound across mobile sessions.`
      ),
    },
    {
      scene: 3,
      timestamp: "01:30",
      visuals: `${prefix}${idea.visuals}`,
      dialogue: cleanSpokenDialogue(
        `Next, ${idea.keyPoints[1] || "apply automated optimization across images and metadata"}. Watch how cleanly every tag updates in seconds.`
      ),
    },
    {
      scene: 4,
      timestamp: "02:30",
      visuals: `${prefix}Live analytics curve rising alongside crisp Cyan checklist callouts.`,
      dialogue: cleanSpokenDialogue(
        `Finally, ${idea.keyPoints[2] || "verify your schema and track click through lift weekly"} so your organic channel compounds every month.`
      ),
    },
    {
      scene: 5,
      timestamp: durationNote,
      visuals: `${prefix}High contrast Amber & Cyan end card showing app badge and next action prompt.`,
      dialogue: cleanSpokenDialogue(
        `${idea.cta} Drop your store questions below and grab the checklist in the description.`
      ),
    },
  ];

  return {
    title: `${idea.title} (${templateLabel})`,
    scenes,
  };
}

function renderDemoThumbnailCanvas(thumbnail: ThumbnailSuggestion, isRetry: boolean): string {
  if (typeof document === "undefined") return "";
  const canvas = document.createElement("canvas");
  canvas.width = 1280;
  canvas.height = 720;
  const ctx = canvas.getContext("2d");
  if (!ctx) return "";

  // Midnight Obsidian background
  ctx.fillStyle = "#090D16";
  ctx.fillRect(0, 0, 1280, 720);

  // Subtle tactical grid
  ctx.strokeStyle = "rgba(38, 50, 72, 0.45)";
  ctx.lineWidth = 1;
  for (let x = 0; x <= 1280; x += 64) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 720);
    ctx.stroke();
  }
  for (let y = 0; y <= 720; y += 64) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(1280, y);
    ctx.stroke();
  }

  // Accent glow panels
  ctx.fillStyle = isRetry ? "rgba(34, 211, 238, 0.14)" : "rgba(245, 158, 11, 0.16)";
  ctx.fillRect(60, 70, 1160, 580);
  ctx.strokeStyle = isRetry ? "#22D3EE" : "#F59E0B";
  ctx.lineWidth = 4;
  ctx.strokeRect(60, 70, 1160, 580);

  // Top badge
  ctx.fillStyle = isRetry ? "#22D3EE" : "#F59E0B";
  ctx.fillRect(100, 115, 310, 44);
  ctx.fillStyle = "#090D16";
  ctx.font = "bold 22px Inter, Arial, sans-serif";
  ctx.fillText("SHOPIFY GROWTH · CTR LAB", 118, 145);

  // Main headline text (wrapped)
  ctx.fillStyle = "#F8FAFC";
  ctx.font = "900 78px Inter, Arial, sans-serif";
  const words = thumbnail.text.toUpperCase().split(/\s+/);
  const lines: string[] = [];
  let currentLine = "";
  for (const word of words) {
    const testLine = currentLine ? `${currentLine} ${word}` : word;
    if (ctx.measureText(testLine).width > 980) {
      if (currentLine) lines.push(currentLine);
      currentLine = word;
    } else {
      currentLine = testLine;
    }
  }
  if (currentLine) lines.push(currentLine);

  lines.slice(0, 3).forEach((line, idx) => {
    ctx.fillText(line, 100, 290 + idx * 96);
  });

  // Sub-caption
  ctx.fillStyle = "#22D3EE";
  ctx.font = "600 26px Inter, Arial, sans-serif";
  ctx.fillText(thumbnail.style.slice(0, 88), 100, 595);

  return canvas.toDataURL("image/jpeg", 0.92);
}

export const generateVideoIdeas = async (
  topic: string,
  mode: GenerationMode,
  audience: string
): Promise<VideoIdea[]> => {
  const ai = getGenAIClient();
  if (!ai) {
    return buildDemoVideoIdeas(topic, mode, audience);
  }

  const systemInstruction = `You are a viral video strategist for "Avada Commerce", a company that builds Shopify apps to help merchants with SEO, marketing, and sales. Generate 5 unique, engaging, and educational YouTube video ideas. Output a JSON array of objects.`;

  const userPrompt = `
Topic: "${topic}"
Generation Mode: "${mode}"
Target Audience: "${audience || "All Shopify Merchants"}"

Generate 5 video ideas. For each idea, provide:
- title: Catchy, SEO-friendly YouTube title.
- hook: Opening line (first 3 to 5 seconds) with NO hyphens or dashes.
- keyPoints: Array of 3 to 5 bullet points.
- visuals: B-roll or screen recording directions.
- keywords: Comma-separated keywords and hashtags.
- cta: Clear call-to-action encouraging viewers to try an Avada app.
`;

  const videoIdeaSchema = {
    type: Type.OBJECT,
    properties: {
      title: { type: Type.STRING },
      hook: { type: Type.STRING },
      keyPoints: { type: Type.ARRAY, items: { type: Type.STRING } },
      visuals: { type: Type.STRING },
      keywords: { type: Type.STRING },
      cta: { type: Type.STRING },
    },
    required: ["title", "hook", "keyPoints", "visuals", "keywords", "cta"],
  };

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-pro",
      contents: userPrompt,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: videoIdeaSchema,
        },
      },
    });

    const ideas = parseJsonResponse<VideoIdea[]>(response.text || "[]", "generateVideoIdeas");

    return ideas.map((idea) => ({
      ...idea,
      title: sanitizeText(idea.title),
      hook: cleanSpokenDialogue(idea.hook),
      keyPoints: idea.keyPoints.map(sanitizeText),
      visuals: sanitizeText(idea.visuals),
      keywords: sanitizeText(idea.keywords),
      cta: cleanSpokenDialogue(idea.cta),
    }));
  } catch (error) {
    console.warn("BYOK generateVideoIdeas failed, falling back to Demo Sandbox:", error);
    notifyFallback("Gemini BYOK request failed or rate-limited. Generated ideas in Demo Sandbox mode.");
    return buildDemoVideoIdeas(topic, mode, audience);
  }
};

export const repurposeVideoIdea = async (
  idea: VideoIdea,
  isRetry: boolean = false
): Promise<RepurposedContent> => {
  const ai = getGenAIClient();
  if (!ai) {
    return buildDemoRepurposed(idea, isRetry);
  }

  const systemInstruction = `You are a content repurposing expert specializing in Shopify marketing. Never use hyphens or dashes in spoken Voiceover lines.`;
  let userPrompt = `
Based on the following video idea, create content for two other platforms:
1. A structured blog post outline ("title", "introduction", "sections": [{"heading", "points"}], "conclusion").
2. A punchy script for TikTok/YouTube Short as a single string using "Voiceover:" and "Text:" labels.

Video Idea:
Title: ${idea.title}
Hook: ${idea.hook}
Key Points: ${idea.keyPoints.join(", ")}
CTA: ${idea.cta}
`;

  if (isRetry) {
    userPrompt += "\n\nImportant: Generate a completely fresh variation with a new angle.";
  }

  const blogSchema = {
    type: Type.OBJECT,
    properties: {
      title: { type: Type.STRING },
      introduction: { type: Type.STRING },
      sections: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            heading: { type: Type.STRING },
            points: { type: Type.ARRAY, items: { type: Type.STRING } },
          },
          required: ["heading", "points"],
        },
      },
      conclusion: { type: Type.STRING },
    },
    required: ["title", "introduction", "sections", "conclusion"],
  };

  const repurposedContentSchema = {
    type: Type.OBJECT,
    properties: {
      blog: blogSchema,
      tiktok: { type: Type.STRING },
    },
    required: ["blog", "tiktok"],
  };

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: userPrompt,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema: repurposedContentSchema,
      },
    });

    const content = parseJsonResponse<RepurposedContent>(response.text || "{}", "repurposeVideoIdea");

    const sanitizedBlog =
      typeof content.blog === "string"
        ? sanitizeText(content.blog)
        : {
            title: sanitizeText(content.blog.title),
            introduction: sanitizeText(content.blog.introduction),
            sections: content.blog.sections.map((section) => ({
              heading: sanitizeText(section.heading),
              points: section.points.map(sanitizeText),
            })),
            conclusion: sanitizeText(content.blog.conclusion),
          };

    return {
      blog: sanitizedBlog,
      tiktok: cleanSpokenDialogue(content.tiktok),
    };
  } catch (error) {
    console.warn("BYOK repurposeVideoIdea failed, using Demo Sandbox:", error);
    notifyFallback("Repurpose switched to Demo Sandbox mode after BYOK error.");
    return buildDemoRepurposed(idea, isRetry);
  }
};

export const generateThumbnailIdeas = async (
  idea: VideoIdea,
  isRetry: boolean = false
): Promise<ThumbnailSuggestion[]> => {
  const ai = getGenAIClient();
  if (!ai) {
    return buildDemoThumbnails(idea, isRetry);
  }

  const systemInstruction = `You are a YouTube thumbnail design expert focused on high CTR for Shopify merchants.`;
  let userPrompt = `
For the video titled "${idea.title}", generate 3 distinct thumbnail concepts.
Each concept needs:
- text: Short, punchy text on thumbnail.
- style: Brief visual style description.
Output a JSON array of objects.
`;

  if (isRetry) {
    userPrompt += "\n\nGenerate 3 fresh concepts with distinct visual hooks.";
  }

  const thumbnailSuggestionSchema = {
    type: Type.OBJECT,
    properties: {
      text: { type: Type.STRING },
      style: { type: Type.STRING },
    },
    required: ["text", "style"],
  };

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: userPrompt,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: thumbnailSuggestionSchema,
        },
      },
    });

    const suggestions = parseJsonResponse<ThumbnailSuggestion[]>(
      response.text || "[]",
      "generateThumbnailIdeas"
    );

    return suggestions.map((suggestion) => ({
      ...suggestion,
      text: sanitizeText(suggestion.text),
      style: sanitizeText(suggestion.style),
    }));
  } catch (error) {
    console.warn("BYOK generateThumbnailIdeas failed, using Demo Sandbox:", error);
    notifyFallback("Thumbnail concepts switched to Demo Sandbox mode after BYOK error.");
    return buildDemoThumbnails(idea, isRetry);
  }
};

export const generateScript = async (
  idea: VideoIdea,
  isRetry: boolean = false,
  isFaceless: boolean = false,
  lengthOption: string,
  customLength: string,
  scriptTemplateId: ScriptTemplateId
): Promise<Script> => {
  const ai = getGenAIClient();
  if (!ai) {
    return buildDemoScript(idea, isRetry, isFaceless, lengthOption, customLength, scriptTemplateId);
  }

  const systemInstruction = `You are a professional scriptwriter for YouTube business audiences. Never use hyphens, en-dashes, or em-dashes in any spoken dialogue.`;
  let userPrompt = `
Write a complete video script based on the following idea.
Each scene needs "scene" (integer), "timestamp" (string), "visuals" (string), and "dialogue" (string with zero hyphens or dashes).
`;

  if (isFaceless) {
    userPrompt += `\nThe script must be for a faceless voiceover video with detailed screen-recording and motion-graphic visuals.`;
  }

  let lengthInstruction = "";
  switch (lengthOption) {
    case "short":
      lengthInstruction = "Total duration under 5 minutes.";
      break;
    case "medium":
      lengthInstruction = "Total duration between 5 and 10 minutes.";
      break;
    case "long":
      lengthInstruction = "Total duration over 10 minutes.";
      break;
    case "custom":
      lengthInstruction = `Total duration around ${customLength}.`;
      break;
  }

  let templateInstruction = "";
  if (scriptTemplateId && scriptTemplateId !== "none") {
    const template = scriptTemplates.find((t) => t.id === scriptTemplateId);
    if (template) {
      templateInstruction = `Script Template: "${template.name}" (${template.description})`;
    }
  }

  userPrompt += `
${templateInstruction}
${lengthInstruction}

Video Idea:
Title: ${idea.title}
Hook: ${idea.hook}
Key Points: ${idea.keyPoints.join("; ")}
Visuals: ${idea.visuals}
CTA: ${idea.cta}
`;

  if (isRetry) {
    userPrompt += "\nGenerate a fresh variation altering pacing and scene structure.";
  }

  const scriptSchema = {
    type: Type.OBJECT,
    properties: {
      title: { type: Type.STRING },
      scenes: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            scene: { type: Type.INTEGER },
            timestamp: { type: Type.STRING },
            visuals: { type: Type.STRING },
            dialogue: { type: Type.STRING },
          },
          required: ["scene", "timestamp", "visuals", "dialogue"],
        },
      },
    },
    required: ["title", "scenes"],
  };

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-pro",
      contents: userPrompt,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema: scriptSchema,
      },
    });

    const script = parseJsonResponse<Script>(response.text || "{}", "generateScript");

    return {
      ...script,
      title: sanitizeText(script.title),
      scenes: script.scenes.map((scene) => ({
        ...scene,
        timestamp: sanitizeText(scene.timestamp || ""),
        visuals: sanitizeText(scene.visuals),
        dialogue: cleanSpokenDialogue(scene.dialogue),
      })),
    };
  } catch (error) {
    console.warn("BYOK generateScript failed, using Demo Sandbox:", error);
    notifyFallback("Script generator switched to Demo Sandbox mode after BYOK error.");
    return buildDemoScript(idea, isRetry, isFaceless, lengthOption, customLength, scriptTemplateId);
  }
};

export const generateThumbnailImage = async (
  thumbnail: ThumbnailSuggestion,
  isRetry: boolean
): Promise<string> => {
  const ai = getGenAIClient();
  if (!ai) {
    return renderDemoThumbnailCanvas(thumbnail, isRetry);
  }

  let prompt = `Create a 1280x720 YouTube thumbnail for a business video about Shopify growth and SEO.
Style: ${thumbnail.style}.
Prominent English text: "${thumbnail.text}". High contrast, clean composition.`;

  if (isRetry) {
    prompt += "\nGenerate a fresh creative variation with distinct composition.";
  }

  try {
    const response = await ai.models.generateImages({
      model: "imagen-4.0-generate-001",
      prompt,
      config: {
        numberOfImages: 1,
        outputMimeType: "image/jpeg",
        aspectRatio: "16:9",
      },
    });

    if (!response.generatedImages || response.generatedImages.length === 0) {
      return renderDemoThumbnailCanvas(thumbnail, isRetry);
    }

    const base64ImageBytes = response.generatedImages[0].image.imageBytes;
    return `data:image/jpeg;base64,${base64ImageBytes}`;
  } catch (error) {
    console.warn("Imagen BYOK failed, rendering Demo Sandbox canvas thumbnail:", error);
    notifyFallback("Thumbnail preview rendered with Demo Sandbox canvas after BYOK/Imagen limit.");
    return renderDemoThumbnailCanvas(thumbnail, isRetry);
  }
};

export const generateTopicSuggestion = async (
  mode: GenerationMode,
  audience: string
): Promise<string> => {
  const ai = getGenAIClient();
  const list = modeSuggestions[mode] || modeSuggestions["General"];
  const fallbackTopic = list[Math.floor(Math.random() * list.length)];

  if (!ai) {
    return audience ? `${fallbackTopic} for ${audience}` : fallbackTopic;
  }

  const systemInstruction =
    "You are a creative strategist specializing in Shopify and eCommerce. Return ONLY a single line plain-text video topic.";
  const userPrompt = `Suggest one specific practical Shopify video topic for mode "${mode}" and audience "${audience || "All Shopify Merchants"}".`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: userPrompt,
      config: { systemInstruction },
    });
    return sanitizeText((response.text || "").replace(/^"|"$/g, "")) || fallbackTopic;
  } catch (error) {
    console.warn("BYOK generateTopicSuggestion failed, using curated suggestion:", error);
    return fallbackTopic;
  }
};

export const generateAppRecommendations = async (customAudience: string): Promise<string[]> => {
  const ai = getGenAIClient();
  const demoRecommend = (): string[] => {
    const q = customAudience.toLowerCase();
    const out: string[] = [];
    if (q.includes("blog") || q.includes("content") || q.includes("traffic")) out.push("blog-builder");
    if (q.includes("product") || q.includes("dropship") || q.includes("catalog")) out.push("product-description");
    if (q.includes("ai") || q.includes("chatgpt") || q.includes("aeo") || q.includes("llm")) out.push("aeo-optimizer");
    out.push("seo-optimizer");
    return Array.from(new Set(out));
  };

  if (!ai) {
    return demoRecommend();
  }

  const systemInstruction = `You are a Shopify app consultant for Avada Commerce. Return only a JSON array of app IDs from: "seo-optimizer", "blog-builder", "product-description", "aeo-optimizer".`;
  const userPrompt = `Audience: "${customAudience}". Return JSON array of recommended app IDs.`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: userPrompt,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
        },
      },
    });
    return parseJsonResponse<string[]>(response.text || '["seo-optimizer"]', "generateAppRecommendations");
  } catch {
    return demoRecommend();
  }
};

function buildDemoKeywordResearch(
  topic: string,
  youtubeChannelHandle?: string | null
): KeywordResearchResult[] {
  const clean = topic.split(",")[0].replace(/#/g, "").trim() || "shopify seo";
  const channelNote = youtubeChannelHandle ? ` (${youtubeChannelHandle})` : "";
  return [
    { keyword: `${clean} tutorial`, volume: "High", difficulty: "Medium" },
    { keyword: `how to fix ${clean} on shopify`, volume: "High", difficulty: "Easy" },
    { keyword: `shopify ${clean} checklist 2026`, volume: "Medium", difficulty: "Easy" },
    { keyword: `avada seo suite ${clean}`, volume: "Medium", difficulty: "Easy" },
    { keyword: `${clean} for beginners`, volume: "Very High", difficulty: "Medium" },
    { keyword: `boost shopify conversion rate ${clean}`, volume: "Medium", difficulty: "Medium" },
    { keyword: `shopify page speed optimization${channelNote}`, volume: "High", difficulty: "Hard" },
    { keyword: `llms txt shopify aeo guide`, volume: "Low", difficulty: "Easy" },
    { keyword: `ecommerce product page seo tips`, volume: "High", difficulty: "Medium" },
    { keyword: `shopify image alt text automation`, volume: "Medium", difficulty: "Easy" },
  ];
}

export const researchKeywords = async (
  topic: string,
  youtubeChannelHandle?: string | null
): Promise<KeywordResearchResult[]> => {
  const ai = getGenAIClient();
  if (!ai) {
    return buildDemoKeywordResearch(topic, youtubeChannelHandle);
  }

  const systemInstruction = `You are an expert YouTube SEO and keyword research tool.`;
  const channelContext = youtubeChannelHandle
    ? `Context: tailor difficulty for YouTube channel "${youtubeChannelHandle}".`
    : "";

  const userPrompt = `
Primary Topic: "${topic}"
${channelContext}
Generate 10 related keywords with:
- keyword (string)
- volume ("Very High" | "High" | "Medium" | "Low" | "Very Low")
- difficulty ("Hard" | "Medium" | "Easy")
Output a JSON array of objects.
`;

  const keywordSchema = {
    type: Type.OBJECT,
    properties: {
      keyword: { type: Type.STRING },
      volume: { type: Type.STRING },
      difficulty: { type: Type.STRING },
    },
    required: ["keyword", "volume", "difficulty"],
  };

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-pro",
      contents: userPrompt,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: keywordSchema,
        },
      },
    });

    const results = parseJsonResponse<KeywordResearchResult[]>(response.text || "[]", "researchKeywords");

    return results.map((result) => ({
      keyword: sanitizeText(result.keyword),
      volume: sanitizeText(result.volume),
      difficulty: sanitizeText(result.difficulty),
    }));
  } catch (error) {
    console.warn("BYOK researchKeywords failed, using Demo Sandbox keywords:", error);
    notifyFallback("Keyword research switched to Demo Sandbox mode after BYOK error.");
    return buildDemoKeywordResearch(topic, youtubeChannelHandle);
  }
};

function buildDemoChannelAnalysis(youtubeChannelHandle: string): ChannelAnalysis {
  return {
    mainTopics: [
      "Shopify Store Speed & Core Web Vitals",
      "Technical SEO & Image Optimization",
      "AI Content & AEO Visibility",
      "Merchant Growth Case Studies",
    ],
    targetAudience: `Shopify DTC store owners & e-commerce operators discovering ${youtubeChannelHandle} for actionable growth tutorials.`,
    contentStrategySuggestion: `Pair 45-second hook diagnostics with 6-minute step-by-step Avada SEO walkthroughs targeting "Easy" difficulty long-tail merchant problems.`,
  };
}

export const analyzeYoutubeChannel = async (
  youtubeChannelHandle: string
): Promise<ChannelAnalysis> => {
  const ai = getGenAIClient();
  if (!ai) {
    return buildDemoChannelAnalysis(youtubeChannelHandle);
  }

  const systemInstruction = `You are a YouTube channel strategist. Infer the channel's niche, target audience, and a growth suggestion.`;
  const userPrompt = `Analyze YouTube handle "${youtubeChannelHandle}" and return JSON with mainTopics (string[]), targetAudience (string), contentStrategySuggestion (string).`;

  const analysisSchema = {
    type: Type.OBJECT,
    properties: {
      mainTopics: {
        type: Type.ARRAY,
        items: { type: Type.STRING },
      },
      targetAudience: { type: Type.STRING },
      contentStrategySuggestion: { type: Type.STRING },
    },
    required: ["mainTopics", "targetAudience", "contentStrategySuggestion"],
  };

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-pro",
      contents: userPrompt,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema: analysisSchema,
      },
    });

    const result = parseJsonResponse<ChannelAnalysis>(response.text || "{}", "analyzeYoutubeChannel");

    return {
      mainTopics: result.mainTopics.map(sanitizeText),
      targetAudience: sanitizeText(result.targetAudience),
      contentStrategySuggestion: sanitizeText(result.contentStrategySuggestion),
    };
  } catch (error) {
    console.warn("BYOK analyzeYoutubeChannel failed, using Demo Sandbox profile:", error);
    notifyFallback("Channel analysis switched to Demo Sandbox profile after BYOK error.");
    return buildDemoChannelAnalysis(youtubeChannelHandle);
  }
};
