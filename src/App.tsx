import { useCallback, useEffect, useMemo, useState } from 'react';
import { MessageSquare } from 'lucide-react';
import { LuckmanworldDrawer } from '@/src/components/ask/LuckmanworldDrawer';
import {
  LuckmanworldPanel,
  type ChatMessage,
} from '@/src/components/ask/LuckmanworldPanel';
import { ProtocolLabsView } from '@/src/components/labs/ProtocolLabsView';
import { ChapterSidebar } from '@/src/components/layout/ChapterSidebar';
import { MobileBottomBar, SyllabusDrawer } from '@/src/components/layout/MobileNav';
import { TopBar, type ActiveView } from '@/src/components/layout/TopBar';
import { QuizHub } from '@/src/components/quiz/QuizHub';
import { ChapterView } from '@/src/components/reader/ChapterView';
import { LESSON_CHAPTERS } from '@/src/data/lessons/chapters';
import { QUIZ_QUESTIONS } from '@/src/data/lessons/quizzes';
import { useCourseProgress } from '@/src/hooks/useCourseProgress';
import type { ChapterId } from '@/src/types/lesson';

export default function App() {
  const {
    progress,
    setActiveChapter,
    toggleChapterCompleted,
    setQuizAnswer,
    resetQuiz,
  } = useCourseProgress();

  const [activeView, setActiveView] = useState<ActiveView>('reader');
  const [syllabusOpen, setSyllabusOpen] = useState(false);
  const [lwDrawerOpen, setLwDrawerOpen] = useState(false);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [remainingDailyQuestions, setRemainingDailyQuestions] = useState<number | null>(null);
  const [readingProgress, setReadingProgress] = useState(0);
  const [hideFloatingButton, setHideFloatingButton] = useState(false);
  const [labContext, setLabContext] = useState(
    'Protocol Labs: Block Weight & SegWit Calculator (default state)',
  );

  const handleAddMessages = useCallback((newMessages: ChatMessage[]) => {
    setChatMessages((prev) => [...prev, ...newMessages]);
  }, []);

  const handleClearMessages = useCallback(() => {
    setChatMessages([]);
  }, []);

  const handleLabContextChange = useCallback((summary: string) => {
    setLabContext(summary);
  }, []);

  const activeChapterIndex = useMemo(() => {
    const idx = LESSON_CHAPTERS.findIndex((c) => c.id === progress.lastChapterId);
    return idx >= 0 ? idx : 0;
  }, [progress.lastChapterId]);

  const activeChapter = LESSON_CHAPTERS[activeChapterIndex];

  // Track chapter scroll progress hairline & auto-hide floating assistant over long inspectors
  useEffect(() => {
    let rafId = 0;

    function measure() {
      rafId = 0;
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      setReadingProgress(docHeight > 0 ? Math.min(1, Math.max(0, scrollTop / docHeight)) : 0);

      // On narrow/short viewports, hide the floating trigger while an inspector or table occupies the bottom area
      const isCompactViewport = window.innerWidth < 1024 || window.innerHeight < 760;
      if (!isCompactViewport) {
        setHideFloatingButton(false);
        return;
      }

      const inspectors = document.querySelectorAll('[data-inspector-section="true"]');
      let overlapsBottomZone = false;
      const zoneTop = window.innerHeight - 150;
      const zoneBottom = window.innerHeight - 36;
      inspectors.forEach((el) => {
        const rect = el.getBoundingClientRect();
        if (rect.top < zoneBottom && rect.bottom > zoneTop) {
          overlapsBottomZone = true;
        }
      });
      setHideFloatingButton(overlapsBottomZone);
    }

    function onScrollOrResize() {
      if (rafId) {
        return;
      }
      rafId = window.requestAnimationFrame(measure);
    }

    measure();
    window.addEventListener('scroll', onScrollOrResize, { passive: true });
    window.addEventListener('resize', onScrollOrResize, { passive: true });

    return () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
      }
      window.removeEventListener('scroll', onScrollOrResize);
      window.removeEventListener('resize', onScrollOrResize);
    };
  }, [activeView, activeChapter.id]);

  const quizScoreCount = useMemo(() => {
    let correct = 0;
    for (const q of QUIZ_QUESTIONS) {
      if (progress.quizAnswers[q.id] === q.correctIndex) {
        correct += 1;
      }
    }
    return correct;
  }, [progress.quizAnswers]);

  const { contextLabel, contextSummary } = useMemo(() => {
    if (activeView === 'labs') {
      return {
        contextLabel: 'Active Protocol Lab',
        contextSummary: labContext,
      };
    }
    if (activeView === 'quiz') {
      const answeredCount = Object.keys(progress.quizAnswers).length;
      return {
        contextLabel: 'Quiz Hub',
        contextSummary: `Quiz Hub Assessment | answered=${answeredCount}/${QUIZ_QUESTIONS.length}, correct=${quizScoreCount}/${QUIZ_QUESTIONS.length} | Last viewed chapter: Ch ${activeChapter.number}: ${activeChapter.title}`,
      };
    }
    return {
      contextLabel: `Ch ${activeChapter.number} · ${activeChapter.shortTitle}`,
      contextSummary: `Chapter ${activeChapter.number}: ${activeChapter.title}\nSummary: ${activeChapter.summary}`,
    };
  }, [activeView, activeChapter, labContext, progress.quizAnswers, quizScoreCount]);

  function handleSelectChapter(chapterId: ChapterId) {
    setActiveChapter(chapterId);
    setActiveView('reader');
  }

  function handlePrevChapter() {
    if (activeChapterIndex > 0) {
      setActiveChapter(LESSON_CHAPTERS[activeChapterIndex - 1].id);
    }
  }

  function handleNextChapter() {
    if (activeChapterIndex < LESSON_CHAPTERS.length - 1) {
      setActiveChapter(LESSON_CHAPTERS[activeChapterIndex + 1].id);
    }
  }

  return (
    <div className="min-h-screen bg-[#081326] text-[#F4F6FA] flex flex-col">
      <TopBar
        activeView={activeView}
        completedCount={progress.completedChapters.length}
        totalChapters={LESSON_CHAPTERS.length}
        readingProgress={readingProgress}
        onSelectView={setActiveView}
        onOpenDrawer={() => setSyllabusOpen(true)}
      />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 sm:py-10 lg:px-8">
        <div className="flex gap-10 lg:gap-12">
          <ChapterSidebar
            activeChapterId={activeChapter.id}
            activeView={activeView}
            completedChapters={progress.completedChapters}
            quizScoreCount={quizScoreCount}
            quizTotalCount={QUIZ_QUESTIONS.length}
            onSelectChapter={handleSelectChapter}
            onSelectView={setActiveView}
            onOpenLuckmanworldDrawer={() => setLwDrawerOpen(true)}
          />

          <div className="min-w-0 flex-1 max-w-3xl mx-auto lg:mx-0">
            {activeView === 'reader' && (
              <ChapterView
                chapter={activeChapter}
                totalChapters={LESSON_CHAPTERS.length}
                isCompleted={progress.completedChapters.includes(activeChapter.id)}
                hasPrev={activeChapterIndex > 0}
                hasNext={activeChapterIndex < LESSON_CHAPTERS.length - 1}
                onToggleComplete={() => toggleChapterCompleted(activeChapter.id)}
                onPrev={handlePrevChapter}
                onNext={handleNextChapter}
                onGoToQuiz={() => setActiveView('quiz')}
                onGoToLabs={() => setActiveView('labs')}
              />
            )}

            {activeView === 'labs' && (
              <ProtocolLabsView onLabContextChange={handleLabContextChange} />
            )}

            {activeView === 'quiz' && (
              <QuizHub
                quizAnswers={progress.quizAnswers}
                onSelectAnswer={setQuizAnswer}
                onResetQuiz={resetQuiz}
                onJumpToChapter={handleSelectChapter}
              />
            )}

            {activeView === 'ask' && (
              <div className="h-[calc(100dvh-10.5rem)] md:h-[calc(100dvh-10rem)] min-h-[500px] max-h-[820px]">
                <LuckmanworldPanel
                  activeChapter={activeChapter}
                  contextSummary={contextSummary}
                  contextLabel={contextLabel}
                  messages={chatMessages}
                  remainingDailyQuestions={remainingDailyQuestions}
                  onRemainingDailyQuestionsChange={setRemainingDailyQuestions}
                  onAddMessages={handleAddMessages}
                  onClearMessages={handleClearMessages}
                />
              </div>
            )}
          </div>
        </div>
      </main>

      <footer className="border-t border-white/10 bg-[#081326] pb-[calc(5.5rem+env(safe-area-inset-bottom))] md:pb-10 pt-6">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8 text-xs text-[#9AB0CE]">
          <p className="font-semibold text-[#D8E1EE]">
            Educational only. Not financial advice.
          </p>
          <p>
            Static protocol curriculum · Luckmanworld AI powered via server-side API · Local progress saved
          </p>
        </div>
      </footer>

      {activeView !== 'ask' && !lwDrawerOpen && (
        <button
          type="button"
          onClick={() => setLwDrawerOpen(true)}
          aria-label="Open Luckmanworld assistant"
          tabIndex={hideFloatingButton ? -1 : 0}
          className={`fixed bottom-[calc(4.25rem+env(safe-area-inset-bottom))] right-4 md:bottom-[calc(1.5rem+env(safe-area-inset-bottom))] md:right-6 z-30 hidden sm:inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[#D4A017]/65 bg-[#0B1F3A] px-4 py-2 text-xs font-bold text-[#F4F6FA] shadow-lg shadow-black/45 hover:bg-[#102849] hover:border-[#D4A017] transition-[opacity,transform,background-color,border-color] duration-200 cursor-pointer ${
            hideFloatingButton ? 'opacity-0 translate-y-2 pointer-events-none' : 'opacity-100 translate-y-0'
          }`}
        >
          <MessageSquare className="h-4 w-4 text-[#D4A017]" aria-hidden="true" />
          <span>Luckmanworld</span>
        </button>
      )}

      <MobileBottomBar
        activeView={activeView}
        completedCount={progress.completedChapters.length}
        totalChapters={LESSON_CHAPTERS.length}
        onSelectView={setActiveView}
        onOpenDrawer={() => setSyllabusOpen(true)}
      />

      <SyllabusDrawer
        open={syllabusOpen}
        activeChapterId={activeChapter.id}
        completedChapters={progress.completedChapters}
        onClose={() => setSyllabusOpen(false)}
        onSelectChapter={handleSelectChapter}
        onOpenLabs={() => setActiveView('labs')}
        onOpenQuiz={() => setActiveView('quiz')}
      />

      <LuckmanworldDrawer
        open={lwDrawerOpen}
        activeChapter={activeChapter}
        contextSummary={contextSummary}
        contextLabel={contextLabel}
        messages={chatMessages}
        remainingDailyQuestions={remainingDailyQuestions}
        onRemainingDailyQuestionsChange={setRemainingDailyQuestions}
        onAddMessages={handleAddMessages}
        onClearMessages={handleClearMessages}
        onClose={() => setLwDrawerOpen(false)}
      />
    </div>
  );
}
