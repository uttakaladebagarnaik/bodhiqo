import React, { useEffect, useRef, useState } from 'react';
import { Bot, Loader2, Send, ShieldCheck, Sparkles, User } from 'lucide-react';
import { getCourseLevelLabel } from '../data/courses';
import { getLanguageDisplayName, isRtlLanguage } from '../data/languages';
import { AI_CANNED_REPLIES } from '../data/mockData';
import { invokeBodhiqoAI, isSupabaseConfigured } from '../lib/supabase';
import type { ChatMessage, CourseLevel, PreferredLanguage } from '../types';

interface BodhiqoAIProps {
  messages: ChatMessage[];
  onAppendMessage: (msg: ChatMessage) => void;
  language: PreferredLanguage;
  keepEnglishKeywords: boolean;
  courseName: string;
  courseLevel: CourseLevel;
  contextChapterId?: string | null;
  contextChapterTitle?: string | null;
  studentWeakTopics?: string[];
  prefilledPrompt?: { text: string; nonce: number } | null;
}

const QUICK_CHIPS = [
  { id: 'hinglish', label: 'Explain in Hinglish', reply: AI_CANNED_REPLIES.hinglish, forceLang: 'hinglish' },
  { id: 'example', label: 'Give 1 Example', reply: AI_CANNED_REPLIES.example },
  { id: 'quiz', label: 'Quiz Me on This', reply: AI_CANNED_REPLIES.quiz },
];

function formatNowTime(): string {
  return new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
}

