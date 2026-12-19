import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
  type ReactNode,
} from 'react';
import {
  AlertCircle,
  Check,
  ChevronDown,
  Copy,
  GitCompare,
  HelpCircle,
  RotateCcw,
  Send,
  Sparkles,
  Terminal,
} from 'lucide-react';
import {
  LUCKMANWORLD_PRESETS,
  type LuckmanworldPreset,
} from '@/src/data/luckmanworldPresets';
import type { LessonChapter } from '@/src/types/lesson';

export type LuckmanworldTask =
  | 'general_qa'
  | 'explain_chapter'
  | 'compare_chains'
  | 'quiz_coach';

export const LUCKMANWORLD_SUBTITLE =
  'Bitcoin Protocol & Comparison Guide. Educational only. Not financial advice.';

export function LuckmanworldAvatar({ size = 'md' }: { size?: 'sm' | 'md' | 'lg' }) {
  const dims =
    size === 'sm'
      ? 'h-7 w-7 text-[11px]'
      : size === 'lg'
        ? 'h-10 w-10 text-sm'
        : 'h-9 w-9 text-xs';

  return (
    <div
      aria-hidden="true"
      className={`flex ${dims} shrink-0 items-center justify-center rounded-lg border border-[#D4A017]/55 bg-[#081326] font-display font-bold text-[#D4A017]`}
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
  task?: LuckmanworldTask;
  chapterContext?: string;
}

const TASK_BADGE_LABELS: Record<LuckmanworldTask, string> = {
  general_qa: 'General Q&A',
  explain_chapter: 'Simple Explanation',
  compare_chains: 'Chain Comparison',
  quiz_coach: 'Practice Check',
};

const CURL_SNIPPET =
  'curl -X POST /api/ask-bitcoin -H "Content-Type: application/json" -d \'{"task":"explain_chapter"}\'';

function renderInlineFormatting(text: string): ReactNode[] {
  const tokens = text.split(/(`[^`]+`|\*\*[^*]+\*\*)/g);
  return tokens.map((token, idx) => {
    if (!token) {
      return null;
    }
    if (token.startsWith('`') && token.endsWith('`') && token.length >= 2) {
      return (
        <code
          key={idx}
          className="rounded border border-white/12 bg-[#102849] px-1.5 py-0.5 font-mono-tabular text-[12.5px] font-medium text-[#E5BA47]"
        >
          {token.slice(1, -1)}
        </code>
      );
    }
    if (token.startsWith('**') && token.endsWith('**') && token.length >= 4) {
      return (
        <strong key={idx} className="font-semibold text-[#F4F6FA]">
          {token.slice(2, -2)}
        </strong>
      );
    }
    return <span key={idx}>{token}</span>;
  });
}

function FormattedMessageBody({ content }: { content: string }) {
  const lines = content.split(/\r?\n/);
  const blocks: Array<
    | { type: 'paragraph'; text: string }
    | { type: 'list'; items: string[] }
  > = [];

  let currentParagraph: string[] = [];
  let currentList: string[] = [];

  function flushParagraph() {
    if (currentParagraph.length > 0) {
      blocks.push({ type: 'paragraph', text: currentParagraph.join(' ') });
      currentParagraph = [];
    }
  }

  function flushList() {
    if (currentList.length > 0) {
      blocks.push({ type: 'list', items: currentList });
      currentList = [];
    }
  }

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) {
      flushParagraph();
      flushList();
      continue;
    }

    const bulletMatch = line.match(/^(?:[-*•]|(?:\d+\.))\s+(.+)$/);
    if (bulletMatch) {
      flushParagraph();
      currentList.push(bulletMatch[1]);
    } else {
      flushList();
      currentParagraph.push(line);
    }
  }

  flushParagraph();
  flushList();

  return (
    <div className="space-y-2.5 text-[14px] sm:text-[14.5px] leading-[1.65] text-[#D8E1EE]">
      {blocks.map((block, bIdx) => {
        if (block.type === 'list') {
          return (
            <ul key={bIdx} className="space-y-1.5 pl-0.5">
              {block.items.map((item, iIdx) => (
                <li key={iIdx} className="flex items-start gap-2.5">
                  <span
                    aria-hidden="true"
                    className="mt-[9px] h-1.5 w-1.5 shrink-0 rounded-full bg-[#D4A017]"
                  />
                  <span className="min-w-0 flex-1">{renderInlineFormatting(item)}</span>
                </li>
              ))}
            </ul>
          );
        }

        return (
          <p key={bIdx} className="text-[#F4F6FA]/95">
            {renderInlineFormatting(block.text)}
          </p>
        );
      })}
    </div>
  );
}

const DAILY_QUESTION_LIMIT = 10;

interface LuckmanworldPanelProps {
  activeChapter: LessonChapter;
  contextSummary: string;
  contextLabel: string;
  messages: ChatMessage[];
  remainingDailyQuestions: number | null;
  onRemainingDailyQuestionsChange: (remaining: number) => void;
  onAddMessages: (newMessages: ChatMessage[]) => void;
  onClearMessages: () => void;
  compact?: boolean;
}

export function LuckmanworldPanel({
  activeChapter,
  contextSummary,
  contextLabel,
  messages,
  remainingDailyQuestions,
  onRemainingDailyQuestionsChange,
  onAddMessages,
  onClearMessages,
  compact = false,
}: LuckmanworldPanelProps) {
  const [input, setInput] = useState('');
  const [loadingTask, setLoadingTask] = useState<LuckmanworldTask | null>(null);
  const [pendingUserText, setPendingUserText] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [promptsOpen, setPromptsOpen] = useState(messages.length === 0);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [showCurlHint, setShowCurlHint] = useState(false);

  const streamEndRef = useRef<HTMLDivElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  const isLoading = loadingTask !== null;

  // Auto-scroll smoothly when messages update or thinking indicator appears
  useEffect(() => {
    streamEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages.length, pendingUserText, error]);

  // Auto-grow composer textarea up to 4 lines (~112px)
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) {
      return;
    }
    el.style.height = 'auto';
    const nextHeight = Math.min(112, Math.max(42, el.scrollHeight));
    el.style.height = `${nextHeight}px`;
  }, [input]);

  async function handleCopyText(id: string, text: string) {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const area = document.createElement('textarea');
      area.value = text;
      area.setAttribute('readonly', '');
      area.style.position = 'absolute';
      area.style.left = '-9999px';
      document.body.appendChild(area);
      area.select();
      document.execCommand('copy');
      document.body.removeChild(area);
    }
    setCopiedId(id);
    window.setTimeout(() => {
      setCopiedId((prev) => (prev === id ? null : prev));
    }, 1800);
  }

  function handleClearChat() {
    if (isLoading) {
      return;
    }
    setError(null);
    setPendingUserText(null);
    onClearMessages();
    setPromptsOpen(true);
  }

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
    setPromptsOpen(false);
  }

  async function runTask(
    task: LuckmanworldTask,
    rawQuestion: string,
    extraContext?: string,
  ) {
    const trimmed = rawQuestion.trim();
    if (isLoading) {
      return;
    }

    if (task === 'general_qa' && !trimmed) {
      setError('Please enter a question (1–500 characters).');
      return;
    }

    if (trimmed.length > 500) {
      setError('Please keep your question within 500 characters.');
      return;
    }

    const displayPrompt =
      trimmed ||
      (task === 'explain_chapter'
        ? 'Explain this chapter simply'
        : task === 'compare_chains'
          ? 'Compare Bitcoin vs. Ethereum'
          : 'Generate a 1-question practice check');

    setLoadingTask(task);
    setPendingUserText(displayPrompt);
    setError(null);
    setPromptsOpen(false);

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: displayPrompt,
      source: 'live',
      task,
      chapterContext: contextLabel,
    };

    const combinedContext = extraContext
      ? `${contextSummary}\n\nPrior Luckmanworld reply for follow-up:\n${extraContext.slice(0, 500)}`
      : contextSummary;

    try {
      const response = await fetch('/api/ask-bitcoin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          task,
          question: displayPrompt,
          context: combinedContext,
          chapterTitle: `Ch ${activeChapter.number}: ${activeChapter.title}`,
        }),
      });

      const contentType = response.headers.get('content-type') || '';
      const isJson = contentType.toLowerCase().includes('application/json');
      let data: {
        answer?: string;
        task?: LuckmanworldTask;
        error?: string;
        remainingDailyQuestions?: number;
      } | null = null;

      if (isJson) {
        try {
          data = (await response.json()) as {
            answer?: string;
            task?: LuckmanworldTask;
            error?: string;
            remainingDailyQuestions?: number;
          };
        } catch {
          data = null;
        }
      }

      const headerRemainingRaw = response.headers.get('x-daily-questions-remaining');
      const headerRemaining =
        headerRemainingRaw !== null ? Number.parseInt(headerRemainingRaw, 10) : Number.NaN;
      if (typeof data?.remainingDailyQuestions === 'number' && Number.isFinite(data.remainingDailyQuestions)) {
        onRemainingDailyQuestionsChange(Math.max(0, data.remainingDailyQuestions));
      } else if (Number.isFinite(headerRemaining) && headerRemaining >= 0) {
        onRemainingDailyQuestionsChange(headerRemaining);
      }

      if (!response.ok) {
        const statusLabel = `HTTP ${response.status}${response.statusText ? ` ${response.statusText}` : ''}`;
        const detail =
          data?.error ||
          (!isJson
            ? 'The API returned a non-JSON error response.'
            : 'Luckmanworld could not answer right now.');
        setError(
          `${statusLabel}: ${detail} Instant preset comparison chips remain available offline.`,
        );
        return;
      }

      if (!data?.answer) {
        setError(
          `HTTP ${response.status}: Luckmanworld returned an unexpected or empty response. Try one of the instant preset chips above.`,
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
          task: data.task ?? task,
          chapterContext: contextLabel,
        },
      ]);

      if (task === 'general_qa' && rawQuestion === input) {
        setInput('');
      }
    } catch {
      setError(
        'Network error reaching /api/ask-bitcoin. Instant preset comparison chips work offline.',
      );
    } finally {
      setLoadingTask(null);
      setPendingUserText(null);
    }
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    void runTask('general_qa', input);
  }

  function handleKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (!isLoading && input.trim()) {
        void runTask('general_qa', input);
      }
    }
  }

  return (
    <div
      className={`flex h-full min-h-0 flex-col overflow-hidden ${
        compact
          ? 'bg-[#081326]'
          : 'rounded-2xl border border-white/15 bg-[#0B1F3A]'
      }`}
    >
      {/* 1. Pinned Top Header + Collapsible Quick Prompts Strip */}
      <div className="shrink-0 border-b border-white/12 bg-[#0B1F3A]">
        <div className="flex items-center justify-between gap-3 px-4 py-3 sm:px-5">
          {!compact ? (
            <div className="flex min-w-0 items-center gap-3">
              <LuckmanworldAvatar size="md" />
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <h1 className="font-display text-lg sm:text-xl font-bold tracking-tight text-[#F4F6FA] truncate">
                    Luckmanworld
                  </h1>
                  <span className="hidden sm:inline text-[11px] font-mono-tabular text-[#D4A017] truncate">
                    · {contextLabel}
                  </span>
                </div>
                <p className="text-xs text-[#B8C4D9] truncate">
                  {LUCKMANWORLD_SUBTITLE}
                </p>
              </div>
            </div>
          ) : (
            <div className="min-w-0">
              <p className="text-xs font-semibold text-[#D4A017] truncate">
                Context: {contextLabel}
              </p>
            </div>
          )}

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setPromptsOpen((prev) => !prev)}
              aria-expanded={promptsOpen}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-white/15 bg-[#081326] px-2.5 py-1.5 text-xs font-semibold text-[#C6D1E2] hover:border-[#D4A017]/60 hover:text-[#F4F6FA] transition-colors cursor-pointer whitespace-nowrap"
            >
              <span>Quick Prompts</span>
              <ChevronDown
                className={`h-3.5 w-3.5 transition-transform duration-150 ${
                  promptsOpen ? 'rotate-180' : ''
                }`}
                aria-hidden="true"
              />
            </button>

            {messages.length > 0 && (
              <button
                type="button"
                onClick={handleClearChat}
                disabled={isLoading}
                aria-label="Start new chat"
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-white/15 bg-[#081326] px-2.5 py-1.5 text-xs font-semibold text-[#C6D1E2] hover:border-[#D4A017]/60 hover:text-[#D4A017] disabled:opacity-45 transition-colors cursor-pointer whitespace-nowrap"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>New Chat</span>
              </button>
            )}
          </div>
        </div>

        {/* Collapsible Live Actions + Horizontal Offline Preset Chips */}
        {promptsOpen && (
          <div className="border-t border-white/10 bg-[#081326]/70 px-4 py-3 sm:px-5 space-y-2.5">
            {/* Live Task Chips */}
            <div className="flex gap-2 overflow-x-auto pb-0.5">
              <button
                type="button"
                disabled={isLoading}
                onClick={() => void runTask('explain_chapter', 'Explain this chapter simply')}
                className="group inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-lg border border-[#D4A017]/55 bg-[#0B1F3A] px-3 py-1.5 text-xs font-semibold text-[#F4F6FA] hover:bg-[#D4A017] hover:text-[#081326] disabled:opacity-50 transition-colors cursor-pointer whitespace-nowrap"
              >
                <Sparkles className="h-3.5 w-3.5 text-[#D4A017] group-hover:text-[#081326] transition-colors" aria-hidden="true" />
                <span>
                  {loadingTask === 'explain_chapter'
                    ? 'Explaining...'
                    : 'Explain this chapter simply'}
                </span>
              </button>

              <button
                type="button"
                disabled={isLoading}
                onClick={() => void runTask('compare_chains', 'Compare Bitcoin vs. Ethereum')}
                className="group inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-lg border border-[#D4A017]/55 bg-[#0B1F3A] px-3 py-1.5 text-xs font-semibold text-[#F4F6FA] hover:bg-[#D4A017] hover:text-[#081326] disabled:opacity-50 transition-colors cursor-pointer whitespace-nowrap"
              >
                <GitCompare className="h-3.5 w-3.5 text-[#D4A017] group-hover:text-[#081326] transition-colors" aria-hidden="true" />
                <span>
                  {loadingTask === 'compare_chains'
                    ? 'Comparing...'
                    : 'Compare Bitcoin vs. Ethereum'}
                </span>
              </button>

              <button
                type="button"
                disabled={isLoading}
                onClick={() => void runTask('quiz_coach', 'Generate a 1-question practice check')}
                className="group inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-lg border border-[#D4A017]/55 bg-[#0B1F3A] px-3 py-1.5 text-xs font-semibold text-[#F4F6FA] hover:bg-[#D4A017] hover:text-[#081326] disabled:opacity-50 transition-colors cursor-pointer whitespace-nowrap"
              >
                <HelpCircle className="h-3.5 w-3.5 text-[#D4A017] group-hover:text-[#081326] transition-colors" aria-hidden="true" />
                <span>
                  {loadingTask === 'quiz_coach'
                    ? 'Drafting...'
                    : 'Generate a 1-question practice check'}
                </span>
              </button>
            </div>

            {/* Compact Horizontal Scrollable Offline Preset Chips */}
            <div className="flex items-center gap-2 overflow-x-auto pb-0.5" aria-label="Offline preset comparisons">
              <span className="shrink-0 text-[11px] font-semibold text-[#7E91B0]">
                Offline Guides:
              </span>
              {LUCKMANWORLD_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => handleSelectPreset(preset)}
                  className="inline-flex min-h-[36px] shrink-0 items-center gap-1.5 rounded-lg border border-white/15 bg-[#0B1F3A] px-3 py-1.5 text-xs font-medium text-[#D8E1EE] hover:border-[#D4A017]/65 hover:text-[#F4F6FA] transition-colors cursor-pointer whitespace-nowrap"
                >
                  <span className="text-[#D4A017] font-semibold">{preset.topic}</span>
                  <span aria-hidden="true" className="text-[#7E91B0]">·</span>
                  <span>{preset.title}</span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* 2. Scrollable Message Stream */}
      <section
        aria-label="Luckmanworld conversation"
        className="flex-1 min-h-0 overflow-y-auto bg-[#081326]/65 px-4 py-4 sm:px-5 space-y-4"
      >
        {messages.length === 0 && !pendingUserText ? (
          <div className="flex h-full min-h-[180px] flex-col items-center justify-center py-6 text-center">
            <LuckmanworldAvatar size="lg" />
            <p className="mt-3 text-base font-semibold text-[#F4F6FA]">
              Ask Luckmanworld anything about Bitcoin mechanics
            </p>
            <p className="mt-1.5 max-w-md text-xs sm:text-sm leading-relaxed text-[#9AB0CE]">
              Tap a quick action or offline comparison chip above, or ask a question below grounded in <span className="text-[#D4A017] font-medium">{contextLabel}</span>.
            </p>
          </div>
        ) : (
          <>
            {messages.map((msg) => {
              const isUser = msg.role === 'user';

              if (isUser) {
                return (
                  <div key={msg.id} className="flex justify-end">
                    <div className="max-w-[85%] sm:max-w-[78%] rounded-2xl rounded-tr-sm border border-[#D4A017]/45 bg-[#D4A017]/15 px-4 py-2.5 text-sm leading-relaxed text-[#F4F6FA]">
                      <p className="whitespace-pre-line">{msg.content}</p>
                    </div>
                  </div>
                );
              }

              return (
                <div key={msg.id} className="flex items-start gap-2.5 sm:gap-3">
                  <LuckmanworldAvatar size="sm" />
                  <div className="min-w-0 max-w-[90%] sm:max-w-[85%] flex-1">
                    <div className="rounded-2xl rounded-tl-sm border border-white/12 bg-[#0B1F3A] px-4 py-3.5">
                      <p className="mb-2 flex flex-wrap items-center gap-1.5 text-[11px] font-semibold text-[#D4A017]">
                        <span>Luckmanworld</span>
                        {msg.task && (
                          <>
                            <span aria-hidden="true" className="text-[#7E91B0]">·</span>
                            <span className="font-medium text-[#F4F6FA]">
                              {TASK_BADGE_LABELS[msg.task]}
                            </span>
                          </>
                        )}
                        <span aria-hidden="true" className="text-[#7E91B0]">·</span>
                        <span className="font-normal text-[#9AB0CE]">
                          {msg.source === 'preset' ? 'Offline Reference' : 'Live Answer'}
                        </span>
                      </p>

                      <FormattedMessageBody content={msg.content} />
                    </div>

                    {/* One-tap Copy + Quick Follow-up Chips */}
                    <div className="mt-1.5 flex flex-wrap items-center gap-1.5 pl-1">
                      <button
                        type="button"
                        onClick={() => void handleCopyText(msg.id, msg.content)}
                        className="inline-flex min-h-[32px] items-center gap-1 rounded-md border border-white/12 bg-[#0B1F3A] px-2.5 py-1 text-[11px] font-semibold text-[#C6D1E2] hover:border-[#D4A017]/60 hover:text-[#F4F6FA] transition-colors cursor-pointer whitespace-nowrap"
                      >
                        {copiedId === msg.id ? (
                          <>
                            <Check className="h-3 w-3 text-[#D4A017]" aria-hidden="true" />
                            <span className="text-[#D4A017]">Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-3 w-3" aria-hidden="true" />
                            <span>Copy</span>
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        disabled={isLoading}
                        onClick={() =>
                          void runTask(
                            'general_qa',
                            'Go deeper on the protocol mechanics of your last explanation.',
                            msg.content,
                          )
                        }
                        className="inline-flex min-h-[32px] items-center rounded-md border border-white/12 bg-[#0B1F3A] px-2.5 py-1 text-[11px] font-medium text-[#C6D1E2] hover:border-[#D4A017]/60 hover:text-[#D4A017] disabled:opacity-45 transition-colors cursor-pointer whitespace-nowrap"
                      >
                        Go deeper
                      </button>

                      <button
                        type="button"
                        disabled={isLoading}
                        onClick={() =>
                          void runTask(
                            'general_qa',
                            'Give one concrete Bitcoin protocol example of your last point.',
                            msg.content,
                          )
                        }
                        className="inline-flex min-h-[32px] items-center rounded-md border border-white/12 bg-[#0B1F3A] px-2.5 py-1 text-[11px] font-medium text-[#C6D1E2] hover:border-[#D4A017]/60 hover:text-[#D4A017] disabled:opacity-45 transition-colors cursor-pointer whitespace-nowrap"
                      >
                        Give an example
                      </button>

                      <button
                        type="button"
                        disabled={isLoading}
                        onClick={() =>
                          void runTask(
                            'quiz_coach',
                            'Quiz me with 1 multiple-choice check on this explanation.',
                            msg.content,
                          )
                        }
                        className="inline-flex min-h-[32px] items-center rounded-md border border-white/12 bg-[#0B1F3A] px-2.5 py-1 text-[11px] font-medium text-[#C6D1E2] hover:border-[#D4A017]/60 hover:text-[#D4A017] disabled:opacity-45 transition-colors cursor-pointer whitespace-nowrap"
                      >
                        Quiz me on this
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}

            {/* Optimistic User Bubble + Animated Thinking Indicator */}
            {pendingUserText && (
              <>
                <div className="flex justify-end">
                  <div className="max-w-[85%] sm:max-w-[78%] rounded-2xl rounded-tr-sm border border-[#D4A017]/45 bg-[#D4A017]/15 px-4 py-2.5 text-sm leading-relaxed text-[#F4F6FA]">
                    <p className="whitespace-pre-line">{pendingUserText}</p>
                  </div>
                </div>

                <div className="flex items-start gap-2.5 sm:gap-3" aria-live="polite">
                  <LuckmanworldAvatar size="sm" />
                  <div className="rounded-2xl rounded-tl-sm border border-[#D4A017]/30 bg-[#0B1F3A] px-4 py-3">
                    <div className="flex items-center gap-2 text-xs font-semibold text-[#D4A017]">
                      <span>Luckmanworld</span>
                      <span aria-hidden="true" className="text-[#7E91B0]">·</span>
                      <span className="text-[#C6D1E2]">Thinking</span>
                      <span className="inline-flex items-center gap-1" aria-hidden="true">
                        <span className="h-1.5 w-1.5 rounded-full bg-[#D4A017] animate-pulse" />
                        <span className="h-1.5 w-1.5 rounded-full bg-[#D4A017] animate-pulse [animation-delay:150ms]" />
                        <span className="h-1.5 w-1.5 rounded-full bg-[#D4A017] animate-pulse [animation-delay:300ms]" />
                      </span>
                    </div>
                  </div>
                </div>
              </>
            )}
          </>
        )}
        <div ref={streamEndRef} />
      </section>

      {/* 3. Sticky Bottom Composer */}
      <form
        onSubmit={handleSubmit}
        className="shrink-0 border-t border-white/12 bg-[#0B1F3A] px-4 py-3 sm:px-5 sm:py-3.5"
      >
        {error && (
          <div
            role="alert"
            className="mb-3 flex items-start gap-2 rounded-lg border border-red-400/45 bg-red-950/40 p-2.5 text-xs leading-relaxed text-red-200"
          >
            <AlertCircle className="h-4 w-4 shrink-0 text-red-300 mt-0.5" aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}

        <div className="flex items-end gap-2.5">
          <label
            htmlFor={compact ? 'lw-drawer-input' : 'lw-page-input'}
            className="sr-only"
          >
            Ask Luckmanworld a Bitcoin question
          </label>
          <textarea
            ref={textareaRef}
            id={compact ? 'lw-drawer-input' : 'lw-page-input'}
            rows={1}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            maxLength={500}
            placeholder="Ask about this chapter, active lab values, or Bitcoin vs. Ethereum..."
            className="min-h-[42px] max-h-[112px] flex-1 resize-none rounded-xl border border-white/15 bg-[#081326] px-3.5 py-2.5 text-sm leading-snug text-[#F4F6FA] placeholder:text-[#7E91B0] focus:border-[#D4A017] focus:outline-none"
          />
          <button
            type="submit"
            disabled={isLoading || !input.trim()}
            aria-label="Send message to Luckmanworld"
            className="inline-flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-xl bg-[#D4A017] text-[#081326] hover:bg-[#E5BA47] disabled:cursor-not-allowed disabled:opacity-40 transition-colors cursor-pointer"
          >
            <Send className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-2 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-[11px] text-[#9AB0CE]">
          <span className="truncate max-w-[180px] sm:max-w-[240px]">
            Context: {contextLabel}
          </span>

          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 shrink-0">
            <span className="hidden sm:inline text-[#7E91B0]">
              Enter to send · Shift+Enter newline
            </span>
            <span
              aria-live="polite"
              className={`font-mono-tabular ${
                remainingDailyQuestions === 0
                  ? 'font-semibold text-red-300'
                  : remainingDailyQuestions !== null && remainingDailyQuestions <= 3
                    ? 'font-semibold text-[#D4A017]'
                    : 'text-[#9AB0CE]'
              }`}
            >
              {remainingDailyQuestions === null
                ? `${DAILY_QUESTION_LIMIT}/day live limit`
                : `${remainingDailyQuestions}/${DAILY_QUESTION_LIMIT} left today`}
            </span>
            <button
              type="button"
              onClick={() => setShowCurlHint((prev) => !prev)}
              className="inline-flex items-center gap-1 font-mono-tabular text-[#D4A017] hover:text-[#E5BA47] transition-colors cursor-pointer"
            >
              <Terminal className="h-3 w-3" aria-hidden="true" />
              <span>curl</span>
            </button>
            <span className="font-mono-tabular text-[#9AB0CE]">{input.length}/500</span>
          </div>
        </div>

        {showCurlHint && (
          <div className="mt-2 flex items-center justify-between gap-2 rounded-lg border border-white/10 bg-[#081326] px-3 py-2">
            <code className="min-w-0 flex-1 overflow-x-auto whitespace-nowrap font-mono-tabular text-[11px] text-[#C6D1E2]">
              {CURL_SNIPPET}
            </code>
            <button
              type="button"
              onClick={() => void handleCopyText('curl-hint', CURL_SNIPPET)}
              className="shrink-0 text-[11px] font-semibold text-[#D4A017] hover:text-[#E5BA47] cursor-pointer"
            >
              {copiedId === 'curl-hint' ? 'Copied' : 'Copy'}
            </button>
          </div>
        )}
      </form>
    </div>
  );
}
