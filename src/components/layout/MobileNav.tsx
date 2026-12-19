import {
  BookOpen,
  Check,
  CheckSquare,
  ListOrdered,
  MessageSquare,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { LESSON_CHAPTERS } from '@/src/data/lessons/chapters';
import type { ChapterId } from '@/src/types/lesson';
import type { ActiveView } from './TopBar';

interface MobileBottomBarProps {
  activeView: ActiveView;
  completedCount: number;
  totalChapters: number;
  onSelectView: (view: ActiveView) => void;
  onOpenDrawer: () => void;
}

export function MobileBottomBar({
  activeView,
  completedCount,
  totalChapters,
  onSelectView,
  onOpenDrawer,
}: MobileBottomBarProps) {
  return (
    <nav
      aria-label="Mobile bottom navigation"
      className="fixed bottom-0 left-0 right-0 z-40 border-t border-white/15 bg-[#081326]/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md md:hidden"
    >
      <div className="grid h-14 grid-cols-5 items-center">
        <button
          type="button"
          onClick={onOpenDrawer}
          className="flex h-full min-h-[44px] flex-col items-center justify-center gap-0.5 text-[#B8C4D9] hover:text-[#F4F6FA] cursor-pointer"
        >
          <ListOrdered className="h-5 w-5" aria-hidden="true" />
          <span className="text-[10px] font-medium tracking-tight font-mono-tabular">
            Ch {completedCount}/{totalChapters}
          </span>
        </button>

        <button
          type="button"
          onClick={() => onSelectView('reader')}
          className={`flex h-full min-h-[44px] flex-col items-center justify-center gap-0.5 cursor-pointer ${
            activeView === 'reader' ? 'text-[#D4A017]' : 'text-[#B8C4D9] hover:text-[#F4F6FA]'
          }`}
        >
          <BookOpen className="h-5 w-5" aria-hidden="true" />
          <span className="text-[10px] font-medium tracking-tight">Reader</span>
        </button>

        <button
          type="button"
          onClick={() => onSelectView('labs')}
          className={`flex h-full min-h-[44px] flex-col items-center justify-center gap-0.5 cursor-pointer ${
            activeView === 'labs' ? 'text-[#D4A017]' : 'text-[#B8C4D9] hover:text-[#F4F6FA]'
          }`}
        >
          <SlidersHorizontal className="h-5 w-5" aria-hidden="true" />
          <span className="text-[10px] font-medium tracking-tight">Labs</span>
        </button>

        <button
          type="button"
          onClick={() => onSelectView('quiz')}
          className={`flex h-full min-h-[44px] flex-col items-center justify-center gap-0.5 cursor-pointer ${
            activeView === 'quiz' ? 'text-[#D4A017]' : 'text-[#B8C4D9] hover:text-[#F4F6FA]'
          }`}
        >
          <CheckSquare className="h-5 w-5" aria-hidden="true" />
          <span className="text-[10px] font-medium tracking-tight">Quiz</span>
        </button>

        <button
          type="button"
          onClick={() => onSelectView('ask')}
          className={`flex h-full min-h-[44px] flex-col items-center justify-center gap-0.5 cursor-pointer ${
            activeView === 'ask' ? 'text-[#D4A017]' : 'text-[#B8C4D9] hover:text-[#F4F6FA]'
          }`}
        >
          <MessageSquare className="h-5 w-5" aria-hidden="true" />
          <span className="text-[10px] font-medium tracking-tight">Lw AI</span>
        </button>
      </div>
    </nav>
  );
}

interface SyllabusDrawerProps {
  open: boolean;
  activeChapterId: ChapterId;
  completedChapters: ChapterId[];
  onClose: () => void;
  onSelectChapter: (id: ChapterId) => void;
  onOpenLabs: () => void;
  onOpenQuiz: () => void;
}

export function SyllabusDrawer({
  open,
  activeChapterId,
  completedChapters,
  onClose,
  onSelectChapter,
  onOpenLabs,
  onOpenQuiz,
}: SyllabusDrawerProps) {
  if (!open) {
    return null;
  }

  const completedCount = completedChapters.length;
  const totalCount = LESSON_CHAPTERS.length;
  const pct = Math.round((completedCount / totalCount) * 100);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end md:items-center md:justify-center bg-black/70 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Course syllabus and chapter progress"
    >
      <div
        className="absolute inset-0"
        onClick={onClose}
        aria-hidden="true"
      />
      <div className="relative z-10 flex max-h-[85vh] w-full flex-col rounded-t-3xl md:rounded-2xl md:max-w-lg border border-white/15 bg-[#0B1F3A] shadow-2xl">
        <div className="mx-auto mt-3 h-1.5 w-10 rounded-full bg-white/20 md:hidden" />

        <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
          <div>
            <h2 className="font-display text-lg font-semibold text-[#F4F6FA]">
              Course Syllabus
            </h2>
            <p className="mt-0.5 font-mono-tabular text-xs text-[#D4A017]">
              {completedCount} of {totalCount} chapters completed ({pct}%)
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close syllabus"
            className="flex h-11 w-11 items-center justify-center rounded-lg border border-white/10 bg-[#081326] text-[#B8C4D9] hover:text-[#F4F6FA] cursor-pointer"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="overflow-y-auto px-5 py-4">
          <div className="mb-4 h-1.5 w-full overflow-hidden rounded-full bg-[#081326]">
            <div
              className="h-full bg-[#D4A017]"
              style={{ width: `${pct}%` }}
            />
          </div>

          <div className="flex flex-col gap-2">
            {LESSON_CHAPTERS.map((chapter) => {
              const isCompleted = completedChapters.includes(chapter.id);
              const isCurrent = chapter.id === activeChapterId;

              return (
                <button
                  key={chapter.id}
                  type="button"
                  onClick={() => {
                    onSelectChapter(chapter.id);
                    onClose();
                  }}
                  className={`flex min-h-[56px] w-full items-center justify-between gap-3 rounded-xl border p-3.5 text-left transition-colors cursor-pointer ${
                    isCurrent
                      ? 'border-[#D4A017]/60 bg-[#102849] text-[#F4F6FA]'
                      : 'border-white/10 bg-[#081326] text-[#B8C4D9] hover:border-white/25 hover:text-[#F4F6FA]'
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 text-xs text-[#7E91B0]">
                      <span className="font-mono-tabular text-[#D4A017]">
                        Ch {chapter.number}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{chapter.readTimeMinutes} min read</span>
                    </div>
                    <p className="mt-0.5 text-sm font-semibold text-[#F4F6FA]">
                      {chapter.title}
                    </p>
                  </div>
                  <span
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-xs font-medium ${
                      isCompleted
                        ? 'bg-[#D4A017]/20 text-[#D4A017]'
                        : 'bg-[#0B1F3A] text-[#7E91B0]'
                    }`}
                  >
                    {isCompleted ? (
                      <Check className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <span className="font-mono-tabular">{chapter.number}</span>
                    )}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 border-t border-white/10 p-4">
          <button
            type="button"
            onClick={() => {
              onOpenLabs();
              onClose();
            }}
            className="flex min-h-[48px] items-center justify-center rounded-xl border border-[#D4A017]/50 bg-[#081326] px-4 py-2.5 text-sm font-semibold text-[#F4F6FA] hover:border-[#D4A017] transition-colors cursor-pointer"
          >
            Protocol Labs
          </button>
          <button
            type="button"
            onClick={() => {
              onOpenQuiz();
              onClose();
            }}
            className="flex min-h-[48px] items-center justify-center rounded-xl bg-[#D4A017] px-4 py-2.5 text-sm font-semibold text-[#081326] hover:bg-[#E5BA47] transition-colors cursor-pointer"
          >
            Quiz Hub
          </button>
        </div>
      </div>
    </div>
  );
}
