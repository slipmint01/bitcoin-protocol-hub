import { useState, type FormEvent } from 'react';
import { AlertCircle, BookOpen, Send } from 'lucide-react';
import {
  LUCKMANWORLD_PRESETS,
  type LuckmanworldPreset,
} from '@/src/data/luckmanworldPresets';
import type { LessonChapter } from '@/src/types/lesson';

export const LUCKMANWORLD_SUBTITLE =
  'Bitcoin Protocol & Comparison Guide. Educational only. Not financial advice.';

export function LuckmanworldAvatar({ size = 'md' }: { size?: 'sm' | 'md' | 'lg' }) {
  const dims =
    size === 'sm'
      ? 'h-8 w-8 text-xs'
      : size === 'lg'
        ? 'h-12 w-12 text-base'
        : 'h-10 w-10 text-sm';

  return (
    <div
      aria-hidden="true"
      className={`flex ${dims} shrink-0 items-center justify-center rounded-xl border border-[#D4A017]/50 bg-[#081326] font-display font-semibold text-[#D4A017]`}
    >
      Lw
    </div>
  );
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  source: 'preset' | 'live';
  chapterContext?: string;
}

interface LuckmanworldPanelProps {
  activeChapter: LessonChapter;
  messages: ChatMessage[];
  onAddMessages: (newMessages: ChatMessage[]) => void;
  compact?: boolean;
}

