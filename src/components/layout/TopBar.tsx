import { Menu } from 'lucide-react';

export type ActiveView = 'reader' | 'labs' | 'quiz' | 'ask';

interface TopBarProps {
  activeView: ActiveView;
  completedCount: number;
  totalChapters: number;
  readingProgress?: number;
  onSelectView: (view: ActiveView) => void;
  onOpenDrawer: () => void;
}

export function TopBar({
  activeView,
  completedCount,
  totalChapters,
  readingProgress = 0,
  onSelectView,
  onOpenDrawer,
}: TopBarProps) {
  const pct = Math.round((completedCount / totalChapters) * 100);
  const clampedProgress = Math.min(1, Math.max(0, readingProgress));

  return (
    <header className="sticky top-0 z-30 border-b border-white/10 bg-[#081326]/95 backdrop-blur-md">
      <div className="mx-auto flex h-11 sm:h-14 max-w-7xl items-center justify-between gap-4 sm:gap-8 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Single-line wordmark */}
        <button
          type="button"
          onClick={() => onSelectView('reader')}
          className="font-display text-base sm:text-lg font-bold tracking-tight text-[#F4F6FA] hover:text-[#D4A017] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          Sound Ledger
        </button>

        {/* Zone 2: Clean single-line navigation links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-6 text-sm font-semibold"
        >
          <button
            type="button"
            onClick={() => onSelectView('reader')}
            className={`min-h-[40px] px-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeView === 'reader'
                ? 'text-[#D4A017] underline decoration-[#D4A017] decoration-2 underline-offset-8'
                : 'text-[#C6D1E2] hover:text-[#F4F6FA]'
            }`}
          >
            Lessons
          </button>
          <button
            type="button"
            onClick={() => onSelectView('labs')}
            className={`min-h-[40px] px-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeView === 'labs'
                ? 'text-[#D4A017] underline decoration-[#D4A017] decoration-2 underline-offset-8'
                : 'text-[#C6D1E2] hover:text-[#F4F6FA]'
            }`}
          >
            Protocol Labs
          </button>
          <button
            type="button"
            onClick={() => onSelectView('quiz')}
            className={`min-h-[40px] px-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeView === 'quiz'
                ? 'text-[#D4A017] underline decoration-[#D4A017] decoration-2 underline-offset-8'
                : 'text-[#C6D1E2] hover:text-[#F4F6FA]'
            }`}
          >
            Quiz Hub
          </button>
          <button
            type="button"
            onClick={() => onSelectView('ask')}
            className={`min-h-[40px] px-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeView === 'ask'
                ? 'text-[#D4A017] underline decoration-[#D4A017] decoration-2 underline-offset-8'
                : 'text-[#C6D1E2] hover:text-[#F4F6FA]'
            }`}
          >
            Luckmanworld
          </button>
        </nav>

        {/* Zone 3: Single primary action / progress trigger */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onOpenDrawer}
            aria-label={`Open chapter syllabus (${completedCount} of ${totalChapters} completed)`}
            className="inline-flex min-h-[34px] sm:min-h-[40px] items-center gap-2 rounded-lg border border-white/15 bg-[#0B1F3A] px-2.5 sm:px-3 py-1 sm:py-1.5 text-xs font-semibold text-[#F4F6FA] hover:border-[#D4A017]/70 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <svg className="h-3.5 w-3.5 sm:h-4 sm:w-4 shrink-0 -rotate-90" viewBox="0 0 20 20" aria-hidden="true">
              <circle
                cx="10"
                cy="10"
                r="7.5"
                fill="none"
                stroke="#1F365C"
                strokeWidth="2.5"
              />
              <circle
                cx="10"
                cy="10"
                r="7.5"
                fill="none"
                stroke="#D4A017"
                strokeWidth="2.5"
                strokeDasharray={47.12}
                strokeDashoffset={47.12 - (47.12 * pct) / 100}
                strokeLinecap="round"
              />
            </svg>
            <span className="font-mono-tabular">
              {completedCount}/{totalChapters} Done
            </span>
            <Menu className="h-3.5 w-3.5 text-[#B8C4D9] md:hidden" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Subtle reading-progress hairline (compositor-only transform) */}
      {activeView === 'reader' && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] bg-white/5 overflow-hidden"
        >
          <div
            className="h-full w-full bg-[#D4A017] origin-left transition-transform duration-100 ease-out"
            style={{ transform: `scaleX(${clampedProgress})` }}
          />
        </div>
      )}
    </header>
  );
}
