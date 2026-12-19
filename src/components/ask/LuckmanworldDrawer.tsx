import { X } from 'lucide-react';
import {
  LUCKMANWORLD_SUBTITLE,
  LuckmanworldAvatar,
  LuckmanworldPanel,
  type ChatMessage,
} from './LuckmanworldPanel';
import type { LessonChapter } from '@/src/types/lesson';

interface LuckmanworldDrawerProps {
  open: boolean;
  activeChapter: LessonChapter;
  contextSummary: string;
  contextLabel: string;
  messages: ChatMessage[];
  remainingDailyQuestions: number | null;
  onRemainingDailyQuestionsChange: (remaining: number) => void;
  onAddMessages: (newMessages: ChatMessage[]) => void;
  onClearMessages: () => void;
  onClose: () => void;
}

export function LuckmanworldDrawer({
  open,
  activeChapter,
  contextSummary,
  contextLabel,
  messages,
  remainingDailyQuestions,
  onRemainingDailyQuestionsChange,
  onAddMessages,
  onClearMessages,
  onClose,
}: LuckmanworldDrawerProps) {
  if (!open) {
    return null;
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-end md:items-stretch bg-black/70 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Luckmanworld AI assistant drawer"
    >
      <div
        className="absolute inset-0"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="relative z-10 flex h-[88dvh] md:h-full w-full md:max-w-lg flex-col overflow-hidden rounded-t-3xl md:rounded-none border-t md:border-t-0 md:border-l border-white/15 bg-[#081326] pb-[env(safe-area-inset-bottom)] shadow-2xl">
        <div className="mx-auto mt-2.5 h-1.5 w-10 shrink-0 rounded-full bg-white/20 md:hidden" />

        <div className="flex shrink-0 items-center justify-between gap-3 border-b border-white/12 bg-[#0B1F3A] px-4 py-3 sm:px-5 sm:py-3.5">
          <div className="flex items-center gap-3 min-w-0">
            <LuckmanworldAvatar size="sm" />
            <div className="min-w-0">
              <h2 className="font-display text-base font-bold text-[#F4F6FA] truncate">
                Luckmanworld
              </h2>
              <p className="text-[11px] text-[#C6D1E2] truncate">
                {LUCKMANWORLD_SUBTITLE}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close Luckmanworld drawer"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-white/15 bg-[#081326] text-[#C6D1E2] hover:border-[#D4A017]/60 hover:text-[#F4F6FA] transition-colors cursor-pointer"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
          <LuckmanworldPanel
            activeChapter={activeChapter}
            contextSummary={contextSummary}
            contextLabel={contextLabel}
            messages={messages}
            remainingDailyQuestions={remainingDailyQuestions}
            onRemainingDailyQuestionsChange={onRemainingDailyQuestionsChange}
            onAddMessages={onAddMessages}
            onClearMessages={onClearMessages}
            compact
          />
        </div>
      </div>
    </div>
  );
}