export function LuckmanworldPanel({
  activeChapter,
  messages,
  onAddMessages,
  compact = false,
}: LuckmanworldPanelProps) {
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function handleSelectPreset(preset: LuckmanworldPreset) {
    setError(null);
    onAddMessages([
      {
        id: `user-${Date.now()}-${preset.id}`,
        role: 'user',
        content: preset.question,
        source: 'preset',
      },
      {
        id: `lw-${Date.now()}-${preset.id}`,
        role: 'assistant',
        content: preset.answer,
        source: 'preset',
        chapterContext: preset.topic,
      },
    ]);
  }

  async function sendLiveQuestion(rawQuestion: string) {
    const trimmed = rawQuestion.trim();
    if (!trimmed || loading) {
      return;
    }

    if (trimmed.length > 500) {
      setError('Please keep your question within 500 characters.');
      return;
    }

    setLoading(true);
    setError(null);

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: trimmed,
      source: 'live',
      chapterContext: `Ch ${activeChapter.number}: ${activeChapter.shortTitle}`,
    };

    try {
      const response = await fetch('/api/ask-bitcoin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: trimmed,
          chapterTitle: `Ch ${activeChapter.number}: ${activeChapter.title}`,
        }),
      });

      const data = (await response.json()) as { answer?: string; error?: string };

      if (!response.ok || !data.answer) {
        setError(
          data.error ||
            'Luckmanworld could not answer right now. Try one of the instant preset comparisons above.',
        );
        return;
      }

      onAddMessages([
        userMsg,
        {
          id: `lw-${Date.now() + 1}`,
          role: 'assistant',
          content: data.answer,
          source: 'live',
          chapterContext: `Ch ${activeChapter.number}: ${activeChapter.shortTitle}`,
        },
      ]);
      setInput('');
    } catch {
      setError(
        'Network error reaching /api/ask-bitcoin. Instant preset comparison cards work offline.',
      );
    } finally {
      setLoading(false);
    }
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    void sendLiveQuestion(input);
  }

  return (
    <div className="flex flex-col gap-5">
      {/* Header (omitted in compact drawer mode where drawer supplies header) */}
      {!compact && (
        <header className="border-b border-white/10 pb-6">
          <div className="flex items-start gap-4">
            <LuckmanworldAvatar size="lg" />
            <div>
              <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#F4F6FA]">
                Luckmanworld
              </h1>
              <p className="mt-1.5 max-w-2xl text-sm sm:text-base text-[#B8C4D9]">
                {LUCKMANWORLD_SUBTITLE}
              </p>
              <p className="mt-2 inline-flex items-center gap-1.5 text-xs text-[#7E91B0]">
                <BookOpen className="h-3.5 w-3.5 text-[#D4A017]" aria-hidden="true" />
                <span>
                  Context linked to Ch {activeChapter.number} · {activeChapter.shortTitle}
                </span>
              </p>
            </div>
          </div>
        </header>
      )}

      {/* Instant Static Comparison Presets (Always Available Offline) */}
      <section aria-label="Instant protocol comparisons">
        <div className="flex items-baseline justify-between gap-2">
          <h2 className="text-xs font-semibold tracking-wide text-[#D4A017]">
            Instant Comparison Guides (Available Offline)
          </h2>
          <span className="text-[11px] text-[#7E91B0]">Tap for immediate answer</span>
        </div>

        <div className={`mt-3 grid gap-2.5 ${compact ? 'grid-cols-1' : 'sm:grid-cols-2'}`}>
          {LUCKMANWORLD_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => handleSelectPreset(preset)}
              className="flex min-h-[56px] flex-col items-start rounded-xl border border-white/10 bg-[#0B1F3A] p-3.5 text-left transition-colors hover:border-[#D4A017]/60 cursor-pointer"
            >
              <span className="text-[11px] text-[#D4A017] font-medium">
                {preset.topic}
              </span>
              <span className="mt-0.5 text-sm font-semibold text-[#F4F6FA]">
                {preset.title}
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* Conversation Feed */}
      <section
        aria-label="Luckmanworld conversation"
        className={`flex flex-col gap-3 rounded-xl border border-white/10 bg-[#0B1F3A] p-4 ${
          compact ? 'max-h-[42vh] overflow-y-auto' : 'min-h-[220px]'
        }`}
      >
        {messages.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center py-6 text-center">
            <LuckmanworldAvatar size="sm" />
            <p className="mt-3 text-sm font-medium text-[#F4F6FA]">
              Ask Luckmanworld anything about Bitcoin mechanics
            </p>
            <p className="mt-1 max-w-md text-xs leading-relaxed text-[#7E91B0]">
              Select any comparison card above for zero-latency answers, or ask a live protocol question below (1–500 characters).
            </p>
          </div>
        ) : (
          messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex gap-3 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              {msg.role === 'assistant' && <LuckmanworldAvatar size="sm" />}
              <div
                className={`max-w-[85%] rounded-xl px-4 py-3 text-sm leading-relaxed ${
                  msg.role === 'user'
                    ? 'bg-[#102849] text-[#F4F6FA] border border-white/10'
                    : 'bg-[#081326] text-[#B8C4D9] border border-[#D4A017]/25'
                }`}
              >
                {msg.role === 'assistant' && (
                  <p className="mb-1 flex flex-wrap items-center gap-1.5 text-[11px] font-medium text-[#D4A017]">
                    <span>Luckmanworld</span>
                    {msg.chapterContext && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="text-[#7E91B0] font-normal">
                          {msg.chapterContext}
                        </span>
                      </>
                    )}
                    <span aria-hidden="true">·</span>
                    <span className="text-[#7E91B0] font-normal">
                      {msg.source === 'preset' ? 'Offline Reference' : 'Live Answer'}
                    </span>
                  </p>
                )}
                <p className="whitespace-pre-line">{msg.content}</p>
              </div>
            </div>
          ))
        )}
      </section>

      {/* Live Input Form */}
      <form
        onSubmit={handleSubmit}
        className="rounded-xl border border-white/10 bg-[#0B1F3A] p-3.5 sm:p-4"
      >
        <div className="flex flex-col gap-3 sm:flex-row">
          <label
            htmlFor={compact ? 'lw-drawer-input' : 'lw-page-input'}
            className="sr-only"
          >
            Ask Luckmanworld a Bitcoin question
          </label>
          <input
            id={compact ? 'lw-drawer-input' : 'lw-page-input'}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            maxLength={500}
            placeholder="Ask about Block 0, SegWit, UTXOs vs. EVM, 51% math..."
            className="min-h-[46px] flex-1 rounded-lg border border-white/15 bg-[#081326] px-4 py-2 text-sm text-[#F4F6FA] placeholder:text-[#7E91B0] focus:border-[#D4A017] focus:outline-none"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-lg bg-[#D4A017] px-5 py-2 text-sm font-semibold text-[#081326] hover:bg-[#E5BA47] disabled:cursor-not-allowed disabled:opacity-45 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Send className="h-4 w-4" aria-hidden="true" />
            <span>{loading ? 'Asking...' : 'Ask Luckmanworld'}</span>
          </button>
        </div>

        <div className="mt-2 flex items-center justify-between text-[11px] text-[#7E91B0]">
          <span>Server-routed via POST /api/ask-bitcoin</span>
          <span className="font-mono-tabular">{input.length}/500</span>
        </div>

        {error && (
          <div
            role="alert"
            className="mt-3 flex items-start gap-2 rounded-lg border border-red-400/40 bg-red-950/35 p-3 text-xs leading-relaxed text-red-200"
          >
            <AlertCircle className="h-4 w-4 shrink-0 text-red-300 mt-0.5" aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}
      </form>
    </div>
  );
}
