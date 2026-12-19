import { Menu } from 'lucide-react';

export type ActiveView = 'reader' | 'labs' | 'quiz' | 'ask';

interface TopBarProps {
  activeView: ActiveView;
  completedCount: number;
  totalChapters: number;
  onSelectView: (view: ActiveView) => void;
  onOpenDrawer: () => void;
}

export function TopBar({
  activeView,
  completedCount,
  totalChapters,
  onSelectView,
  onOpenDrawer,
}: TopBarProps) {
  const pct = Math.round((completedCount / totalChapters) * 100);

  return (
    <header className="sticky top-0 z-30 border-b border-white/10 bg-[#081326]/95 backdrop-blur-md">
      <div className="mx-auto flex h-12 sm:h-14 max-w-7xl items-center justify-between gap-4 sm:gap-8 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Single-line wordmark */}
        <button
          type="button"
          onClick={() => onSelectView('reader')}
          className="font-display text-lg font-semibold tracking-tight text-[#F4F6FA] hover:text-[#D4A017] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          Sound Ledger
        </button>

        {/* Zone 2: Clean single-line navigation links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-6 text-sm font-medium"
        >
          <button
            type="button"
            onClick={() => onSelectView('reader')}
            className={`min-h-[40px] px-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeView === 'reader'
                ? 'text-[#D4A017] underline decoration-[#D4A017] underline-offset-8'
                : 'text-[#B8C4D9] hover:text-[#F4F6FA]'
            }`}
          >
            Lessons
          </button>
          <button
            type="button"
            onClick={() => onSelectView('labs')}
            className={`min-h-[40px] px-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeView === 'labs'
                ? 'text-[#D4A017] underline decoration-[#D4A017] underline-offset-8'
                : 'text-[#B8C4D9] hover:text-[#F4F6FA]'
            }`}
          >
            Protocol Labs
          </button>
          <button
            type="button"
            onClick={() => onSelectView('quiz')}
            className={`min-h-[40px] px-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeView === 'quiz'
                ? 'text-[#D4A017] underline decoration-[#D4A017] underline-offset-8'
                : 'text-[#B8C4D9] hover:text-[#F4F6FA]'
            }`}
          >
            Quiz Hub
          </button>
          <button
            type="button"
            onClick={() => onSelectView('ask')}
            className={`min-h-[40px] px-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeView === 'ask'
                ? 'text-[#D4A017] underline decoration-[#D4A017] underline-offset-8'
                : 'text-[#B8C4D9] hover:text-[#F4F6FA]'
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
            className="inline-flex min-h-[40px] items-center gap-2.5 rounded-lg border border-white/15 bg-[#0B1F3A] px-3 py-1.5 text-xs font-medium text-[#F4F6FA] hover:border-[#D4A017]/60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <svg className="h-4 w-4 shrink-0 -rotate-90" viewBox="0 0 20 20" aria-hidden="true">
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
    </header>
  );
}
