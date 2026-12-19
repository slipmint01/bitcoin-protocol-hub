import { Check, ChevronRight, MessageSquare, SlidersHorizontal } from 'lucide-react';
import { LESSON_CHAPTERS } from '@/src/data/lessons/chapters';
import type { ChapterId } from '@/src/types/lesson';
import type { ActiveView } from './TopBar';

interface ChapterSidebarProps {
  activeChapterId: ChapterId;
  activeView: ActiveView;
  completedChapters: ChapterId[];
  quizScoreCount: number;
  quizTotalCount: number;
  onSelectChapter: (id: ChapterId) => void;
  onSelectView: (view: ActiveView) => void;
  onOpenLuckmanworldDrawer: () => void;
}

export function ChapterSidebar({
  activeChapterId,
  activeView,
  completedChapters,
  quizScoreCount,
  quizTotalCount,
  onSelectChapter,
  onSelectView,
  onOpenLuckmanworldDrawer,
}: ChapterSidebarProps) {
  const completedCount = completedChapters.length;
  const totalCount = LESSON_CHAPTERS.length;
  const progressPercent = Math.round((completedCount / totalCount) * 100);

  return (
    <aside
      aria-label="Curriculum chapters"
      className="hidden lg:flex lg:w-72 lg:shrink-0 lg:flex-col lg:gap-5"
    >
      <div className="sticky top-20 flex flex-col gap-4">
        {/* Ch 0 → Ch 6 Curriculum Order */}
        <section className="rounded-xl border border-white/10 bg-[#0B1F3A] p-4">
          <div className="flex items-baseline justify-between gap-2">
            <h2 className="text-sm font-semibold text-[#F4F6FA]">Curriculum</h2>
            <span className="font-mono-tabular text-xs text-[#D4A017]">
              {completedCount}/{totalCount} ({progressPercent}%)
            </span>
          </div>
          <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-[#081326]">
            <div
              className="h-full bg-[#D4A017] transition-transform duration-200 origin-left"
              style={{ width: `${progressPercent}%` }}
            />
          </div>

          <nav className="mt-3.5 flex flex-col gap-1" aria-label="Chapters">
            {LESSON_CHAPTERS.map((chapter) => {
              const isCompleted = completedChapters.includes(chapter.id);
              const isCurrent = activeView === 'reader' && activeChapterId === chapter.id;

              return (
                <button
                  key={chapter.id}
                  type="button"
                  onClick={() => {
                    onSelectChapter(chapter.id);
                    onSelectView('reader');
                  }}
                  className={`group flex min-h-[46px] w-full items-center justify-between gap-2.5 rounded-lg px-3 py-2 text-left transition-colors cursor-pointer ${
                    isCurrent
                      ? 'bg-[#102849] text-[#F4F6FA] ring-1 ring-[#D4A017]/50'
                      : 'text-[#B8C4D9] hover:bg-[#081326]/70 hover:text-[#F4F6FA]'
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 text-[11px] text-[#7E91B0]">
                      <span className="font-mono-tabular text-[#D4A017]">
                        Ch {chapter.number}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{chapter.readTimeMinutes} min</span>
                    </div>
                    <p className="mt-0.5 truncate text-sm font-medium">{chapter.shortTitle}</p>
                  </div>
                  {isCompleted ? (
                    <span
                      aria-label="Completed"
                      className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-[#D4A017]/15 text-[#D4A017]"
                    >
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    </span>
                  ) : (
                    <ChevronRight
                      className="h-4 w-4 shrink-0 text-[#7E91B0] group-hover:text-[#F4F6FA]"
                      aria-hidden="true"
                    />
                  )}
                </button>
              );
            })}
          </nav>
        </section>

        {/* Protocol Labs */}
        <section className="rounded-xl border border-white/10 bg-[#0B1F3A] p-4">
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="h-4 w-4 text-[#D4A017]" aria-hidden="true" />
            <h2 className="text-sm font-semibold text-[#F4F6FA]">Protocol Labs</h2>
          </div>
          <p className="mt-1 text-xs leading-relaxed text-[#B8C4D9]">
            SegWit WU, Nakamoto Reorg, Consensus Drill.
          </p>
          <button
            type="button"
            onClick={() => onSelectView('labs')}
            className={`mt-3 flex min-h-[42px] w-full items-center justify-center rounded-lg px-4 py-2 text-xs font-semibold transition-colors cursor-pointer ${
              activeView === 'labs'
                ? 'bg-[#D4A017] text-[#081326]'
                : 'border border-white/15 bg-[#081326] text-[#F4F6FA] hover:border-[#D4A017]'
            }`}
          >
            Open Protocol Labs
          </button>
        </section>

        {/* Quiz Hub */}
        <section className="rounded-xl border border-white/10 bg-[#0B1F3A] p-4">
          <div className="flex items-baseline justify-between">
            <h2 className="text-sm font-semibold text-[#F4F6FA]">Quiz Hub</h2>
            <span className="font-mono-tabular text-xs text-[#B8C4D9]">
              {quizScoreCount}/{quizTotalCount}
            </span>
          </div>
          <button
            type="button"
            onClick={() => onSelectView('quiz')}
            className={`mt-3 flex min-h-[42px] w-full items-center justify-center rounded-lg px-4 py-2 text-xs font-semibold transition-colors cursor-pointer ${
              activeView === 'quiz'
                ? 'bg-[#D4A017] text-[#081326]'
                : 'border border-white/15 bg-[#081326] text-[#F4F6FA] hover:border-[#D4A017]'
            }`}
          >
            Open Quiz Hub
          </button>
        </section>

        {/* Luckmanworld AI */}
        <section className="rounded-xl border border-[#D4A017]/30 bg-[#0B1F3A] p-4">
          <div className="flex items-center gap-2">
            <MessageSquare className="h-4 w-4 text-[#D4A017]" aria-hidden="true" />
            <h2 className="text-sm font-semibold text-[#F4F6FA]">Luckmanworld</h2>
          </div>
          <p className="mt-1 text-xs leading-relaxed text-[#B8C4D9]">
            Bitcoin Protocol &amp; Comparison Guide.
          </p>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => onSelectView('ask')}
              className={`flex min-h-[40px] items-center justify-center rounded-lg px-2.5 py-2 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                activeView === 'ask'
                  ? 'bg-[#D4A017] text-[#081326]'
                  : 'bg-[#D4A017]/15 text-[#D4A017] hover:bg-[#D4A017] hover:text-[#081326]'
              }`}
            >
              Open View
            </button>
            <button
              type="button"
              onClick={onOpenLuckmanworldDrawer}
              className="flex min-h-[40px] items-center justify-center rounded-lg border border-white/15 bg-[#081326] px-2.5 py-2 text-xs font-medium text-[#F4F6FA] hover:border-[#D4A017]/60 transition-colors cursor-pointer whitespace-nowrap"
            >
              Quick Drawer
            </button>
          </div>
        </section>
      </div>
    </aside>
  );
}