function renderFormattedText(text: string): React.ReactNode {
  const lines = text.split('\n');
  return lines.map((line, i) => {
    const parts = line.split(/(\*\*[^*]+\*\*|`[^`]+`|\*[^*]+\*)/g);
    return (
      <p key={i} className={line.trim() === '' ? 'h-2' : 'leading-relaxed'}>
        {parts.map((part, j) => {
          if (part.startsWith('**') && part.endsWith('**')) {
            return (
              <strong key={j} className="font-semibold text-white">
                {part.slice(2, -2)}
              </strong>
            );
          }
          if (part.startsWith('`') && part.endsWith('`')) {
            return (
              <code
                key={j}
                className="rounded bg-cyanx-500/10 border border-cyanx-500/20 px-1.5 py-0.5 font-mono text-[12px] text-cyanx-300"
              >
                {part.slice(1, -1)}
              </code>
            );
          }
          if (part.startsWith('*') && part.endsWith('*')) {
            return (
              <em key={j} className="italic text-slate-300">
                {part.slice(1, -1)}
              </em>
            );
          }
          return <React.Fragment key={j}>{part}</React.Fragment>;
        })}
      </p>
    );
  });
}

function buildAdaptiveMockReply(
  prompt: string,
  baseReply: string,
  courseLevel: CourseLevel,
  languageLabel: string,
  keepEnglishKeywords: boolean
): string {
  if (baseReply !== AI_CANNED_REPLIES.fallback(prompt)) {
    return baseReply;
  }

  const depthTip =
    courseLevel === 'foundation'
      ? 'Think of this with an everyday story first before jumping to definitions.'
      : courseLevel === 'competitive'
      ? 'Focus on edge cases, limiting values, and how this links to multi-concept PYQs.'
      : courseLevel === 'tech'
      ? 'Trace each variable line by line (dry run) and note the time/space complexity.'
      : 'Write the governing formula first, verify sign conventions/units, then substitute cleanly.';

  const keywordNote = keepEnglishKeywords
    ? 'Core exam keywords stay in **English**.'
    : 'Terms follow your selected language.';

  return [
    `Here is a syllabus-grounded breakdown for **"${prompt.slice(0, 72)}${prompt.length > 72 ? '…' : ''}"** (${languageLabel}):`,
    '',
    `1. **Level-adapted focus (${getCourseLevelLabel(courseLevel)}):** ${depthTip}`,
    `2. **Language rule:** ${keywordNote}`,
    '3. **Quick Check Question:** Can you state one key assumption or boundary condition before solving this problem?',
    '',
    '*Demo preview · Connect Supabase + Gemini secrets for live Socratic answers in any language.*',
  ].join('\n');
}

export const BodhiqoAI: React.FC<BodhiqoAIProps> = ({
  messages,
  onAppendMessage,
  language,
  keepEnglishKeywords,
  courseName,
  courseLevel,
  contextChapterId,
  contextChapterTitle,
  studentWeakTopics = [],
  prefilledPrompt,
}) => {
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const isRtl = isRtlLanguage(language);
  const languageLabel = getLanguageDisplayName(language);

  useEffect(() => {
    if (prefilledPrompt?.text) {
      setInput(prefilledPrompt.text);
      window.setTimeout(() => {
        inputRef.current?.focus();
      }, 60);
    }
  }, [prefilledPrompt]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length, isLoading]);

  const sendPrompt = async (
    promptText: string,
    mockFallbackReply: string,
    overrideLanguage?: string
  ) => {
    if (isLoading) return;

    const now = formatNowTime();
    onAppendMessage({
      id: `u-${Date.now()}`,
      role: 'user',
      content: promptText,
      timestamp: now,
    });

    const targetLanguage = overrideLanguage ?? language;
    const targetLangLabel = getLanguageDisplayName(targetLanguage);
    const adaptiveFallback = buildAdaptiveMockReply(
      promptText,
      mockFallbackReply,
      courseLevel,
      targetLangLabel,
      keepEnglishKeywords
    );

    if (isSupabaseConfigured) {
      setIsLoading(true);
      try {
        const result = await invokeBodhiqoAI({
          message: promptText,
          chapterId: contextChapterId ?? null,
          language: targetLanguage,
          courseLevel,
          keepEnglishKeywords,
          studentWeakTopics,
        });

        onAppendMessage({
          id: `a-${Date.now() + 1}`,
          role: 'assistant',
          content: result.reply,
          timestamp: formatNowTime(),
          chapterTag: result.sourceReference || contextChapterTitle || courseName,
          languageTag: targetLanguage,
        });
        return;
      } catch {
        onAppendMessage({
          id: `a-${Date.now() + 1}`,
          role: 'assistant',
          content: `${adaptiveFallback}\n\n*Note: Live Bodhiqo AI backend could not be reached, so this preview response is shown instead.*`,
          timestamp: formatNowTime(),
          chapterTag: contextChapterTitle ?? 'Local Fallback',
          languageTag: targetLanguage,
        });
        return;
      } finally {
        setIsLoading(false);
      }
    }

    onAppendMessage({
      id: `a-${Date.now() + 1}`,
      role: 'assistant',
      content: adaptiveFallback,
      timestamp: formatNowTime(),
      chapterTag: contextChapterTitle ?? getCourseLevelLabel(courseLevel),
      languageTag: targetLanguage,
    });
  };

  const handleChip = (label: string, reply: string, forceLang?: string) => {
    const prompt = contextChapterTitle ? `${label} — ${contextChapterTitle}` : label;
    void sendPrompt(prompt, reply, forceLang);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || isLoading) return;

    const lower = trimmed.toLowerCase();
    let mockReply = AI_CANNED_REPLIES.fallback(trimmed);
    let overrideLang: string | undefined;

    if (lower.includes('hinglish')) {
      mockReply = AI_CANNED_REPLIES.hinglish;
      overrideLang = 'hinglish';
    } else if (lower.includes('example')) {
      mockReply = AI_CANNED_REPLIES.example;
    } else if (lower.includes('quiz')) {
      mockReply = AI_CANNED_REPLIES.quiz;
    }

    setInput('');
    void sendPrompt(trimmed, mockReply, overrideLang);
  };

  return (
    <div
      dir={isRtl ? 'rtl' : 'ltr'}
      className="flex flex-col h-[calc(100dvh-10.5rem)] md:h-[calc(100dvh-7.5rem)] max-w-4xl mx-auto obsidian-card rounded-2xl overflow-hidden"
    >
      {/* Header strictly branded as Bodhiqo AI */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 sm:px-6 py-4 border-b border-white/[0.07] bg-obsidian-900/90">
        <div className="flex items-center gap-3 min-w-0">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-cyanx-500/12 border border-cyanx-500/30 text-cyanx-300">
            <Sparkles className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-display text-base sm:text-lg font-bold text-white">Bodhiqo AI</h2>
              <span className="inline-flex items-center gap-1 rounded-full border border-cyanx-500/25 bg-cyanx-500/10 px-2 py-0.5 text-[10px] font-semibold text-cyanx-300">
                <ShieldCheck className="h-3 w-3" />
                Syllabus-Grounded Assistant
              </span>
            </div>
            <p className="text-xs text-slate-400 truncate mt-0.5">
              {getCourseLevelLabel(courseLevel)} · {languageLabel}
              {keepEnglishKeywords ? ' (English keywords)' : ''}
              {contextChapterTitle ? ` · ${contextChapterTitle}` : ''}
            </p>
          </div>
        </div>
        <span className="hidden sm:inline-flex items-center gap-1.5 text-[11px] text-slate-400">
          <span
            className={`h-1.5 w-1.5 rounded-full ${
              isSupabaseConfigured ? 'bg-emerald-400' : 'bg-goldx-400'
            }`}
          />
          {isSupabaseConfigured ? 'Live Edge' : 'Demo Preview'}
        </span>
      </div>

      {/* Message Stream */}
      <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-5 space-y-5">
        {messages.map((msg) => {
          const isUser = msg.role === 'user';
          return (
            <div
              key={msg.id}
              className={`flex items-start gap-3 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}
            >
              <div
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border ${
                  isUser
                    ? 'border-goldx-400/30 bg-goldx-400/10 text-goldx-300'
                    : 'border-cyanx-500/25 bg-cyanx-500/10 text-cyanx-300'
                }`}
              >
                {isUser ? <User className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
              </div>

              <div
                className={`max-w-[85%] sm:max-w-[78%] rounded-2xl px-4 py-3 text-sm space-y-1.5 ${
                  isUser
                    ? 'bg-obsidian-800 border border-goldx-400/25 text-slate-100'
                    : 'bg-obsidian-850 border border-white/[0.08] text-slate-200'
                }`}
              >
                {!isUser && msg.chapterTag && (
                  <div className="text-[10px] font-semibold uppercase tracking-wider text-cyanx-400/90 mb-1">
                    Bodhiqo AI · {msg.chapterTag}
                  </div>
                )}
                <div className="space-y-1 text-[13.5px] sm:text-sm">
                  {renderFormattedText(msg.content)}
                </div>
                <div className="pt-1 text-[10px] text-slate-500">{msg.timestamp}</div>
              </div>
            </div>
          );
        })}

        {isLoading && (
          <div className="flex items-start gap-3">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-cyanx-500/25 bg-cyanx-500/10 text-cyanx-300">
              <Bot className="h-4 w-4" />
            </div>
            <div className="rounded-2xl bg-obsidian-850 border border-white/[0.08] px-4 py-3 text-xs text-slate-300 inline-flex items-center gap-2">
              <Loader2 className="h-3.5 w-3.5 animate-spin text-cyanx-400" />
              Bodhiqo AI is preparing a level-adapted explanation in {languageLabel}…
            </div>
          </div>
        )}
        <div ref={endRef} />
      </div>

      {/* Quick Prompt Chips + Input Composer */}
      <div className="border-t border-white/[0.07] bg-obsidian-900/95 px-4 sm:px-6 py-3.5 space-y-3">
        <div className="flex flex-wrap gap-2">
          {QUICK_CHIPS.map((chip) => (
            <button
              key={chip.id}
              type="button"
              disabled={isLoading}
              onClick={() => handleChip(chip.label, chip.reply, chip.forceLang)}
              className="rounded-full border border-cyanx-500/25 bg-cyanx-500/[0.07] px-3 py-1.5 text-xs font-medium text-cyanx-300 hover:border-cyanx-500/50 hover:bg-cyanx-500/12 disabled:opacity-50 transition-colors"
            >
              {chip.label}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="flex items-center gap-2">
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={isLoading}
            placeholder={`Ask Bodhiqo AI in ${languageLabel}...`}
            className="flex-1 rounded-xl border border-white/[0.1] bg-obsidian-950 px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:border-cyanx-500/55 focus:outline-none disabled:opacity-60"
          />
          <button
            type="submit"
            disabled={!input.trim() || isLoading}
            aria-label="Send message to Bodhiqo AI"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-cyanx-500 text-obsidian-950 hover:bg-cyanx-400 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
          </button>
        </form>
        <p className="text-[10px] text-slate-500 text-center">
          {isSupabaseConfigured
            ? `Live Bodhiqo AI · Adapted for ${courseName}. API keys stay strictly server-side.`
            : 'Demo Mode · Connect Supabase env vars and GEMINI_API_KEY secret for live Socratic tutoring.'}
        </p>
      </div>
    </div>
  );
};
