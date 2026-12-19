import { useMemo, useState } from 'react';
import { CheckCircle2, RotateCcw, XCircle } from 'lucide-react';
import { LESSON_CHAPTERS } from '@/src/data/lessons/chapters';
import { QUIZ_QUESTIONS } from '@/src/data/lessons/quizzes';
import type { ChapterId } from '@/src/types/lesson';

interface QuizHubProps {
  quizAnswers: Record<string, number>;
  onSelectAnswer: (questionId: string, optionIndex: number) => void;
  onResetQuiz: () => void;
  onJumpToChapter: (chapterId: ChapterId) => void;
}

export function QuizHub({
  quizAnswers,
  onSelectAnswer,
  onResetQuiz,
  onJumpToChapter,
}: QuizHubProps) {
  const [filterChapter, setFilterChapter] = useState<'all' | ChapterId>('all');

  const stats = useMemo(() => {
    let totalAnswered = 0;
    let totalCorrect = 0;

    const perChapter = LESSON_CHAPTERS.map((ch) => {
      const qs = QUIZ_QUESTIONS.filter((q) => q.chapterId === ch.id);
      let answered = 0;
      let correct = 0;

      for (const q of qs) {
        const chosen = quizAnswers[q.id];
        if (typeof chosen === 'number') {
          answered += 1;
          totalAnswered += 1;
          if (chosen === q.correctIndex) {
            correct += 1;
            totalCorrect += 1;
          }
        }
      }

      return {
        chapter: ch,
        total: qs.length,
        answered,
        correct,
      };
    });

    const totalQuestions = QUIZ_QUESTIONS.length;
    const accuracy =
      totalAnswered > 0 ? Math.round((totalCorrect / totalAnswered) * 100) : 0;

    return {
      totalQuestions,
      totalAnswered,
      totalCorrect,
      accuracy,
      perChapter,
    };
  }, [quizAnswers]);

  const visibleQuestions = useMemo(() => {
    if (filterChapter === 'all') {
      return QUIZ_QUESTIONS;
    }
    return QUIZ_QUESTIONS.filter((q) => q.chapterId === filterChapter);
  }, [filterChapter]);

  const chapterTitleMap = useMemo(() => {
    const map = new Map<ChapterId, string>();
    for (const ch of LESSON_CHAPTERS) {
      map.set(ch.id, `Ch ${ch.number} · ${ch.shortTitle}`);
    }
    return map;
  }, []);

  return (
    <div className="flex flex-col gap-8">
      {/* Header & Cumulative Scoreboard */}
      <header className="border-b border-white/10 pb-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-medium tracking-wide text-[#D4A017]">
              End-of-Course Assessment
            </p>
            <h1 className="mt-1.5 font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#F4F6FA] text-balance">
              Bitcoin Protocol Quiz Hub
            </h1>
            <p className="mt-2 max-w-2xl text-sm sm:text-base text-[#B8C4D9]">
              Verify your command of market integrity, consensus forks, the 2017 UASF, 51% economics, and CVE patching.
            </p>
          </div>

          <button
            type="button"
            onClick={onResetQuiz}
            disabled={stats.totalAnswered === 0}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-white/15 bg-[#0B1F3A] px-4 py-2 text-sm font-medium text-[#F4F6FA] hover:border-[#D4A017]/60 disabled:cursor-not-allowed disabled:opacity-40 transition-colors cursor-pointer self-start sm:self-auto whitespace-nowrap"
          >
            <RotateCcw className="h-4 w-4 text-[#D4A017]" aria-hidden="true" />
            <span>Reset Quiz</span>
          </button>
        </div>

        {/* Cumulative Metrics */}
        <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="rounded-xl border border-white/10 bg-[#0B1F3A] p-4">
            <p className="text-xs text-[#7E91B0]">Cumulative Score</p>
            <p className="mt-1 font-mono-tabular text-2xl font-semibold text-[#F4F6FA]">
              {stats.totalCorrect} / {stats.totalQuestions}
            </p>
          </div>
          <div className="rounded-xl border border-white/10 bg-[#0B1F3A] p-4">
            <p className="text-xs text-[#7E91B0]">Questions Answered</p>
            <p className="mt-1 font-mono-tabular text-2xl font-semibold text-[#F4F6FA]">
              {stats.totalAnswered} / {stats.totalQuestions}
            </p>
          </div>
          <div className="rounded-xl border border-white/10 bg-[#0B1F3A] p-4">
            <p className="text-xs text-[#7E91B0]">Accuracy Rate</p>
            <p className="mt-1 font-mono-tabular text-2xl font-semibold text-[#D4A017]">
              {stats.accuracy}%
            </p>
          </div>
        </div>
      </header>

      {/* Per-Chapter Breakdown & Filter */}
      <section aria-label="Per-chapter scores">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-sm font-semibold text-[#F4F6FA]">
            Per-Chapter Score Breakdown
          </h2>
          {filterChapter !== 'all' && (
            <button
              type="button"
              onClick={() => setFilterChapter('all')}
              className="text-xs font-medium text-[#D4A017] hover:underline cursor-pointer"
            >
              Show All {stats.totalQuestions} Questions
            </button>
          )}
        </div>

        <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-4 lg:grid-cols-7">
          {stats.perChapter.map(({ chapter, total, answered, correct }) => {
            const isSelected = filterChapter === chapter.id;
            return (
              <button
                key={chapter.id}
                type="button"
                onClick={() =>
                  setFilterChapter((prev) =>
                    prev === chapter.id ? 'all' : chapter.id,
                  )
                }
                className={`flex min-h-[76px] flex-col justify-between rounded-xl border p-3.5 text-left transition-colors cursor-pointer ${
                  isSelected
                    ? 'border-[#D4A017] bg-[#102849]'
                    : 'border-white/10 bg-[#0B1F3A] hover:border-white/25'
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-mono-tabular text-[#D4A017]">
                    Ch {chapter.number}
                  </span>
                  <span className="font-mono-tabular text-[#B8C4D9]">
                    {correct}/{total}
                  </span>
                </div>
                <div>
                  <p className="mt-1 truncate text-xs font-semibold text-[#F4F6FA]">
                    {chapter.shortTitle}
                  </p>
                  <p className="mt-0.5 font-mono-tabular text-[11px] text-[#7E91B0]">
                    {answered}/{total} answered
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Questions List */}
      <section className="flex flex-col gap-5" aria-label="Quiz questions">
        {visibleQuestions.map((question, qIndex) => {
          const selected = quizAnswers[question.id];
          const hasAnswered = typeof selected === 'number';
          const isCorrect = selected === question.correctIndex;

          return (
            <article
              key={question.id}
              className="rounded-xl border border-white/10 bg-[#0B1F3A] p-5 sm:p-6"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#7E91B0]">
                <span className="font-mono-tabular text-[#D4A017]">
                  Question {qIndex + 1} · {chapterTitleMap.get(question.chapterId)}
                </span>
                <button
                  type="button"
                  onClick={() => onJumpToChapter(question.chapterId)}
                  className="text-xs font-medium text-[#B8C4D9] hover:text-[#D4A017] transition-colors cursor-pointer"
                >
                  Review Chapter
                </button>
              </div>

              <h3 className="mt-2.5 text-base sm:text-lg font-semibold leading-snug text-[#F4F6FA]">
                {question.question}
              </h3>

              <div className="mt-4 flex flex-col gap-2.5">
                {question.options.map((option, optIdx) => {
                  const isThisChosen = selected === optIdx;
                  const isThisRight = question.correctIndex === optIdx;

                  let styleClass =
                    'border-white/10 bg-[#081326] text-[#B8C4D9] hover:border-[#D4A017]/50 hover:text-[#F4F6FA]';

                  if (hasAnswered) {
                    if (isThisRight) {
                      styleClass =
                        'border-[#D4A017] bg-[#D4A017]/15 text-[#F4F6FA]';
                    } else if (isThisChosen && !isThisRight) {
                      styleClass =
                        'border-red-400/70 bg-red-950/40 text-[#FCA5A5]';
                    } else {
                      styleClass =
                        'border-white/5 bg-[#081326]/60 text-[#7E91B0]';
                    }
                  }

                  return (
                    <button
                      key={`${question.id}-opt-${optIdx}`}
                      type="button"
                      onClick={() => onSelectAnswer(question.id, optIdx)}
                      className={`flex min-h-[48px] w-full items-center justify-between gap-3 rounded-lg border px-4 py-3 text-left text-sm transition-colors cursor-pointer ${styleClass}`}
                    >
                      <span className="flex items-start gap-3">
                        <span className="font-mono-tabular text-xs font-semibold opacity-80 pt-0.5 shrink-0">
                          {String.fromCharCode(65 + optIdx)}.
                        </span>
                        <span>{option}</span>
                      </span>

                      {hasAnswered && isThisRight && (
                        <CheckCircle2
                          className="h-4 w-4 shrink-0 text-[#D4A017]"
                          aria-hidden="true"
                        />
                      )}
                      {hasAnswered && isThisChosen && !isThisRight && (
                        <XCircle
                          className="h-4 w-4 shrink-0 text-red-400"
                          aria-hidden="true"
                        />
                      )}
                    </button>
                  );
                })}
              </div>

              {hasAnswered && (
                <div className="mt-4 rounded-lg border border-white/10 bg-[#081326] p-4">
                  <p className="flex items-center gap-2 text-xs font-semibold">
                    {isCorrect ? (
                      <>
                        <CheckCircle2 className="h-4 w-4 text-[#D4A017]" aria-hidden="true" />
                        <span className="text-[#D4A017]">Correct</span>
                      </>
                    ) : (
                      <>
                        <XCircle className="h-4 w-4 text-red-400" aria-hidden="true" />
                        <span className="text-red-300">
                          Incorrect — Correct Answer: {String.fromCharCode(65 + question.correctIndex)}
                        </span>
                      </>
                    )}
                  </p>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#B8C4D9]">
                    {question.explanation}
                  </p>
                </div>
              )}
            </article>
          );
        })}
      </section>
    </div>
  );
}
